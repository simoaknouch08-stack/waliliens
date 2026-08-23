import { BRAND } from "./constants";

export interface ContactDraft {
  name: string;
  email: string;
  service: string;
  message: string;
}

function contactBody(draft: ContactDraft) {
  return [
    "Bonjour WALILIENS,",
    "",
    `Nom : ${draft.name.trim()}`,
    `Email : ${draft.email.trim()}`,
    `Service : ${draft.service.trim()}`,
    "",
    draft.message.trim(),
  ].join("\n");
}

export function buildWhatsAppUrl(draft: ContactDraft) {
  return `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(contactBody(draft))}`;
}

export function buildEmailUrl(draft: ContactDraft) {
  const subject = `Nouvelle mission — ${draft.service.trim()}`;
  return `mailto:${BRAND.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(contactBody(draft))}`;
}

export function buildGeneralWhatsAppUrl() {
  return `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(
    "Bonjour WALILIENS, je souhaite discuter de mon projet.",
  )}`;
}
