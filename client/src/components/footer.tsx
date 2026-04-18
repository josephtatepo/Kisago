import { Building2 } from "lucide-react";
import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-foreground text-background" data-testid="footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row items-start justify-between gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Building2 className="w-6 h-6 text-primary" />
              <span className="text-lg font-bold">Residelly</span>
            </div>
            <p className="text-sm opacity-60 max-w-xs">
              The home base for diaspora families managing estates back home.
            </p>
          </div>

          <div className="flex flex-wrap gap-8 text-sm">
            <div className="space-y-3">
              <h4 className="font-semibold opacity-80">Platform</h4>
              <div className="space-y-2 opacity-60">
                <Link href="/features" className="block hover:opacity-100 transition-opacity" data-testid="link-footer-features">Features</Link>
                <Link href="/properties" className="block hover:opacity-100 transition-opacity" data-testid="link-footer-properties">Curated Investments</Link>
                <a href="https://en.articles.residelly.com/" className="block hover:opacity-100 transition-opacity" target="_blank" rel="noopener" data-testid="link-footer-articles">Articles</a>
              </div>
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold opacity-80">Legal</h4>
              <div className="space-y-2 opacity-60">
                <a href="#" className="block hover:opacity-100 transition-opacity" data-testid="link-footer-terms">Terms of service</a>
                <a href="#" className="block hover:opacity-100 transition-opacity" data-testid="link-footer-privacy">Privacy policy</a>
              </div>
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold opacity-80">Contact</h4>
              <div className="space-y-2 opacity-60">
                <a href="mailto:joseph@residelly.com" className="block hover:opacity-100 transition-opacity" data-testid="link-footer-contact">joseph@residelly.com</a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-background/10 text-center text-xs opacity-40">
          &copy; {new Date().getFullYear()} residelly.com. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
