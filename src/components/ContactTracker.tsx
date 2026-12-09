"use client";

import { useEffect } from "react";
import { contactMethod, trackContact } from "@/lib/track";

/**
 * One listener for every Telegram and phone link on the public site.
 * It only reports the click; the link opens as usual.
 */
export default function ContactTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (window.location.pathname.startsWith("/admin")) return; // staff calling customers
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!a) return;
      const method = contactMethod(a.getAttribute("href") || "");
      if (method) trackContact(method);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
