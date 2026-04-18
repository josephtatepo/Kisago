import logoLight from "@assets/Light_mode_1776535277922.png";
import logoDark from "@assets/Dark_Mode_1776535277920.png";

interface LogoProps {
  variant?: "light" | "dark";
  className?: string;
}

/**
 * Residelly wordmark logo.
 * - variant="light"  -> dark text (use on light backgrounds, default)
 * - variant="dark"   -> white text (use on dark backgrounds, e.g. footer)
 */
export function Logo({ variant = "light", className = "h-8 w-auto" }: LogoProps) {
  const src = variant === "dark" ? logoDark : logoLight;
  return (
    <img
      src={src}
      alt="Residelly"
      className={className}
      draggable={false}
      data-testid="img-logo"
    />
  );
}
