"use client";

import Image from "next/image";
import { cn } from "@/lib/utils/cn";

/**
 * Dual-icon system matching the original HTML.
 * Every icon has a default (outline) and fill version.
 * On hover / active of a parent with `.icon-trigger` (or via `active` prop)
 * the fill version is shown.
 */

export type IconName =
  | "arrow-right"
  | "cart"
  | "category"
  | "chevron"
  | "close"
  | "diamond"
  | "eye-close"
  | "eye-open"
  | "heart"
  | "home"
  | "login"
  | "logout"
  | "menu"
  | "orders"
  | "rolu"
  | "search"
  | "shield"
  | "tick01"
  | "truck"
  | "user";

type IconVariant = "default" | "muted" | "white" | "danger" | "success";

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
  /** Force filled version */
  active?: boolean;
  variant?: IconVariant;
  /** Some icons only have one file (no -fill) */
  single?: boolean;
}

const VARIANT_FILTERS: Record<IconVariant, string> = {
  default: "",
  muted:
    "invert(45%) sepia(0%) saturate(0%) brightness(90%) contrast(90%)",
  white: "brightness(0) invert(1)",
  danger:
    "invert(16%) sepia(97%) saturate(4500%) hue-rotate(345deg) brightness(90%) contrast(110%)",
  success:
    "invert(52%) sepia(47%) saturate(490%) hue-rotate(112deg) brightness(89%) contrast(87%)",
};

export function Icon({
  name,
  size = 20,
  className,
  active = false,
  variant = "default",
  single = false,
}: IconProps) {
  const filter = VARIANT_FILTERS[variant];
  const baseStyle = filter ? { filter } : undefined;

  if (single) {
    return (
      <span
        className={cn("relative inline-flex shrink-0 items-center justify-center", className)}
        style={{ width: size, height: size }}
      >
        <Image
          src={`/assets/${name}.svg`}
          alt=""
          width={size}
          height={size}
          className="block"
          style={baseStyle}
          unoptimized
        />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "icon-wrap relative inline-flex shrink-0 items-center justify-center",
        className
      )}
      style={{ width: size, height: size }}
      data-active={active ? "true" : undefined}
    >
      {/* Default (outline) */}
      <Image
        src={`/assets/${name}.svg`}
        alt=""
        width={size}
        height={size}
        className={cn(
          "icon-default absolute inset-0 block transition-opacity duration-[180ms]",
          active ? "opacity-0" : "opacity-100"
        )}
        style={baseStyle}
        unoptimized
      />
      {/* Fill */}
      <Image
        src={`/assets/${name}-fill.svg`}
        alt=""
        width={size}
        height={size}
        className={cn(
          "icon-fill absolute inset-0 block transition-opacity duration-[180ms]",
          active ? "opacity-100" : "opacity-0"
        )}
        style={
          variant === "muted"
            ? {
                filter:
                  "invert(16%) sepia(97%) saturate(4500%) hue-rotate(345deg) brightness(90%) contrast(110%)",
              }
            : baseStyle
        }
        unoptimized
      />
    </span>
  );
}
