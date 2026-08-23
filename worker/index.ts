interface D1Result<T = unknown> {
  results?: T[];
}

interface D1RunResult {
  meta?: { last_row_id?: number; changes?: number };
}

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  all<T = unknown>(): Promise<D1Result<T>>;
  first<T = unknown>(): Promise<T | null>;
  run(): Promise<D1RunResult>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Fetcher {
  fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
}

export interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  ADMIN_PASSWORD_HASH?: string;
  ADMIN_SESSION_SECRET?: string;
  RATE_LIMIT_SALT?: string;
  TURNSTILE_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
  CONTACT_TO_EMAIL?: string;
  CONTACT_FROM_EMAIL?: string;
  SITE_URL?: string;
  ENVIRONMENT?: string;
  DEV_DISABLE_TURNSTILE?: string;
}

interface WorkerExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
}

const SERVICES = ["AI Automation", "Web Development", "AI Agents"] as const;
const CONTACT_BODY_LIMIT = 12_000;
const ADMIN_BODY_LIMIT = 16_000;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const DUPLICATE_WINDOW_MS = 60_000;
const SESSION_SECONDS = 8 * 60 * 60;
const SESSION_COOKIE = "waliliens_admin";

type ContactInput = {
  name: string;
  email: string;
  service: (typeof SERVICES)[number];
  message: string;
  turnstileToken: string;
  website: string;
};

type ProjectInput = {
  title: string;
  category: string;
  description: string;
  imageUrl: string | null;
  linkUrl: string | null;
  featured: boolean;
  published: boolean;
  sortOrder: number;
};

type AdminSession = {
  sub: string;
  role: string;
  exp: number;
  csrf: string;
};

const json = (body: unknown, init: ResponseInit = {}) =>
  Response.json(body, {
    ...init,
    headers: {
      "cache-control": "no-store",
      "content-type": "application/json; charset=utf-8",
      ...init.headers,
    },
  });

const genericError = (status = 400) =>
  json({ error: "Unable to process this request." }, { status });

function normalizeSingleLine(value: string) {
  return value.normalize("NFKC").trim().replace(/\s+/g, " ");
}

function normalizeMessage(value: string) {
  return value.normalize("NFKC").replace(/\r\n?/g, "\n").trim();
}

function isEmail(value: string) {
  return value.length <= 320 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

async function readJson(request: Request, limit: number): Promise<unknown> {
  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declaredLength) && declaredLength > limit) {
    throw new Error("body_too_large");
  }
  const text = await request.text();
  if (new TextEncoder().encode(text).byteLength > limit) {
    throw new Error("body_too_large");
  }
  return JSON.parse(text);
}

export function validateContactPayload(value: unknown): ContactInput | null {
  if (!value || typeof value !== "object") return null;
  const body = value as Record<string, unknown>;
  if (
    typeof body.name !== "string" ||
    typeof body.email !== "string" ||
    typeof body.service !== "string" ||
    typeof body.message !== "string" ||
    (body.turnstileToken !== undefined && typeof body.turnstileToken !== "string") ||
    (body.website !== undefined && typeof body.website !== "string")
  ) {
    return null;
  }

  const name = normalizeSingleLine(body.name);
  const email = normalizeSingleLine(body.email).toLowerCase();
  const service = normalizeSingleLine(body.service);
  const message = normalizeMessage(body.message);
  const website = typeof body.website === "string" ? body.website.trim() : "";
  const turnstileToken =
    typeof body.turnstileToken === "string" ? body.turnstileToken.trim() : "";

  if (
    name.length < 2 ||
    name.length > 120 ||
    !isEmail(email) ||
    !SERVICES.includes(service as ContactInput["service"]) ||
    message.length < 10 ||
    message.length > 4000 ||
    website.length > 0
  ) {
    return null;
  }

  return {
    name,
    email,
    service: service as ContactInput["service"],
    message,
    turnstileToken,
    website,
  };
}

function isSafeProjectUrl(value: string) {
  if (value.startsWith("/assets/")) {
    try {
      const decoded = decodeURIComponent(value);
      return !decoded.includes("..") && !decoded.includes("\\") && !/[\u0000-\u001f]/.test(decoded);
    } catch {
      return false;
    }
  }
  try {
    const parsed = new URL(value);
    return (
      (parsed.protocol === "https:" || parsed.protocol === "http:") &&
      !parsed.username &&
      !parsed.password
    );
  } catch {
    return false;
  }
}

