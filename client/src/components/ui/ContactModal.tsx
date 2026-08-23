import { useEffect, useRef, useState } from "react";
import {
  LoaderCircle,
  Mail,
  MessageCircle,
  Send,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  buildEmailUrl,
  buildWhatsAppUrl,
  type ContactDraft,
} from "@/lib/contactLinks";
import { toast } from "sonner";

const SERVICES = [
  { value: "AI Automation", label: "AI Automation" },
  { value: "Web Development", label: "Web Development" },
  { value: "AI Agents", label: "AI Agents" },
] as const;

const TURNSTILE_SITE_KEY =
  import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim() ?? "";
const TURNSTILE_SCRIPT =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type TurnstileApi = {
  render(
    container: HTMLElement,
    options: {
      sitekey: string;
      theme: "dark";
      size: "flexible";
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    }
  ): string;
  reset(widgetId?: string): void;
  remove(widgetId: string): void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

function submissionError(status: number) {
  if (status === 429) {
    return "Trop de demandes ont été envoyées. Merci de réessayer dans quelques minutes.";
  }
  if (status === 400) {
    return "La vérification anti-spam a expiré ou les informations sont invalides. Merci de réessayer.";
  }
  return "Votre demande n’a pas pu être envoyée. Merci de réessayer dans un instant.";
}

export default function ContactModal({
  open,
  onOpenChange,
  initialService,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialService?: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const turnstileContainerRef = useRef<HTMLDivElement>(null);
  const turnstileWidgetRef = useRef<string | undefined>(undefined);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState(initialService ?? SERVICES[0].value);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const secureFormEnabled = Boolean(TURNSTILE_SITE_KEY);

  useEffect(() => {
    if (
      initialService &&
      SERVICES.some(item => item.value === initialService)
    ) {
      setService(initialService);
    }
  }, [initialService]);

  useEffect(() => {
    if (!open) return;
    setSubmitted(false);
    setTurnstileToken("");
  }, [open]);

  useEffect(() => {
    if (!open || !TURNSTILE_SITE_KEY) return;

    let cancelled = false;
    const renderWidget = () => {
      if (
        cancelled ||
        turnstileWidgetRef.current ||
        !window.turnstile ||
        !turnstileContainerRef.current
      ) {
        return;
      }
      turnstileWidgetRef.current = window.turnstile.render(
        turnstileContainerRef.current,
        {
          sitekey: TURNSTILE_SITE_KEY,
          theme: "dark",
          size: "flexible",
          callback: setTurnstileToken,
          "expired-callback": () => {
            setTurnstileToken("");
            window.turnstile?.reset(turnstileWidgetRef.current);
          },
          "error-callback": () => {
            setTurnstileToken("");
            toast.error("La vérification anti-spam n’a pas pu démarrer.");
          },
        }
      );
    };

    let script = document.querySelector<HTMLScriptElement>(
      "script[data-waliliens-turnstile]"
    );
    if (!script) {
      script = document.createElement("script");
      script.src = TURNSTILE_SCRIPT;
      script.async = true;
      script.defer = true;
      script.dataset.waliliensTurnstile = "true";
      document.head.appendChild(script);
    }

    if (window.turnstile) renderWidget();
    else script.addEventListener("load", renderWidget);

    return () => {
      cancelled = true;
      script?.removeEventListener("load", renderWidget);
      if (turnstileWidgetRef.current && window.turnstile) {
        window.turnstile.remove(turnstileWidgetRef.current);
        turnstileWidgetRef.current = undefined;
      }
    };
  }, [open]);

  const getDraft = (): ContactDraft | null => {
    if (!formRef.current?.reportValidity()) return null;
    if (!name.trim() || !email.trim() || message.trim().length < 10) {
      toast.error(
        "Merci de remplir tous les champs (10 caractères minimum pour le message). "
      );
      return null;
    }
    return {
      name: name.trim(),
      email: email.trim(),
      service,
      message: message.trim(),
    };
  };

  const openWhatsApp = (event: React.FormEvent) => {
    event.preventDefault();
    const draft = getDraft();
    if (!draft) return;
    window.location.assign(buildWhatsAppUrl(draft));
  };

  const openEmail = () => {
    const draft = getDraft();
    if (!draft) return;
    window.location.href = buildEmailUrl(draft);
  };

  const submitContact = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;

    const draft = getDraft();
    if (!draft) return;
    if (!TURNSTILE_SITE_KEY) {
      window.location.assign(buildWhatsAppUrl(draft));
      return;
    }
    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      toast.error("Merci de terminer la vérification anti-spam.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...draft,
          website,
          turnstileToken,
        }),
      });

      if (!response.ok) {
        toast.error(submissionError(response.status));
        window.turnstile?.reset(turnstileWidgetRef.current);
        setTurnstileToken("");
        return;
      }

      setName("");
      setEmail("");
      setMessage("");
      setWebsite("");
      setSubmitted(true);
      window.turnstile?.reset(turnstileWidgetRef.current);
      setTurnstileToken("");
      toast.success("Votre demande a bien été envoyée.");
    } catch {
      toast.error(submissionError(0));
      window.turnstile?.reset(turnstileWidgetRef.current);
      setTurnstileToken("");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto border-cyan-400/20 bg-[#071520] text-foreground">
        <DialogHeader>
          <DialogTitle className="font-display uppercase tracking-tight">
            Lancer votre mission
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {secureFormEnabled
              ? "Décrivez votre projet. La demande sera transmise directement à l’équipe WALILIENS."
              : "Décrivez votre projet, puis contactez-nous directement par WhatsApp ou Email."}
          </DialogDescription>
        </DialogHeader>

        {submitted && (
          <div
            className="flex items-start gap-3 rounded-xl border border-emerald-400/25 bg-emerald-400/10 p-4 text-sm text-emerald-100"
            role="status"
          >
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
            <p>Mission reçue. Nous vous répondrons rapidement par email.</p>
          </div>
        )}

        <form
          ref={formRef}
          onSubmit={secureFormEnabled ? submitContact : openWhatsApp}
          className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="c-name" className="text-xs tracking-[0.15em]">
              Nom
            </Label>
            <Input
              id="c-name"
              name="name"
              required
              minLength={2}
              maxLength={120}
              autoComplete="name"
              value={name}
              onChange={event => setName(event.target.value)}
              placeholder="Votre nom"
              className="border-white/10 bg-white/5 focus-visible:ring-cyan-400/40"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="c-email" className="text-xs tracking-[0.15em]">
              Email
            </Label>
            <Input
              id="c-email"
              name="email"
              type="email"
              required
              maxLength={320}
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={event => setEmail(event.target.value)}
              placeholder="vous@entreprise.com"
              className="border-white/10 bg-white/5 focus-visible:ring-cyan-400/40"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs tracking-[0.15em]">Service</Label>
            <Select value={service} onValueChange={setService}>
              <SelectTrigger className="border-white/10 bg-white/5">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-cyan-400/20 bg-[#071520]">
                {SERVICES.map(item => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="c-message" className="text-xs tracking-[0.15em]">
              Message
            </Label>
            <Textarea
              id="c-message"
              name="message"
              required
              minLength={10}
              maxLength={4000}
              value={message}
              onChange={event => setMessage(event.target.value)}
              rows={4}
              placeholder="Parlez-nous de votre projet…"
              className="border-white/10 bg-white/5 focus-visible:ring-cyan-400/40"
            />
            <p className="text-right text-[10px] text-white/35">
              {message.length}/4000
            </p>
          </div>

          <div
            className="absolute left-[-10000px] top-auto h-px w-px overflow-hidden"
            aria-hidden="true"
          >
            <Label htmlFor="c-website">Site web</Label>
            <Input
              id="c-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={event => setWebsite(event.target.value)}
            />
          </div>

          {secureFormEnabled ? (
            <div ref={turnstileContainerRef} className="min-h-[65px] w-full" />
          ) : (
            <p className="text-center text-[11px] text-white/40">
              Choisissez votre canal préféré. Le message reste modifiable avant
              l’envoi.
            </p>
          )}

          {secureFormEnabled ? (
            <Button
              type="submit"
              disabled={isSubmitting || !turnstileToken}
              className="w-full bg-emerald-400 font-display uppercase tracking-[0.12em] text-[#02060A] hover:bg-emerald-300 disabled:opacity-60"
            >
              {isSubmitting ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {isSubmitting ? "Envoi…" : "Envoyer la demande"}
            </Button>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <Button
                type="submit"
                className="bg-emerald-400 font-display uppercase tracking-[0.12em] text-[#02060A] hover:bg-emerald-300">
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={openEmail}
                className="border-cyan-400/40 bg-cyan-400/5 font-display uppercase tracking-[0.12em] text-cyan-200 hover:bg-cyan-400/10 hover:text-cyan-100">
                <Mail className="h-4 w-4" />
                Email
              </Button>
            </div>
          )}

          <p className="text-center text-[11px] leading-relaxed text-white/40">
            Vos informations sont utilisées uniquement pour répondre à votre
            demande.
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
}
