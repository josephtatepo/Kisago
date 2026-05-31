import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { Logo } from "@/components/logo";
import { LanguageSwitcher } from "@/components/language-switcher";

export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="bg-foreground text-background" data-testid="footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row items-start justify-between gap-8">
          <div className="space-y-4">
            <div className="flex items-center">
              <Logo variant="dark" className="h-7 w-auto" />
            </div>
            <p className="text-sm opacity-60 max-w-xs">{t("footer.tagline")}</p>
            <LanguageSwitcher variant="dark" />
          </div>

          <div className="flex flex-wrap gap-8 text-sm">
            <div className="space-y-3">
              <h4 className="font-semibold opacity-80">{t("footer.platform")}</h4>
              <div className="space-y-2 opacity-60">
                <Link href="/features" className="block hover:opacity-100 transition-opacity" data-testid="link-footer-features">{t("footer.features")}</Link>
                <Link href="/properties" className="block hover:opacity-100 transition-opacity" data-testid="link-footer-properties">{t("footer.investments")}</Link>
                <Link href="/features" className="block hover:opacity-100 transition-opacity" data-testid="link-footer-prefab">{t("footer.prefab")}</Link>
                <a href="https://en.articles.residelly.com/" className="block hover:opacity-100 transition-opacity" target="_blank" rel="noopener" data-testid="link-footer-articles">{t("footer.articles")}</a>
              </div>
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold opacity-80">{t("footer.corporate")}</h4>
              <div className="space-y-2 opacity-60">
                <Link href="/features" className="block hover:opacity-100 transition-opacity" data-testid="link-footer-about">{t("footer.about")}</Link>
                <a href="mailto:joseph@residelly.com" className="block hover:opacity-100 transition-opacity" data-testid="link-footer-contact">{t("footer.contact")}</a>
                <Link href="/features" className="block hover:opacity-100 transition-opacity" data-testid="link-footer-careers">{t("footer.careers")}</Link>
              </div>
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold opacity-80">{t("footer.legal")}</h4>
              <div className="space-y-2 opacity-60">
                <a href="#" className="block hover:opacity-100 transition-opacity" data-testid="link-footer-terms">{t("footer.terms")}</a>
                <a href="#" className="block hover:opacity-100 transition-opacity" data-testid="link-footer-privacy">{t("footer.privacy")}</a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-background/10 text-center text-xs opacity-40">
          &copy; {new Date().getFullYear()} Kisago.com. {t("footer.rights")}
        </div>
      </div>
    </footer>
  );
}
