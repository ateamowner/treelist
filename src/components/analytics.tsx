"use client";

import Script from "next/script";
import { useEffect } from "react";

// GA4 for treelist.ai. Property 570893519 (Ateam account), web stream treelist.ai.
const GA_MEASUREMENT_ID = "G-CSLT0YBXLH";
const QUOTE_FORM_ID = "quote";

type GtagWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

function send(name: string, params: Record<string, unknown>) {
  try {
    const w = window as GtagWindow;
    if (typeof w.gtag !== "function") return;
    w.gtag("event", name, { ...params, transport_type: "beacon" });
  } catch {
    // Analytics must never break the form.
  }
}

function fieldValue(form: HTMLFormElement, name: string) {
  const field = form.elements.namedItem(name);
  return field instanceof HTMLInputElement || field instanceof HTMLSelectElement
    ? field.value.trim()
    : "";
}

export function Analytics() {
  useEffect(() => {
    // The quote form is a native POST to Web3Forms, which redirects to /request-sent/.
    // The submit event only fires once the browser's required-field checks pass.
    function onSubmit(event: Event) {
      const form = event.target;
      if (!(form instanceof HTMLFormElement) || form.id !== QUOTE_FORM_ID) return;
      send("lead_form_submit", {
        form_name: QUOTE_FORM_ID,
        city: fieldValue(form, "city") || "none",
        service: fieldValue(form, "service") || "none",
        page_path: window.location.pathname,
      });
    }
    document.addEventListener("submit", onSubmit, true);
    return () => document.removeEventListener("submit", onSubmit, true);
  }, []);

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=window.gtag||gtag;gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}',{anonymize_ip:true});`}
      </Script>
    </>
  );
}