function optionalUrl(value: unknown): string | null | undefined {
  if (value === null || value === "") return null;
  if (typeof value !== "string") return undefined;
  const normalized = value.trim();
  if (!normalized) return null;
  return isSafeProjectUrl(normalized) ? normalized : undefined;
}

function validateProject(value: unknown, existing?: ProjectInput): ProjectInput | null {
  if (!value || typeof value !== "object") return null;
  const body = value as Record<string, unknown>;
  const titleValue = body.title ?? existing?.title;
  const categoryValue = body.category ?? existing?.category;
  const descriptionValue = body.description ?? existing?.description;
  const imageUrlValue = Object.prototype.hasOwnProperty.call(body, "imageUrl")
    ? body.imageUrl
    : existing?.imageUrl ?? null;
  const linkUrlValue = Object.prototype.hasOwnProperty.call(body, "linkUrl")
    ? body.linkUrl
    : existing?.linkUrl ?? null;
  const featuredValue = body.featured ?? existing?.featured ?? false;
  const publishedValue = body.published ?? existing?.published ?? false;
  const sortOrderValue = body.sortOrder ?? existing?.sortOrder ?? 0;

  if (
    typeof titleValue !== "string" ||
    typeof categoryValue !== "string" ||
    typeof descriptionValue !== "string" ||
    typeof featuredValue !== "boolean" ||
    typeof publishedValue !== "boolean" ||
    typeof sortOrderValue !== "number" ||
    !Number.isInteger(sortOrderValue) ||
    sortOrderValue < -10_000 ||
    sortOrderValue > 10_000
  ) {
    return null;
  }

  const title = normalizeSingleLine(titleValue);
  const category = normalizeSingleLine(categoryValue);
  const description = normalizeMessage(descriptionValue);
  const imageUrl = optionalUrl(imageUrlValue);
  const linkUrl = optionalUrl(linkUrlValue);

  if (
    title.length < 2 ||
    title.length > 160 ||
    category.length < 2 ||
    category.length > 80 ||
    description.length < 10 ||
    description.length > 4000 ||
    imageUrl === undefined ||
    linkUrl === undefined
  ) {
    return null;
  }

  return {
    title,
    category,
    description,
    imageUrl,
    linkUrl,
    featured: featuredValue,
    published: publishedValue,
    sortOrder: sortOrderValue,
  };
}

function bytesToBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (let index = 0; index < bytes.length; index += 1) {
    binary += String.fromCharCode(bytes[index] ?? 0);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(value: string) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(base64);
  return Uint8Array.from(binary, character => character.charCodeAt(0));
}

function constantTimeEqual(left: Uint8Array, right: Uint8Array) {
  let difference = left.length ^ right.length;
  const length = Math.max(left.length, right.length);
  for (let index = 0; index < length; index += 1) {
    difference |= (left[index] ?? 0) ^ (right[index] ?? 0);
  }
  return difference === 0;
}

async function hmac(value: string, secret: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value)));
}

async function sha256(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return bytesToBase64Url(new Uint8Array(digest));
}

export async function verifyPassword(password: string, encodedHash: string) {
  const [algorithm, iterationsText, saltText, expectedText] = encodedHash.split("$");
  const iterations = Number(iterationsText);
  if (
    algorithm !== "pbkdf2-sha256" ||
    !Number.isInteger(iterations) ||
    iterations < 100_000 ||
    !saltText ||
    !expectedText
  ) {
    return false;
  }
  try {
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(password),
      "PBKDF2",
      false,
      ["deriveBits"],
    );
    const expected = base64UrlToBytes(expectedText);
    const derived = new Uint8Array(
      await crypto.subtle.deriveBits(
        {
          name: "PBKDF2",
          hash: "SHA-256",
          iterations,
          salt: base64UrlToBytes(saltText),
        },
        key,
        expected.length * 8,
      ),
    );
    return constantTimeEqual(derived, expected);
  } catch {
    return false;
  }
}

async function createSession(secret: string): Promise<{ token: string; session: AdminSession }> {
  const session: AdminSession = {
    sub: "waliliens-admin",
    role: "admin",
    exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS,
    csrf: bytesToBase64Url(crypto.getRandomValues(new Uint8Array(24))),
  };
  const payload = bytesToBase64Url(new TextEncoder().encode(JSON.stringify(session)));
  const signature = bytesToBase64Url(await hmac(payload, secret));
  return { token: `${payload}.${signature}`, session };
}

