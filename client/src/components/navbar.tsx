import { Link, useLocation } from "wouter";
import { Menu, X, LogOut, LayoutGrid, User as UserIcon } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { Logo } from "@/components/logo";
import { LanguageSwitcher } from "@/components/language-switcher";

export function Navbar() {
  const [location, setLocation] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { user, logout } = useAuth();
  const { t } = useTranslation();

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const links = [
    { href: "/", label: t("nav.home"), testId: "home" },
    { href: "/features", label: t("nav.features"), testId: "features" },
    { href: "/properties", label: t("nav.investments"), testId: "curated-investments" },
  ];

  const initials = user?.name
    ? user.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()
    : "";

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    setLocation("/");
  };

  return (
    <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border" data-testid="navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center" data-testid="link-home">
            <Logo className="h-8 w-auto" />
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location === link.href
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
                data-testid={`link-${link.testId}`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            <LanguageSwitcher />
            <Link href="/properties/new">
              <Button variant="outline" size="sm" data-testid="button-list-property">
                {t("nav.listProperty")}
              </Button>
            </Link>
            {user ? (
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen((v) => !v)}
                  className="flex items-center gap-2 h-9 pl-1 pr-3 rounded-full border border-border hover:bg-muted transition-colors"
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  data-testid="button-user-menu"
                >
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt="" className="w-7 h-7 rounded-full object-cover" />
                  ) : (
                    <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground text-xs font-semibold flex items-center justify-center">
                      {initials || <UserIcon className="w-4 h-4" />}
                    </span>
                  )}
                  <span className="text-sm font-medium max-w-[120px] truncate" data-testid="text-user-name">{user.name}</span>
                </button>
                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-popover border border-border rounded-xl shadow-lg overflow-hidden" role="menu">
                    <div className="px-4 py-3 border-b border-border">
                      <p className="text-sm font-medium truncate">{user.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    </div>
                    <Link href="/my-properties" onClick={() => setMenuOpen(false)}>
                      <button className="w-full flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-muted text-left" data-testid="menu-my-properties">
                        <LayoutGrid className="w-4 h-4" /> {t("nav.myListings")}
                      </button>
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-muted text-left text-destructive"
                      data-testid="button-logout"
                    >
                      <LogOut className="w-4 h-4" /> {t("nav.signOut")}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm" data-testid="button-login">{t("nav.signIn")}</Button>
                </Link>
                <Link href="/signup">
                  <Button size="sm" data-testid="button-create-account">{t("nav.createAccount")}</Button>
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-1 md:hidden">
            <LanguageSwitcher />
            <button
              className="p-2 rounded-lg hover:bg-muted transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? t("nav.closeMenu") : t("nav.openMenu")}
              aria-expanded={mobileOpen}
              data-testid="button-mobile-menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-background p-4 space-y-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`block px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                location === link.href
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
              onClick={() => setMobileOpen(false)}
              data-testid={`link-mobile-${link.testId}`}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 space-y-2 border-t border-border">
            <Link href="/properties/new" onClick={() => setMobileOpen(false)}>
              <Button variant="outline" size="sm" className="w-full" data-testid="button-list-property-mobile">{t("nav.listProperty")}</Button>
            </Link>
            {user ? (
              <>
                <Link href="/my-properties" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" size="sm" className="w-full" data-testid="button-my-properties-mobile">{t("nav.myListings")}</Button>
                </Link>
                <Button size="sm" className="w-full" onClick={handleLogout} data-testid="button-logout-mobile">
                  {t("nav.signOut")}
                </Button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" size="sm" className="w-full" data-testid="button-login-mobile">{t("nav.signIn")}</Button>
                </Link>
                <Link href="/signup" onClick={() => setMobileOpen(false)}>
                  <Button size="sm" className="w-full" data-testid="button-create-account-mobile">{t("nav.createAccount")}</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
