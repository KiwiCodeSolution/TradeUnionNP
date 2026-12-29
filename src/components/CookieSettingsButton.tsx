"use client";

import { OPEN_COOKIE_SETTINGS_EVENT } from "@/constants/consent";

const CookieSettingsButton = ({ label, className }: { label: string; className?: string }) => (
  <button
    type="button"
    className={className}
    onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT))}
  >
    {label}
  </button>
);

export default CookieSettingsButton;
