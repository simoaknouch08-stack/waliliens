/**
 * WALILIENS — shared event bus to open the contact modal from any component
 * (Navbar, Footer, CTAs…) without prop drilling.
 */
export function emitOpenContact(service?: string) {
  window.dispatchEvent(new CustomEvent("waliliens:contact", { detail: { service } }));
}

export function onOpenContact(handler: (service?: string) => void) {
  const listener = (e: Event) => {
    const detail = (e as CustomEvent).detail as { service?: string } | undefined;
    handler(detail?.service);
  };
  window.addEventListener("waliliens:contact", listener);
  return () => window.removeEventListener("waliliens:contact", listener);
}