function readCookie(request: Request, name: string) {
  const header = request.headers.get("cookie") ?? "";
  for (const pair of header.split(";")) {
    const [key, ...rest] = pair.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return null;
}

async function readSession(request: Request, secret?: string): Promise<AdminSession | null> {
  if (!secret) return null;
  const token = readCookie(request, SESSION_COOKIE);
  if (!token) return null;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) return null;
  try {
    const expected = await hmac(payload, secret);
    if (!constantTimeEqual(base64UrlToBytes(signature), expected)) return null;
    const session = JSON.parse(new TextDecoder().decode(base64UrlToBytes(payload))) as AdminSession;
    if (
      session.sub !== "waliliens-admin" ||
      typeof session.role !== "string" ||
      typeof session.csrf !== "string" ||
      typeof session.exp !== "number" ||
      session.exp <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

async function authorizeAdmin(request: Request, env: Env) {
  const session = await readSession(request, env.ADMIN_SESSION_SECRET);
  if (!session) return { response: genericError(401), session: null };
  if (session.role !== "admin") return { response: genericError(403), session: null };
  return { response: null, session };
}

function validCsrf(request: Request, session: AdminSession) {
  const token = request.headers.get("x-csrf-token") ?? "";
  return constantTimeEqual(new TextEncoder().encode(token), new TextEncoder().encode(session.csrf));
}

function sessionCookie(request: Request, token: string, maxAge: number) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`;
}

async function verifyTurnstile(input: ContactInput, request: Request, env: Env) {
  const safeDevBypass =
    env.ENVIRONMENT === "development" &&
    env.DEV_DISABLE_TURNSTILE === "true" &&
    ["localhost", "127.0.0.1"].includes(new URL(request.url).hostname);
  if (safeDevBypass) return true;
  if (!env.TURNSTILE_SECRET_KEY || !input.turnstileToken) return false;

  const form = new URLSearchParams({
    secret: env.TURNSTILE_SECRET_KEY,
    response: input.turnstileToken,
  });
  const remoteIp = request.headers.get("cf-connecting-ip");
  if (remoteIp) form.set("remoteip", remoteIp);
  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: form,
    });
    if (!response.ok) return false;
    const result = (await response.json()) as { success?: boolean };
    return result.success === true;
  } catch {
    return false;
  }
}

type RateRow = {
  windowStart: string;
  requestCount: number;
  lastFingerprint: string | null;
  lastSubmittedAt: string | null;
};

async function checkRateLimit(request: Request, input: ContactInput, env: Env) {
  if (!env.RATE_LIMIT_SALT || env.RATE_LIMIT_SALT.length < 32) {
    throw new Error("rate_limit_not_configured");
  }
  const remoteIp =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "local";
  const ipHash = await sha256(`${env.RATE_LIMIT_SALT}:${remoteIp}`);
  const fingerprint = await sha256(`${input.email}\n${input.service}\n${input.message}`);
  const row = await env.DB.prepare(
    `SELECT window_start AS windowStart, request_count AS requestCount,
      last_fingerprint AS lastFingerprint, last_submitted_at AS lastSubmittedAt
     FROM contact_rate_limits WHERE ip_hash = ?`,
  )
    .bind(ipHash)
    .first<RateRow>();

  const now = Date.now();
  const windowStart = row ? Date.parse(row.windowStart) : 0;
  const withinWindow = Number.isFinite(windowStart) && now - windowStart < RATE_WINDOW_MS;
  const lastSubmitted = row?.lastSubmittedAt ? Date.parse(row.lastSubmittedAt) : 0;
  const duplicate =
    row?.lastFingerprint === fingerprint &&
    Number.isFinite(lastSubmitted) &&
    now - lastSubmitted < DUPLICATE_WINDOW_MS;

  if (duplicate || (withinWindow && row && row.requestCount >= RATE_MAX_REQUESTS)) {
    return { allowed: false as const, ipHash, fingerprint };
  }
  return { allowed: true as const, ipHash, fingerprint, resetWindow: !withinWindow };
}

async function recordRateLimit(
  env: Env,
  state: { ipHash: string; fingerprint: string; resetWindow?: boolean },
  now: string,
) {
  await env.DB.prepare(
    `INSERT INTO contact_rate_limits
      (ip_hash, window_start, request_count, last_fingerprint, last_submitted_at)
     VALUES (?, ?, 1, ?, ?)
     ON CONFLICT(ip_hash) DO UPDATE SET
       window_start = CASE WHEN ? = 1 THEN excluded.window_start ELSE contact_rate_limits.window_start END,
       request_count = CASE WHEN ? = 1 THEN 1 ELSE contact_rate_limits.request_count + 1 END,
       last_fingerprint = excluded.last_fingerprint,
       last_submitted_at = excluded.last_submitted_at`,
  )
    .bind(
      state.ipHash,
      now,
      state.fingerprint,
      now,
      state.resetWindow ? 1 : 0,
      state.resetWindow ? 1 : 0,
    )
    .run();
}

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, character => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "'": "&#39;",
      '"': "&quot;",
    };
    return entities[character] ?? character;
  });
}

async function sendEmail(env: Env, payload: Record<string, unknown>) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.RESEND_API_KEY}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error(`email_delivery_${response.status}`);
}

async function sendContactEmails(input: ContactInput, submittedAt: string, env: Env) {
  if (!env.RESEND_API_KEY || !env.CONTACT_TO_EMAIL || !env.CONTACT_FROM_EMAIL) {
    throw new Error("email_not_configured");
  }
  const safe = {
    name: escapeHtml(input.name),
    email: escapeHtml(input.email),
    service: escapeHtml(input.service),
    message: escapeHtml(input.message).replace(/\n/g, "<br>"),
    submittedAt: escapeHtml(submittedAt),
  };

  await Promise.all([
    sendEmail(env, {
      from: env.CONTACT_FROM_EMAIL,
      to: [env.CONTACT_TO_EMAIL],
      reply_to: input.email,
      subject: `Nouvelle mission WALILIENS — ${input.service}`,
      html: `<h1>Nouvelle demande</h1><p><strong>Nom :</strong> ${safe.name}</p><p><strong>Email :</strong> ${safe.email}</p><p><strong>Service :</strong> ${safe.service}</p><p><strong>Date :</strong> ${safe.submittedAt}</p><p><strong>Message :</strong><br>${safe.message}</p>`,
    }),
    sendEmail(env, {
      from: env.CONTACT_FROM_EMAIL,
      to: [input.email],
      subject: "Votre demande a bien été reçue — WALILIENS",
      html: `<p>Bonjour ${safe.name},</p><p>Merci pour votre message au sujet de <strong>${safe.service}</strong>. L'équipe WALILIENS reviendra vers vous rapidement.</p><p>De Meknès à l'espace,<br>WALILIENS</p>`,
    }),
  ]);
}

function parseId(pathname: string, pattern: RegExp) {
  const match = pathname.match(pattern);
  const id = Number(match?.[1]);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function mapProjectRow(row: Record<string, unknown>) {
  return {
    ...row,
    featured: Boolean(row.featured),
    published: row.published === undefined ? undefined : Boolean(row.published),
  };
}

async function handleContact(request: Request, env: Env, ctx: WorkerExecutionContext) {
  let raw: unknown;
  try {
    raw = await readJson(request, CONTACT_BODY_LIMIT);
  } catch {
    return genericError(400);
  }
  const input = validateContactPayload(raw);
  if (!input) return genericError(400);

  const turnstileValid = await verifyTurnstile(input, request, env);
  if (!turnstileValid) return genericError(400);

  let rateState: Awaited<ReturnType<typeof checkRateLimit>>;
  try {
    rateState = await checkRateLimit(request, input, env);
  } catch (error) {
    console.error("[contact] rate limit unavailable", error instanceof Error ? error.message : "unknown");
    return genericError(503);
  }
  if (!rateState.allowed) return genericError(429);

  const submittedAt = new Date().toISOString();
  try {
    await env.DB.prepare(
      `INSERT INTO inquiries (name, email, service, message, created_at)
       VALUES (?, ?, ?, ?, ?)`,
    )
      .bind(input.name, input.email, input.service, input.message, submittedAt)
      .run();
    await recordRateLimit(env, rateState, submittedAt);
  } catch (error) {
    console.error("[contact] persistence failed", error instanceof Error ? error.message : "unknown");
    return genericError(500);
  }

  ctx.waitUntil(
    sendContactEmails(input, submittedAt, env).catch(error => {
      console.error("[contact] email delivery failed", error instanceof Error ? error.message : "unknown");
    }),
  );
  return json({ success: true }, { status: 201 });
}

async function handleAdmin(request: Request, env: Env, url: URL) {
  if (url.pathname === "/api/admin/login" && request.method === "POST") {
    if (
      !env.ADMIN_PASSWORD_HASH ||
      !env.ADMIN_SESSION_SECRET ||
      env.ADMIN_SESSION_SECRET.length < 32
    ) {
      return genericError(503);
    }
    if (request.headers.get("origin") && request.headers.get("origin") !== url.origin) {
      return genericError(403);
    }
    let body: unknown;
    try {
      body = await readJson(request, 4_000);
    } catch {
      return genericError(400);
    }
    const password =
      body && typeof body === "object" && typeof (body as Record<string, unknown>).password === "string"
        ? (body as Record<string, string>).password
        : "";
    if (password.length < 12 || password.length > 256) return genericError(401);
    if (!(await verifyPassword(password, env.ADMIN_PASSWORD_HASH))) return genericError(401);
    const { token, session } = await createSession(env.ADMIN_SESSION_SECRET);
    return json(
      { authenticated: true, role: session.role, csrfToken: session.csrf },
      { headers: { "set-cookie": sessionCookie(request, token, SESSION_SECONDS) } },
    );
  }

  const auth = await authorizeAdmin(request, env);
  if (auth.response || !auth.session) return auth.response ?? genericError(401);

  if (url.pathname === "/api/admin/session" && request.method === "GET") {
    return json({ authenticated: true, role: auth.session.role, csrfToken: auth.session.csrf });
  }

  if (request.method !== "GET" && !validCsrf(request, auth.session)) {
    return genericError(403);
  }

  if (url.pathname === "/api/admin/logout" && request.method === "POST") {
    return json(
      { success: true },
      { headers: { "set-cookie": sessionCookie(request, "", 0) } },
    );
  }

  if (url.pathname === "/api/admin/inquiries" && request.method === "GET") {
    const result = await env.DB.prepare(
      `SELECT id, name, email, service, message, handled, created_at AS createdAt
       FROM inquiries ORDER BY created_at DESC, id DESC`,
    ).all<Record<string, unknown>>();
    return json((result.results ?? []).map(row => ({ ...row, handled: Boolean(row.handled) })));
  }

  const inquiryId = parseId(url.pathname, /^\/api\/admin\/inquiries\/(\d+)$/);
  if (inquiryId && request.method === "PATCH") {
    let body: unknown;
    try {
      body = await readJson(request, ADMIN_BODY_LIMIT);
    } catch {
      return genericError(400);
    }
    const handled =
      body && typeof body === "object" ? (body as Record<string, unknown>).handled : undefined;
    if (typeof handled !== "boolean") return genericError(400);
    await env.DB.prepare(`UPDATE inquiries SET handled = ? WHERE id = ?`)
      .bind(handled ? 1 : 0, inquiryId)
      .run();
    return json({ success: true });
  }
  if (inquiryId && request.method === "DELETE") {
    await env.DB.prepare(`DELETE FROM inquiries WHERE id = ?`).bind(inquiryId).run();
    return json({ success: true });
  }

  if (url.pathname === "/api/admin/projects" && request.method === "GET") {
    const result = await env.DB.prepare(
      `SELECT id, title, category, description, image_url AS imageUrl,
        link_url AS linkUrl, featured, published, sort_order AS sortOrder,
        created_at AS createdAt
       FROM projects ORDER BY sort_order ASC, created_at DESC, id DESC`,
    ).all<Record<string, unknown>>();
    return json((result.results ?? []).map(mapProjectRow));
  }

  if (url.pathname === "/api/admin/projects" && request.method === "POST") {
    let body: unknown;
    try {
      body = await readJson(request, ADMIN_BODY_LIMIT);
    } catch {
      return genericError(400);
    }
    const project = validateProject(body);
    if (!project) return genericError(400);
    const result = await env.DB.prepare(
      `INSERT INTO projects
        (title, category, description, image_url, link_url, featured, published, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        project.title,
        project.category,
        project.description,
        project.imageUrl,
        project.linkUrl,
        project.featured ? 1 : 0,
        project.published ? 1 : 0,
        project.sortOrder,
      )
      .run();
    return json({ success: true, id: result.meta?.last_row_id ?? null }, { status: 201 });
  }

  const projectId = parseId(url.pathname, /^\/api\/admin\/projects\/(\d+)$/);
  if (projectId && request.method === "PATCH") {
    const current = await env.DB.prepare(
      `SELECT title, category, description, image_url AS imageUrl,
        link_url AS linkUrl, featured, published, sort_order AS sortOrder
       FROM projects WHERE id = ?`,
    )
      .bind(projectId)
      .first<Record<string, unknown>>();
    if (!current) return genericError(404);
    let body: unknown;
    try {
      body = await readJson(request, ADMIN_BODY_LIMIT);
    } catch {
      return genericError(400);
    }
    const existing: ProjectInput = {
      title: String(current.title),
      category: String(current.category),
      description: String(current.description),
      imageUrl: current.imageUrl ? String(current.imageUrl) : null,
      linkUrl: current.linkUrl ? String(current.linkUrl) : null,
      featured: Boolean(current.featured),
      published: Boolean(current.published),
      sortOrder: Number(current.sortOrder),
    };
    const project = validateProject(body, existing);
    if (!project) return genericError(400);
    await env.DB.prepare(
      `UPDATE projects SET title = ?, category = ?, description = ?, image_url = ?,
        link_url = ?, featured = ?, published = ?, sort_order = ? WHERE id = ?`,
    )
      .bind(
        project.title,
        project.category,
        project.description,
        project.imageUrl,
        project.linkUrl,
        project.featured ? 1 : 0,
        project.published ? 1 : 0,
        project.sortOrder,
        projectId,
      )
      .run();
    return json({ success: true });
  }
  if (projectId && request.method === "DELETE") {
    await env.DB.prepare(`DELETE FROM projects WHERE id = ?`).bind(projectId).run();
    return json({ success: true });
  }

  return json({ error: "Not found" }, { status: 404 });
}

function resolveSiteOrigin(env: Env, requestUrl: URL) {
  if (env.SITE_URL) {
    try {
      const configured = new URL(env.SITE_URL);
      if (configured.protocol === "https:" || configured.protocol === "http:") {
        return configured.origin;
      }
    } catch {
      // Fall back to the request origin.
    }
  }
  return requestUrl.origin;
}

export const worker = {
  async fetch(request: Request, env: Env, ctx: WorkerExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    try {
      if (url.pathname === "/api/projects" && request.method === "GET") {
        const result = await env.DB.prepare(
          `SELECT id, title, category, description, image_url AS imageUrl,
            link_url AS linkUrl, featured, sort_order AS sortOrder
           FROM projects WHERE published = 1
           ORDER BY sort_order ASC, created_at DESC, id DESC`,
        ).all<Record<string, unknown>>();
        return json((result.results ?? []).map(mapProjectRow));
      }

      if (url.pathname === "/api/contact" && request.method === "POST") {
        return await handleContact(request, env, ctx);
      }

      if (url.pathname.startsWith("/api/admin/")) {
        return await handleAdmin(request, env, url);
      }

      if (url.pathname.startsWith("/api/")) {
        return json({ error: "Not found" }, { status: 404 });
      }
    } catch (error) {
      console.error("[worker] request failed", error instanceof Error ? error.message : "unknown");
      return genericError(500);
    }

    const assetResponse = await env.ASSETS.fetch(request);
    const contentType = assetResponse.headers.get("content-type") ?? "";
    if (
      contentType.includes("text/html") ||
      contentType.includes("text/plain") ||
      contentType.includes("xml")
    ) {
      const content = await assetResponse.text();
      const siteOrigin = resolveSiteOrigin(env, url);
      const canonicalPath = ["/", "/privacy", "/legal", "/terms"].includes(url.pathname)
        ? url.pathname
        : "/";
      return new Response(
        content
          .replaceAll("__SITE_ORIGIN__", siteOrigin)
          .replaceAll("__SITE_CANONICAL__", `${siteOrigin}${canonicalPath}`),
        {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers: assetResponse.headers,
        },
      );
    }
    return assetResponse;
  },
};

export default worker;
