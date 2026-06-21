import Link from "next/link";
import { cn } from "@/lib/cn";
import { Logo } from "@/components/ui/Icons";

/* CreatorLens wordmark. The "Lens" half is amber, the aperture mark leads. */
export function Brand({
  href = "/",
  size = "md",
  className,
}: {
  href?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const text = size === "lg" ? "text-xl" : size === "sm" ? "text-base" : "text-lg";
  const logo = size === "lg" ? 32 : size === "sm" ? 22 : 26;
  return (
    <Link
      href={href}
      className={cn("group inline-flex items-center gap-2.5 font-display font-semibold tracking-tight", text, className)}
    >
      <Logo size={logo} className="transition-transform duration-300 group-hover:rotate-[8deg]" />
      <span className="text-ink">
        Creator<span className="text-accent">Lens</span>
      </span>
    </Link>
  );
}
