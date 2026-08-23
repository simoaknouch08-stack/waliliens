import BrandMark from "@/components/ui/BrandMark";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, LogOut, MailCheck, Pencil, Plus, RefreshCw, Rocket, Trash2 } from "lucide-react";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

type Inquiry = {
  id: number;
  name: string;
  email: string;
  service: string;
  message: string;
  handled: boolean;
  createdAt: string;
};

type Project = {
  id: number;
  title: string;
  category: string;
  description: string;
  imageUrl: string | null;
  linkUrl: string | null;
  featured: boolean;
  published: boolean;
  sortOrder: number;
};

type ProjectForm = Omit<Project, "id">;

const EMPTY_PROJECT: ProjectForm = {
  title: "",
  category: "Web Development",
  description: "",
  imageUrl: null,
  linkUrl: null,
  featured: false,
  published: false,
  sortOrder: 0,
};

class ApiError extends Error {
  constructor(public status: number) {
    super(`API request failed (${status})`);
  }
}

async function api<T>(path: string, init: RequestInit = {}, csrfToken?: string): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body) headers.set("content-type", "application/json");
  if (csrfToken && init.method && init.method !== "GET") {
    headers.set("x-csrf-token", csrfToken);
  }
  const response = await fetch(path, { ...init, headers, credentials: "same-origin" });
  if (!response.ok) throw new ApiError(response.status);
  return response.json() as Promise<T>;
}

function notifyProjectRefresh() {
  if ("BroadcastChannel" in window) {
    const channel = new BroadcastChannel("waliliens-projects");
    channel.postMessage("refresh");
    channel.close();
  }
}

export default function AdminPage() {
  const [status, setStatus] = useState<"loading" | "authenticated" | "unauthenticated" | "forbidden">("loading");
  const [csrfToken, setCsrfToken] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const checkSession = useCallback(async () => {
    setStatus("loading");
    try {
      const session = await api<{ role: string; csrfToken: string }>("/api/admin/session");
      if (session.role !== "admin") {
        setStatus("forbidden");
        return;
      }
      setCsrfToken(session.csrfToken);
      setStatus("authenticated");
    } catch (error) {
      setStatus(error instanceof ApiError && error.status === 403 ? "forbidden" : "unauthenticated");
    }
  }, []);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  const login = async (event: FormEvent) => {
    event.preventDefault();
    setLoggingIn(true);
    setLoginError("");
    try {
      const session = await api<{ role: string; csrfToken: string }>("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({ password }),
      });
      setPassword("");
      setCsrfToken(session.csrfToken);
      setStatus(session.role === "admin" ? "authenticated" : "forbidden");
    } catch (error) {
      setLoginError(
        error instanceof ApiError && error.status === 503
          ? "L’authentification administrateur n’est pas encore configurée."
          : "Mot de passe incorrect ou session refusée.",
      );
    } finally {
      setLoggingIn(false);
    }
  };

  const logout = async () => {
    try {
      await api("/api/admin/logout", { method: "POST" }, csrfToken);
    } finally {
      setCsrfToken("");
      setStatus("unauthenticated");
    }
  };

  if (status === "loading") {
    return (
      <AdminShell>
        <div className="grid min-h-[70vh] place-items-center text-sm text-white/55" role="status">
          Vérification de la session…
        </div>
      </AdminShell>
    );
  }

  if (status === "forbidden") {
    return (
      <AdminShell>
        <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center gap-5 text-center">
          <BrandMark size={64} />
          <h1 className="font-display text-2xl uppercase tracking-[0.12em] text-white">Accès refusé</h1>
          <p className="text-sm leading-relaxed text-white/55">
            Votre session est valide, mais elle ne possède pas le rôle administrateur requis.
          </p>
          <Button variant="outline" onClick={() => void logout()}>Fermer la session</Button>
        </div>
      </AdminShell>
    );
  }

  if (status === "unauthenticated") {
    return (
      <AdminShell>
        <div className="mx-auto flex min-h-[75vh] max-w-sm flex-col justify-center">
          <div className="rounded-2xl border border-cyan-400/15 bg-white/[0.035] p-7 shadow-2xl shadow-cyan-950/20">
            <BrandMark size={58} />
            <h1 className="mt-6 font-display text-2xl uppercase tracking-[0.12em] text-white">Espace WALILIENS</h1>
            <p className="mt-2 text-sm leading-relaxed text-white/55">
              Connexion sécurisée réservée à l’administration de l’agence.
            </p>
            <form onSubmit={login} className="mt-7 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="admin-password">Mot de passe</Label>
                <Input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  minLength={12}
                  value={password}
                  onChange={event => setPassword(event.target.value)}
                  className="border-white/10 bg-white/5"
                />
              </div>
              {loginError && <p className="text-sm text-red-300" role="alert">{loginError}</p>}
              <Button type="submit" disabled={loggingIn} className="w-full bg-cyan-300 text-[#02060A] hover:bg-cyan-200">
                {loggingIn ? "Connexion…" : "Se connecter"}
              </Button>
            </form>
          </div>
        </div>
      </AdminShell>
    );
  }

  return <Dashboard csrfToken={csrfToken} onUnauthorized={() => setStatus("unauthenticated")} onLogout={logout} />;
}

