import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { fetchConfig } from "@/lib/api";
import { Logo } from "@/components/logo";

interface Props {
  mode: "login" | "signup";
}

export default function LoginPage({ mode }: Props) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { t } = useTranslation();
  const { user, login, register } = useAuth();
  const { data: config } = useQuery({ queryKey: ["config"], queryFn: fetchConfig });

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Honor ?next=/some/path for post-auth redirect (only same-origin paths).
  const nextDest = (() => {
    if (typeof window === "undefined") return "/my-properties";
    const raw = new URLSearchParams(window.location.search).get("next");
    if (raw && raw.startsWith("/") && !raw.startsWith("//")) return raw;
    return "/my-properties";
  })();

  useEffect(() => {
    if (user) setLocation(nextDest);
  }, [user, setLocation, nextDest]);

  const isSignup = mode === "signup";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (isSignup) {
        await register(email, name, password);
        toast({ title: t("auth.welcomeNew"), description: t("auth.accountReady") });
      } else {
        await login(email, password);
        toast({ title: t("auth.welcomeBack") });
      }
      setLocation(nextDest);
    } catch (err) {
      toast({
        title: isSignup ? t("auth.errCreate") : t("auth.errSignin"),
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md bg-card border border-border rounded-2xl p-8 shadow-sm" data-testid="card-auth">
          <div className="flex flex-col items-center text-center mb-6">
            <Logo className="h-9 w-auto mb-4" />
            <h1 className="text-2xl font-bold tracking-tight" data-testid="text-auth-title">
              {isSignup ? t("auth.signupTitle") : t("auth.signinTitle")}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {isSignup ? t("auth.signupSub") : t("auth.signinSub")}
            </p>
          </div>

          {config?.googleAuthEnabled && (
            <>
              <a
                href="/api/auth/google"
                className="flex items-center justify-center gap-2 w-full h-10 rounded-lg border border-border bg-background hover:bg-muted text-sm font-medium transition-colors"
                data-testid="button-google"
              >
                <GoogleIcon />
                {t("auth.google")}
              </a>
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
                <div className="relative flex justify-center"><span className="bg-card px-3 text-xs text-muted-foreground uppercase tracking-wider">{t("auth.or")}</span></div>
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup && (
              <div>
                <Label htmlFor="name">{t("auth.fullName")}</Label>
                <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} data-testid="input-name" autoComplete="name" />
              </div>
            )}
            <div>
              <Label htmlFor="email">{t("auth.email")}</Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                data-testid="input-email"
                autoComplete="email"
              />
            </div>
            <div>
              <Label htmlFor="password">{t("auth.password")}</Label>
              <Input
                id="password"
                type="password"
                required
                minLength={isSignup ? 8 : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                data-testid="input-password"
                autoComplete={isSignup ? "new-password" : "current-password"}
              />
              {isSignup && <p className="text-xs text-muted-foreground mt-1">{t("auth.passwordHint")}</p>}
            </div>
            <Button type="submit" className="w-full" disabled={submitting} data-testid="button-submit-auth">
              {submitting ? t("auth.pleaseWait") : isSignup ? t("auth.createAccount") : t("auth.signIn")}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            {isSignup ? (
              <>
                {t("auth.haveAccount")}{" "}
                <Link href="/login" className="text-primary font-medium hover:underline" data-testid="link-to-login">
                  {t("auth.signIn")}
                </Link>
              </>
            ) : (
              <>
                {t("auth.noAccount")}{" "}
                <Link href="/signup" className="text-primary font-medium hover:underline" data-testid="link-to-signup">
                  {t("auth.createAccount")}
                </Link>
              </>
            )}
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.4 29.3 35.5 24 35.5c-6.4 0-11.5-5.1-11.5-11.5S17.6 12.5 24 12.5c2.9 0 5.6 1.1 7.6 2.9l5.7-5.7C33.6 6.2 29 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z"/>
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 16 18.9 13 24 13c2.9 0 5.6 1.1 7.6 2.9l5.7-5.7C33.6 6.7 29 4.5 24 4.5 16.3 4.5 9.7 8.7 6.3 14.7z"/>
      <path fill="#4CAF50" d="M24 44c5 0 9.5-1.9 12.9-5.1l-6-5c-2 1.4-4.4 2.2-6.9 2.2-5.3 0-9.7-3.1-11.3-7.5l-6.5 5C9.6 39.7 16.2 44 24 44z"/>
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.2-4.3 5.4l6 5C40.6 35.6 44 30.3 44 24c0-1.2-.1-2.3-.4-3.5z"/>
    </svg>
  );
}
