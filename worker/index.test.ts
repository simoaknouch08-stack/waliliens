import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { worker, type Env } from "./index";

type InquiryRow = {
  id: number;
  name: string;
  email: string;
  service: string;
  message: string;
  handled: number;
  createdAt: string;
};

type ProjectRow = {
  id: number;
  title: string;
  category: string;
  description: string;
  imageUrl: string | null;
  linkUrl: string | null;
  featured: number;
  published: number;
  sortOrder: number;
  createdAt: string;
};

class FakeStatement {
  private values: unknown[] = [];

  constructor(private database: FakeD1, private query: string) {}

  bind(...values: unknown[]) {
    this.values = values;
    return this;
  }

  async all<T>() {
    return { results: this.database.all(this.query) as T[] };
  }

  async first<T>() {
    return this.database.first(this.query, this.values) as T | null;
  }

  async run() {
    return this.database.run(this.query, this.values);
  }
}

class FakeD1 {
  inquiries: InquiryRow[] = [];
  projects: ProjectRow[] = [];
  rates = new Map<string, { windowStart: string; requestCount: number; lastFingerprint: string; lastSubmittedAt: string }>();

  prepare(query: string) {
    return new FakeStatement(this, query);
  }

  normalize(query: string) {
    return query.toLowerCase().replace(/\s+/g, " ").trim();
  }

  all(query: string) {
    const sql = this.normalize(query);
    if (sql.includes("from inquiries")) {
      return [...this.inquiries].sort((left, right) => right.createdAt.localeCompare(left.createdAt) || right.id - left.id);
    }
    if (sql.includes("from projects")) {
      const rows = sql.includes("where published = 1")
        ? this.projects.filter(project => project.published === 1)
        : this.projects;
      return [...rows].sort((left, right) => left.sortOrder - right.sortOrder || right.createdAt.localeCompare(left.createdAt) || right.id - left.id);
    }
    throw new Error(`Unsupported all query: ${sql}`);
  }

  first(query: string, values: unknown[]) {
    const sql = this.normalize(query);
    if (sql.includes("from contact_rate_limits")) {
      return this.rates.get(String(values[0])) ?? null;
    }
    if (sql.includes("from projects where id = ?")) {
      return this.projects.find(project => project.id === Number(values[0])) ?? null;
    }
    throw new Error(`Unsupported first query: ${sql}`);
  }

  run(query: string, values: unknown[]) {
    const sql = this.normalize(query);
    if (sql.startsWith("insert into inquiries")) {
      const id = this.inquiries.length + 1;
      this.inquiries.push({
        id,
        name: String(values[0]),
        email: String(values[1]),
        service: String(values[2]),
        message: String(values[3]),
        handled: 0,
        createdAt: String(values[4]),
      });
      return { meta: { last_row_id: id, changes: 1 } };
    }
    if (sql.startsWith("insert into contact_rate_limits")) {
      const key = String(values[0]);
      const existing = this.rates.get(key);
      const reset = Number(values[4]) === 1;
      this.rates.set(key, {
        windowStart: reset || !existing ? String(values[1]) : existing.windowStart,
        requestCount: reset || !existing ? 1 : existing.requestCount + 1,
        lastFingerprint: String(values[2]),
        lastSubmittedAt: String(values[3]),
      });
      return { meta: { changes: 1 } };
    }
    if (sql.startsWith("update inquiries set handled")) {
      const row = this.inquiries.find(inquiry => inquiry.id === Number(values[1]));
      if (row) row.handled = Number(values[0]);
      return { meta: { changes: row ? 1 : 0 } };
    }
    if (sql.startsWith("delete from inquiries")) {
      const index = this.inquiries.findIndex(inquiry => inquiry.id === Number(values[0]));
      if (index >= 0) this.inquiries.splice(index, 1);
      return { meta: { changes: index >= 0 ? 1 : 0 } };
    }
    if (sql.startsWith("insert into projects")) {
      const id = this.projects.length + 1;
      this.projects.push({
        id,
        title: String(values[0]),
        category: String(values[1]),
        description: String(values[2]),
        imageUrl: values[3] ? String(values[3]) : null,
        linkUrl: values[4] ? String(values[4]) : null,
        featured: Number(values[5]),
        published: Number(values[6]),
        sortOrder: Number(values[7]),
        createdAt: new Date().toISOString(),
      });
      return { meta: { last_row_id: id, changes: 1 } };
    }
    if (sql.startsWith("update projects set")) {
      const row = this.projects.find(project => project.id === Number(values[8]));
      if (row) {
        Object.assign(row, {
          title: String(values[0]),
          category: String(values[1]),
          description: String(values[2]),
          imageUrl: values[3] ? String(values[3]) : null,
          linkUrl: values[4] ? String(values[4]) : null,
          featured: Number(values[5]),
          published: Number(values[6]),
          sortOrder: Number(values[7]),
        });
      }
      return { meta: { changes: row ? 1 : 0 } };
    }
    if (sql.startsWith("delete from projects")) {
      const index = this.projects.findIndex(project => project.id === Number(values[0]));
      if (index >= 0) this.projects.splice(index, 1);
      return { meta: { changes: index >= 0 ? 1 : 0 } };
    }
    throw new Error(`Unsupported run query: ${sql}`);
  }
}