function AdminShell({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#02060A] px-5 py-8 text-white sm:px-8">{children}</div>;
}

function Dashboard({
  csrfToken,
  onUnauthorized,
  onLogout,
}: {
  csrfToken: string;
  onUnauthorized: () => void;
  onLogout: () => Promise<void>;
}) {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [nextInquiries, nextProjects] = await Promise.all([
        api<Inquiry[]>("/api/admin/inquiries"),
        api<Project[]>("/api/admin/projects"),
      ]);
      setInquiries(nextInquiries);
      setProjects(nextProjects);
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) onUnauthorized();
      else setError("Impossible de charger les données. Réessayez dans un instant.");
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <AdminShell>
      <div className="mx-auto max-w-7xl">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-5 border-b border-white/10 pb-6">
          <div className="flex items-center gap-4">
            <BrandMark size={42} />
            <div>
              <p className="font-display text-xs tracking-[0.28em] text-cyan-300">WALILIENS CONTROL</p>
              <h1 className="mt-1 text-xl font-semibold">Demandes & réalisations</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}>
              <RefreshCw className="mr-2 h-4 w-4" /> Actualiser
            </Button>
            <Button variant="ghost" size="sm" asChild>
              <a href="/"><ArrowLeft className="mr-2 h-4 w-4" /> Site public</a>
            </Button>
            <Button variant="ghost" size="sm" onClick={() => void onLogout()}>
              <LogOut className="mr-2 h-4 w-4" /> Déconnexion
            </Button>
          </div>
        </header>

        {error && (
          <div className="mb-6 rounded-xl border border-red-400/25 bg-red-400/10 p-4 text-sm text-red-200" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid min-h-64 place-items-center text-sm text-white/50" role="status">Chargement…</div>
        ) : (
          <div className="space-y-10">
            <InquiriesPanel inquiries={inquiries} csrfToken={csrfToken} onChange={load} onUnauthorized={onUnauthorized} />
            <ProjectsPanel projects={projects} csrfToken={csrfToken} onChange={load} onUnauthorized={onUnauthorized} />
          </div>
        )}
      </div>
    </AdminShell>
  );
}

async function runMutation(
  path: string,
  init: RequestInit,
  csrfToken: string,
  onUnauthorized: () => void,
) {
  try {
    await api(path, init, csrfToken);
    return true;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) onUnauthorized();
    else toast.error("L’opération a échoué.");
    return false;
  }
}

