import { describe, expect, it } from "vitest";
import { buildEmailUrl, buildGeneralWhatsAppUrl, buildWhatsAppUrl } from "./contactLinks";

const draft = {
  name: "Simo",
  email: "simo@example.com",
  service: "Web Development",
  message: "Je souhaite lancer un nouveau site.",
};

describe("contact links", () => {
  it("builds an international WhatsApp link with the full draft", () => {
    const url = new URL(buildWhatsAppUrl(draft));
    expect(url.hostname).toBe("wa.me");
    expect(url.pathname).toBe("/212713371030");
    expect(url.searchParams.get("text")).toContain("Simo");
    expect(url.searchParams.get("text")).toContain("simo@example.com");
    expect(url.searchParams.get("text")).toContain("Web Development");
  });

  it("builds a prefilled email link", () => {
    const url = buildEmailUrl(draft);
    expect(url).toContain("mailto:waliliens.ai@gmail.com");
    expect(decodeURIComponent(url)).toContain("Nouvelle mission — Web Development");
    expect(decodeURIComponent(url)).toContain("Je souhaite lancer un nouveau site.");
  });

  it("builds a general WhatsApp contact link", () => {
    expect(buildGeneralWhatsAppUrl()).toContain("https://wa.me/212713371030");
  });
});