async function createPasswordHash(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const derived = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", iterations: 100_000, salt }, key, 256));
  const encode = (bytes: Uint8Array) => Buffer.from(bytes).toString("base64url");
  return `pbkdf2-sha256$100000$${encode(salt)}$${encode(derived)}`;
}

let password = "";
let passwordHash = "";
let database: FakeD1;
let env: Env;
let pending: Promise<unknown>[];

function context() {
  return { waitUntil: (promise: Promise<unknown>) => pending.push(promise) };
}

function request(path: string, init: RequestInit = {}) {
  return new Request(`https://waliliens.test${path}`, init);
}

function contactBody(overrides: Record<string, unknown> = {}) {
  return {
    name: "Simo Example",
    email: "simo@example.com",
    service: "AI Automation",
    message: "Je souhaite automatiser le suivi de mes prospects.",
    website: "",
    turnstileToken: "valid-token",
    ...overrides,
  };
}

function mockExternalFetch({ turnstile = true, emailStatus = 200 } = {}) {
  vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.includes("turnstile")) return Response.json({ success: turnstile });
    if (url.includes("api.resend.com")) return new Response("{}", { status: emailStatus });
    throw new Error(`Unexpected external request: ${url}`);
  }));
}

async function login() {
  const response = await worker.fetch(
    request("/api/admin/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password }) }),
    env,
    context(),
  );
  const body = await response.json() as { csrfToken: string };
  const cookie = response.headers.get("set-cookie")?.split(";")[0] ?? "";
  return { cookie, csrf: body.csrfToken };
}

async function adminRequest(path: string, session: { cookie: string; csrf: string }, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("cookie", session.cookie);
  if (init.method && init.method !== "GET") headers.set("x-csrf-token", session.csrf);
  if (init.body) headers.set("content-type", "application/json");
  return worker.fetch(request(path, { ...init, headers }), env, context());
}

beforeAll(async () => {
  password = `${crypto.randomUUID()}${crypto.randomUUID()}`;
  passwordHash = await createPasswordHash(password);
});

beforeEach(() => {
  vi.restoreAllMocks();
  database = new FakeD1();
  pending = [];
  env = {
    DB: database as unknown as Env["DB"],
    ASSETS: { fetch: async () => new Response("asset") },
    ADMIN_PASSWORD_HASH: passwordHash,
    ADMIN_SESSION_SECRET: "test-session-secret-with-at-least-32-characters",
    RATE_LIMIT_SALT: "test-rate-limit-salt-with-at-least-32-characters",
    TURNSTILE_SECRET_KEY: "turnstile-secret",
    RESEND_API_KEY: "resend-key",
    CONTACT_TO_EMAIL: "waliliens.ai@gmail.com",
    CONTACT_FROM_EMAIL: "WALILIENS <contact@example.com>",
  };
  mockExternalFetch();
});

describe("contact API", () => {
  it("stores a valid contact submission", async () => {
    const response = await worker.fetch(request("/api/contact", { method: "POST", body: JSON.stringify(contactBody()) }), env, context());
    expect(response.status).toBe(201);
    expect(database.inquiries).toHaveLength(1);
    expect(database.inquiries[0]?.email).toBe("simo@example.com");
  });

  it.each([
    ["invalid email", { email: "not-an-email" }],
    ["short message", { message: "Bonjour" }],
    ["invalid service", { service: "SEO" }],
    ["honeypot", { website: "https://spam.example" }],
  ])("rejects %s", async (_name, overrides) => {
    const response = await worker.fetch(request("/api/contact", { method: "POST", body: JSON.stringify(contactBody(overrides)) }), env, context());
    expect(response.status).toBe(400);
    expect(database.inquiries).toHaveLength(0);
  });

  it("rejects an invalid Turnstile token", async () => {
    mockExternalFetch({ turnstile: false });
    const response = await worker.fetch(request("/api/contact", { method: "POST", body: JSON.stringify(contactBody()) }), env, context());
    expect(response.status).toBe(400);
    expect(database.inquiries).toHaveLength(0);
  });

  it("rate limits repeated submissions per IP", async () => {
    for (let index = 0; index < 5; index += 1) {
      const response = await worker.fetch(request("/api/contact", { method: "POST", headers: { "cf-connecting-ip": "203.0.113.8" }, body: JSON.stringify(contactBody({ message: `Message de demande suffisamment long numéro ${index}.` })) }), env, context());
      expect(response.status).toBe(201);
    }
    const limited = await worker.fetch(request("/api/contact", { method: "POST", headers: { "cf-connecting-ip": "203.0.113.8" }, body: JSON.stringify(contactBody({ message: "Une sixième demande suffisamment longue et distincte." })) }), env, context());
    expect(limited.status).toBe(429);
  });

  it("keeps the stored inquiry when email delivery fails", async () => {
    mockExternalFetch({ emailStatus: 500 });
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const response = await worker.fetch(request("/api/contact", { method: "POST", body: JSON.stringify(contactBody()) }), env, context());
    expect(response.status).toBe(201);
    await Promise.all(pending);
    expect(database.inquiries).toHaveLength(1);
  });
});

describe("projects API", () => {
  it("returns only published projects in sort order", async () => {
    database.projects.push(
      { id: 1, title: "Second", category: "Web", description: "A long enough description", imageUrl: null, linkUrl: null, featured: 0, published: 1, sortOrder: 20, createdAt: "2026-01-01" },
      { id: 2, title: "Hidden", category: "AI", description: "A long enough description", imageUrl: null, linkUrl: null, featured: 0, published: 0, sortOrder: 0, createdAt: "2026-01-03" },
      { id: 3, title: "First", category: "AI", description: "A long enough description", imageUrl: null, linkUrl: null, featured: 1, published: 1, sortOrder: 1, createdAt: "2026-01-02" },
    );
    const response = await worker.fetch(request("/api/projects"), env, context());
    const projects = await response.json() as ProjectRow[];
    expect(projects.map(project => project.title)).toEqual(["First", "Second"]);
  });
});

describe("admin API", () => {
  it("returns 401 without an admin session", async () => {
    const response = await worker.fetch(request("/api/admin/projects"), env, context());
    expect(response.status).toBe(401);
  });

  it("supports project create, update and delete", async () => {
    const session = await login();
    const created = await adminRequest("/api/admin/projects", session, { method: "POST", body: JSON.stringify({ title: "Mission Atlas", category: "Web Development", description: "Une expérience digitale complète et performante.", imageUrl: "/assets/hero-meknes.png", linkUrl: "https://example.com", featured: true, published: true, sortOrder: 2 }) });
    expect(created.status).toBe(201);
    expect(database.projects).toHaveLength(1);

    const updated = await adminRequest("/api/admin/projects/1", session, { method: "PATCH", body: JSON.stringify({ published: false, sortOrder: 5 }) });
    expect(updated.status).toBe(200);
    expect(database.projects[0]?.published).toBe(0);
    expect(database.projects[0]?.sortOrder).toBe(5);

    const removed = await adminRequest("/api/admin/projects/1", session, { method: "DELETE" });
    expect(removed.status).toBe(200);
    expect(database.projects).toHaveLength(0);
  });

  it("marks an inquiry as handled", async () => {
    database.inquiries.push({ id: 1, name: "Simo", email: "simo@example.com", service: "AI Agents", message: "A sufficiently long message", handled: 0, createdAt: new Date().toISOString() });
    const session = await login();
    const response = await adminRequest("/api/admin/inquiries/1", session, { method: "PATCH", body: JSON.stringify({ handled: true }) });
    expect(response.status).toBe(200);
    expect(database.inquiries[0]?.handled).toBe(1);
  });

  it("rejects dangerous project URLs", async () => {
    const session = await login();
    const response = await adminRequest("/api/admin/projects", session, { method: "POST", body: JSON.stringify({ title: "Unsafe project", category: "Web Development", description: "A sufficiently long project description.", imageUrl: "javascript:alert(1)", linkUrl: null, featured: false, published: true, sortOrder: 0 }) });
    expect(response.status).toBe(400);
    expect(database.projects).toHaveLength(0);
  });
});