function InquiriesPanel({
  inquiries,
  csrfToken,
  onChange,
  onUnauthorized,
}: {
  inquiries: Inquiry[];
  csrfToken: string;
  onChange: () => Promise<void>;
  onUnauthorized: () => void;
}) {
  const updateHandled = async (inquiry: Inquiry, handled: boolean) => {
    const ok = await runMutation(
      `/api/admin/inquiries/${inquiry.id}`,
      { method: "PATCH", body: JSON.stringify({ handled }) },
      csrfToken,
      onUnauthorized,
    );
    if (ok) await onChange();
  };

  const remove = async (inquiry: Inquiry) => {
    if (!window.confirm(`Supprimer définitivement la demande de ${inquiry.name} ?`)) return;
    const ok = await runMutation(
      `/api/admin/inquiries/${inquiry.id}`,
      { method: "DELETE" },
      csrfToken,
      onUnauthorized,
    );
    if (ok) {
      toast.success("Demande supprimée");
      await onChange();
    }
  };

  const pending = inquiries.filter(inquiry => !inquiry.handled).length;
  return (
    <section aria-labelledby="inquiries-title">
      <div className="mb-4 flex items-center justify-between">
        <h2 id="inquiries-title" className="flex items-center gap-2 font-display text-lg uppercase tracking-[0.1em]">
          <MailCheck className="h-5 w-5 text-cyan-300" /> Demandes
        </h2>
        <span className="rounded-full bg-cyan-300/10 px-3 py-1 text-xs text-cyan-200">{pending} à traiter</span>
      </div>
      {inquiries.length === 0 ? (
        <EmptyState text="Aucune demande de contact pour le moment." />
      ) : (
        <div className="grid gap-4">
          {inquiries.map(inquiry => (
            <article key={inquiry.id} className={`rounded-xl border p-5 ${inquiry.handled ? "border-white/8 bg-white/[0.02]" : "border-cyan-300/20 bg-cyan-300/[0.04]"}`}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">{inquiry.name}</h3>
                    <span className="rounded bg-white/5 px-2 py-1 text-xs text-white/55">{inquiry.service}</span>
                    <time className="text-xs text-white/40" dateTime={inquiry.createdAt}>
                      {new Date(inquiry.createdAt).toLocaleString("fr-FR")}
                    </time>
                  </div>
                  <a href={`mailto:${inquiry.email}`} className="mt-1 inline-block text-sm text-cyan-300 hover:underline">{inquiry.email}</a>
                  <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-white/70">{inquiry.message}</p>
                </div>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-xs text-white/55">
                    Traité
                    <Switch checked={inquiry.handled} onCheckedChange={checked => void updateHandled(inquiry, checked)} />
                  </label>
                  <Button variant="ghost" size="icon" aria-label={`Supprimer la demande de ${inquiry.name}`} onClick={() => void remove(inquiry)}>
                    <Trash2 className="h-4 w-4 text-red-300" />
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function ProjectsPanel({
  projects,
  csrfToken,
  onChange,
  onUnauthorized,
}: {
  projects: Project[];
  csrfToken: string;
  onChange: () => Promise<void>;
  onUnauthorized: () => void;
}) {
  const [editing, setEditing] = useState<(ProjectForm & { id?: number }) | null>(null);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!editing) return;
    setSaving(true);
    const { id, ...payload } = editing;
    const ok = await runMutation(
      id ? `/api/admin/projects/${id}` : "/api/admin/projects",
      { method: id ? "PATCH" : "POST", body: JSON.stringify(payload) },
      csrfToken,
      onUnauthorized,
    );
    setSaving(false);
    if (ok) {
      setEditing(null);
      notifyProjectRefresh();
      toast.success(id ? "Projet mis à jour" : "Projet créé");
      await onChange();
    }
  };

  const patchProject = async (project: Project, patch: Partial<ProjectForm>) => {
    const ok = await runMutation(
      `/api/admin/projects/${project.id}`,
      { method: "PATCH", body: JSON.stringify(patch) },
      csrfToken,
      onUnauthorized,
    );
    if (ok) {
      notifyProjectRefresh();
      await onChange();
    }
  };

  const remove = async (project: Project) => {
    if (!window.confirm(`Supprimer définitivement le projet « ${project.title} » ?`)) return;
    const ok = await runMutation(
      `/api/admin/projects/${project.id}`,
      { method: "DELETE" },
      csrfToken,
      onUnauthorized,
    );
    if (ok) {
      notifyProjectRefresh();
      toast.success("Projet supprimé");
      await onChange();
    }
  };

  return (
    <section aria-labelledby="projects-title">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id="projects-title" className="flex items-center gap-2 font-display text-lg uppercase tracking-[0.1em]">
          <Rocket className="h-5 w-5 text-cyan-300" /> Réalisations
        </h2>
        <Button size="sm" onClick={() => setEditing({ ...EMPTY_PROJECT })}>
          <Plus className="mr-2 h-4 w-4" /> Ajouter
        </Button>
      </div>
      {projects.length === 0 ? (
        <EmptyState text="Aucun projet. Ajoutez la première réalisation publique." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map(project => (
            <article key={project.id} className="overflow-hidden rounded-xl border border-white/8 bg-white/[0.025]">
              {project.imageUrl ? (
                <img src={project.imageUrl} alt={`Aperçu du projet ${project.title}`} className="aspect-video w-full object-cover" loading="lazy" />
              ) : (
                <div className="grid aspect-video place-items-center bg-gradient-to-br from-cyan-950/40 to-[#02060A] text-xs tracking-[0.2em] text-white/35">WALILIENS</div>
              )}
              <div className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold">{project.title}</h3>
                    <p className="mt-1 text-xs text-cyan-300">{project.category} · ordre {project.sortOrder}</p>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" aria-label={`Modifier ${project.title}`} onClick={() => setEditing({ ...project })}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" aria-label={`Supprimer ${project.title}`} onClick={() => void remove(project)}>
                      <Trash2 className="h-4 w-4 text-red-300" />
                    </Button>
                  </div>
                </div>
                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-white/55">{project.description}</p>
                <div className="mt-5 flex flex-wrap items-center gap-5 text-xs text-white/55">
                  <label className="flex items-center gap-2">Publié <Switch checked={project.published} onCheckedChange={published => void patchProject(project, { published })} /></label>
                  <label className="flex items-center gap-2">À la une <Switch checked={project.featured} onCheckedChange={featured => void patchProject(project, { featured })} /></label>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Dialog open={editing !== null} onOpenChange={open => !open && setEditing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto border-cyan-300/15 bg-[#071520] text-white sm:max-w-xl">
          <DialogHeader><DialogTitle>{editing?.id ? "Modifier le projet" : "Créer un projet"}</DialogTitle></DialogHeader>
          {editing && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Titre" id="project-title" wide>
                <Input id="project-title" value={editing.title} onChange={event => setEditing({ ...editing, title: event.target.value })} />
              </Field>
              <Field label="Catégorie" id="project-category">
                <Input id="project-category" value={editing.category} onChange={event => setEditing({ ...editing, category: event.target.value })} />
              </Field>
              <Field label="Ordre" id="project-order">
                <Input id="project-order" type="number" min={-10000} max={10000} value={editing.sortOrder} onChange={event => setEditing({ ...editing, sortOrder: Number(event.target.value) })} />
              </Field>
              <Field label="Description" id="project-description" wide>
                <Textarea id="project-description" rows={5} value={editing.description} onChange={event => setEditing({ ...editing, description: event.target.value })} />
              </Field>
              <Field label="URL de l’image" id="project-image" wide>
                <Input id="project-image" placeholder="https://… ou /assets/…" value={editing.imageUrl ?? ""} onChange={event => setEditing({ ...editing, imageUrl: event.target.value || null })} />
              </Field>
              <Field label="URL du projet" id="project-link" wide>
                <Input id="project-link" placeholder="https://…" value={editing.linkUrl ?? ""} onChange={event => setEditing({ ...editing, linkUrl: event.target.value || null })} />
              </Field>
              <label className="flex items-center gap-3 text-sm">Publié <Switch checked={editing.published} onCheckedChange={published => setEditing({ ...editing, published })} /></label>
              <label className="flex items-center gap-3 text-sm">À la une <Switch checked={editing.featured} onCheckedChange={featured => setEditing({ ...editing, featured })} /></label>
              <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
                <Button variant="outline" onClick={() => setEditing(null)}>Annuler</Button>
                <Button onClick={() => void save()} disabled={saving}>{saving ? "Enregistrement…" : "Enregistrer"}</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

function Field({ label, id, wide, children }: { label: string; id: string; wide?: boolean; children: React.ReactNode }) {
  return <div className={`space-y-2 ${wide ? "sm:col-span-2" : ""}`}><Label htmlFor={id}>{label}</Label>{children}</div>;
}

function EmptyState({ text }: { text: string }) {
  return <div className="rounded-xl border border-dashed border-white/10 p-10 text-center text-sm text-white/45">{text}</div>;
}
