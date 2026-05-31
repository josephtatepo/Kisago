import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Globe, Check } from "lucide-react";

const LANGS = [
  { code: "en", label: "English" },
  { code: "fr", label: "Français" },
] as const;

interface Props {
  variant?: "light" | "dark";
}

export function LanguageSwitcher({ variant = "light" }: Props) {
  const { i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const current = i18n.resolvedLanguage?.startsWith("fr") ? "fr" : "en";

  const change = (code: string) => {
    i18n.changeLanguage(code);
    setOpen(false);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-1.5 h-9 px-2.5 rounded-lg text-sm font-medium transition-colors ${
          variant === "dark"
            ? "text-background/70 hover:text-background hover:bg-background/10"
            : "text-muted-foreground hover:text-foreground hover:bg-muted"
        }`}
        aria-haspopup="menu"
        aria-expanded={open}
        data-testid="button-language-switcher"
      >
        <Globe className="w-4 h-4" />
        <span className="uppercase">{current}</span>
      </button>
      {open && (
        <div
          className="absolute right-0 mt-2 w-40 bg-popover text-popover-foreground border border-border rounded-xl shadow-lg overflow-hidden z-50"
          role="menu"
        >
          {LANGS.map((lang) => (
            <button
              key={lang.code}
              role="menuitem"
              onClick={() => change(lang.code)}
              className="w-full flex items-center justify-between px-4 py-2.5 text-sm hover:bg-muted text-left"
              data-testid={`option-language-${lang.code}`}
            >
              {lang.label}
              {current === lang.code && <Check className="w-4 h-4 text-primary" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
