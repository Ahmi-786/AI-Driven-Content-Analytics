import Image from "next/image";
import { cn } from "@/lib/cn";

/* Channel avatar with a graceful monogram fallback. */
export function ChannelAvatar({
  url,
  title,
  size = 36,
  className,
}: {
  url: string | null;
  title: string | null;
  size?: number;
  className?: string;
}) {
  const monogram = (title ?? "?").trim().charAt(0).toUpperCase() || "?";
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-raised text-accent",
        className
      )}
      style={{ width: size, height: size }}
    >
      {url ? (
        <Image src={url} alt={title ?? "Channel"} width={size} height={size} className="h-full w-full object-cover" />
      ) : (
        <span className="num text-[13px] font-semibold">{monogram}</span>
      )}
    </span>
  );
}
