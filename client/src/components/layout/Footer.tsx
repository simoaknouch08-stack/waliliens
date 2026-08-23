/**
 * WALILIENS — minimal footer.
 * Style: Cinematic Dark Luxury (ideas.md)
 */
import { BRAND } from "@/lib/constants";
import { emitOpenContact } from "@/lib/contactEvent";
import { Instagram, Mail, MessageCircle, Phone } from "lucide-react";
import BrandMark from "@/components/ui/BrandMark";
import { buildGeneralWhatsAppUrl } from "@/lib/contactLinks";

export default function Footer() {
  return (
    <footer className="relative border-t border-white/5 bg-[#02060A]" role="contentinfo">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div className="flex items-center gap-3">
          <BrandMark size={24} />
          <div>
            <p className="font-display text-xs tracking-[0.3em] text-foreground">
              {BRAND.name}
            </p>
            <p className="font-display text-[10px] tracking-[0.28em] text-muted-foreground mt-0.5">
              {BRAND.services}
            </p>
          </div>
        </div>

        <p className="font-display text-[11px] tracking-[0.4em] text-muted-foreground">
          {BRAND.tagline.toUpperCase()}
        </p>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-display text-[11px] tracking-[0.18em] text-muted-foreground">
          <a
            href={`mailto:${BRAND.email}`}
            aria-label={`Email: ${BRAND.email}`}
            className="hover:text-cyan-300 transition-colors duration-300">
            {BRAND.email}
          </a>
          <a
            href={buildGeneralWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`WhatsApp: ${BRAND.phoneInternational}`}
            className="hover:text-cyan-300 transition-colors duration-300">
            WhatsApp
          </a>
        </div>

        <div className="flex items-center gap-5">
          <a
            href="https://www.instagram.com/walili_aliens/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram @walili_aliens"
            className="text-muted-foreground hover:text-cyan-300 transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-cyan-400">
            <Instagram className="h-4 w-4" />
          </a>
          <button
            onClick={() => emitOpenContact()}
            aria-label={`Email ${BRAND.email}`}
            className="text-muted-foreground hover:text-cyan-300 transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-cyan-400">
            <Mail className="h-4 w-4" />
          </button>
          <a
            href={`tel:${BRAND.phone}`}
            aria-label={`Phone: ${BRAND.phone}`}
            className="text-muted-foreground hover:text-cyan-300 transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-cyan-400">
            <Phone className="h-4 w-4" />
          </a>
          <a
            href={buildGeneralWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`WhatsApp: ${BRAND.phoneInternational}`}
            className="text-muted-foreground hover:text-cyan-300 transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-cyan-400">
            <MessageCircle className="h-4 w-4" />
          </a>
        </div>
      </div>
      <div className="border-t border-white/5">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-4 flex flex-wrap items-center justify-between gap-4">
          <p className="font-display text-[10px] tracking-[0.3em] text-white/30">
            © WALILIENS 2026
          </p>
          <nav aria-label="Informations légales" className="flex flex-wrap gap-5 font-display text-[10px] tracking-[0.15em] text-white/35">
            <a href="/privacy" className="transition-colors hover:text-cyan-200">CONFIDENTIALITÉ</a>
            <a href="/legal" className="transition-colors hover:text-cyan-200">MENTIONS LÉGALES</a>
            <a href="/terms" className="transition-colors hover:text-cyan-200">CONDITIONS</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
