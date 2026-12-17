import * as React from "react";
import { cn, initials } from "@/lib/utils";

export function Avatar({
  name,
  src,
  color = "#8075FF",
  size = 36,
  className,
  ring,
  status,
}: {
  name: string;
  src?: string | null;
  color?: string;
  size?: number;
  className?: string;
  ring?: boolean;
  status?: "online" | "offline" | null;
}) {
  return (
    <span
      className={cn(
        "relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full font-semibold text-white",
        ring && "ring-2 ring-white/15 ring-offset-2 ring-offset-transparent",
        className,
      )}
      style={{
        width: size,
        height: size,
        fontSize: Math.max(11, size * 0.36),
        background: src ? undefined : `linear-gradient(135deg, ${color}, ${color}b0)`,
        boxShadow: `0 6px 18px -8px ${color}90`,
      }}
      aria-label={name}
      title={name}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        <span className="translate-y-[0.5px] tracking-tight">{initials(name)}</span>
      )}
      {status && (
        <span
          className={cn(
            "absolute bottom-0 end-0 h-2.5 w-2.5 rounded-full border-2 border-[hsl(var(--surface))]",
            status === "online" ? "bg-[#65E6B4]" : "bg-[#6B6F88]",
          )}
        />
      )}
    </span>
  );
}

export function AvatarStack({
  people,
  max = 4,
  size = 28,
}: {
  people: Array<{ id: string; name: string; avatarColor: string }>;
  max?: number;
  size?: number;
}) {
  const visible = people.slice(0, max);
  const rest = people.length - visible.length;
  return (
    <div className="flex items-center">
      {visible.map((person, index) => (
        <span
          key={person.id}
          className="rounded-full ring-2 ring-[hsl(var(--surface))]"
          style={{ marginInlineStart: index === 0 ? 0 : -8, zIndex: 10 - index }}
        >
          <Avatar name={person.name} color={person.avatarColor} size={size} />
        </span>
      ))}
      {rest > 0 && (
        <span
          className="grid place-items-center rounded-full border border-white/12 bg-white/[0.08] text-[10px] font-semibold text-muted ring-2 ring-[hsl(var(--surface))]"
          style={{ width: size, height: size, marginInlineStart: -8 }}
        >
          +{rest}
        </span>
      )}
    </div>
  );
}
