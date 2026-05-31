import kisagoLogo from "@assets/Kisago_Logo_1780228620678.png";

interface LogoProps {
  variant?: "light" | "dark";
  className?: string;
}

export function Logo({ variant = "light", className = "h-8 w-auto" }: LogoProps) {
  return (
    <img
      src={kisagoLogo}
      alt="Kisago"
      className={className}
      style={variant === "dark" ? { filter: "brightness(0) invert(1)" } : undefined}
      draggable={false}
      data-testid="img-logo"
    />
  );
}
