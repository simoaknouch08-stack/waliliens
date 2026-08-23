import Footer from "@/components/layout/Footer";
import BrandMark from "@/components/ui/BrandMark";
import ContactModal from "@/components/ui/ContactModal";
import { BRAND } from "@/lib/constants";
import { onOpenContact } from "@/lib/contactEvent";
import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";

type LegalKind = "privacy" | "legal" | "terms";

const CONTENT: Record<LegalKind, { title: string; intro: string; sections: Array<{ title: string; paragraphs: string[] }> }> = {
  privacy: {
    title: "Politique de confidentialité",
    intro: "Cette politique explique comment WALILIENS traite les informations transmises depuis le formulaire de contact.",
    sections: [
      {
        title: "Informations collectées",
        paragraphs: [
          "Nous collectons le nom, l’adresse e-mail, le service sélectionné et le message que vous choisissez de nous transmettre.",
          "Une empreinte technique non réversible de l’adresse IP peut être utilisée temporairement afin de limiter les abus et les envois répétés.",
        ],
      },
      {
        title: "Finalités et stockage",
        paragraphs: [
          "Ces informations servent uniquement à comprendre votre demande, vous répondre et assurer le suivi commercial correspondant.",
          "Les demandes sont stockées dans une base Cloudflare D1 liée à ce site. Elles sont conservées pendant 24 mois au maximum, sauf obligation légale ou relation contractuelle nécessitant une durée différente.",
        ],
      },
      {
        title: "E-mails et protection anti-spam",
        paragraphs: [
          "Après l’enregistrement de la demande, Resend traite l’envoi d’une notification interne à WALILIENS et d’un accusé de réception au demandeur.",
          "Cloudflare Turnstile vérifie que l’envoi n’est pas automatisé. Son traitement est soumis à la politique de confidentialité de Cloudflare.",
        ],
      },
      {
        title: "Vos droits",
        paragraphs: [
          `Vous pouvez demander l’accès, la correction ou la suppression de vos informations en écrivant à ${BRAND.email}. Nous pourrons demander une vérification raisonnable de votre identité avant d’agir.`,
        ],
      },
    ],
  },
  legal: {
    title: "Mentions légales",
    intro: "Informations relatives à l’édition et à l’hébergement du site WALILIENS.",
    sections: [
      {
        title: "Éditeur",
        paragraphs: [
          `WALILIENS — agence digitale basée à Meknès, Maroc. Contact : ${BRAND.email}. Téléphone : ${BRAND.phone}.`,
          "Le responsable de publication est le représentant de WALILIENS.",
        ],
      },
      {
        title: "Hébergement",
        paragraphs: [
          "Le site est déployé sur l’infrastructure Cloudflare. Les services techniques associés peuvent traiter les journaux strictement nécessaires à la sécurité et au fonctionnement.",
        ],
      },
      {
        title: "Propriété intellectuelle",
        paragraphs: [
          "Les textes, créations graphiques, éléments de marque, animations et contenus originaux présents sur ce site appartiennent à WALILIENS ou sont utilisés avec autorisation. Toute reproduction non autorisée est interdite.",
        ],
      },
    ],
  },
  terms: {
    title: "Conditions d’utilisation",
    intro: "L’accès au site implique l’acceptation des présentes conditions d’utilisation.",
    sections: [
      {
        title: "Objet du site",
        paragraphs: [
          "Ce site présente les services de WALILIENS en développement web, automatisation par l’IA et agents IA. Son contenu est informatif et ne constitue pas une offre contractuelle définitive.",
        ],
      },
      {
        title: "Demandes et prestations",
        paragraphs: [
          "L’envoi du formulaire de contact ne crée aucun contrat. Toute mission fait l’objet d’un échange, d’un périmètre, d’un calendrier et de conditions commerciales convenus séparément.",
        ],
      },
      {
        title: "Utilisation acceptable",
        paragraphs: [
          "Il est interdit de perturber le site, de contourner ses protections, d’envoyer du contenu illicite ou d’utiliser les formulaires à des fins de spam.",
          "WALILIENS veille à la disponibilité et à l’exactitude du site, sans pouvoir garantir une absence totale d’interruption ou d’erreur indépendante de sa volonté.",
        ],
      },
    ],
  },
};

export default function LegalPage({ kind }: { kind: LegalKind }) {
  const page = CONTENT[kind];
  const [contactOpen, setContactOpen] = useState(false);

  useEffect(() => {
    document.title = `${page.title} — WALILIENS`;
    window.scrollTo(0, 0);
    return onOpenContact(() => setContactOpen(true));
  }, [page.title]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#02060A] text-foreground">
      <header className="border-b border-white/5">
        <div className="mx-auto flex h-20 max-w-5xl items-center justify-between px-6">
          <a href="/" className="flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-cyan-400">
            <BrandMark size={30} />
            <span className="font-display text-sm tracking-[0.28em]">WALILIENS</span>
          </a>
          <a href="/" className="flex items-center gap-2 text-xs tracking-[0.12em] text-white/55 transition-colors hover:text-cyan-200">
            <ArrowLeft className="h-4 w-4" /> Accueil
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-20 sm:py-28">
        <p className="font-display text-[11px] tracking-[0.35em] text-cyan-300">INFORMATIONS</p>
        <h1 className="mt-5 font-display text-3xl uppercase tracking-tight sm:text-5xl">{page.title}</h1>
        <p className="mt-6 max-w-2xl text-base leading-8 text-white/60">{page.intro}</p>
        <div className="mt-14 space-y-12">
          {page.sections.map(section => (
            <section key={section.title}>
              <h2 className="font-display text-lg uppercase tracking-[0.08em] text-cyan-100">{section.title}</h2>
              <div className="mt-4 space-y-4">
                {section.paragraphs.map(paragraph => <p key={paragraph} className="text-sm leading-7 text-white/60">{paragraph}</p>)}
              </div>
            </section>
          ))}
        </div>
        <p className="mt-16 border-t border-white/10 pt-6 text-xs text-white/35">Dernière mise à jour : 21 août 2026.</p>
      </main>
      <Footer />
      <ContactModal open={contactOpen} onOpenChange={setContactOpen} />
    </div>
  );
}
