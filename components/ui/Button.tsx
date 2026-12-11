import Link from "next/link";
import {
  forwardRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactNode
} from "react";

import { cn } from "@/lib/utils";

type SharedButtonProps = {
  children: ReactNode;
  className?: string;
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
};

type LinkButtonProps = SharedButtonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
    href: string;
  };

type NativeButtonProps = SharedButtonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: never;
  };

export type ButtonProps = LinkButtonProps | NativeButtonProps;

const variants = {
  primary:
    "border border-black bg-black text-white shadow-accent-xs hover:border-black hover:bg-white hover:text-black hover:shadow-accent-sm",
  secondary: "border border-black bg-transparent text-foreground hover:bg-black/[0.03]",
  ghost:
    "border border-transparent bg-transparent text-foreground-muted hover:bg-black/[0.04] hover:text-black"
} as const;

const sizes = {
  sm: "h-10 px-4 text-sm",
  md: "h-12 px-5 text-sm",
  lg: "h-14 px-7 text-base"
} as const;

const sharedClasses =
  "group relative inline-flex shrink-0 items-center justify-center gap-2 overflow-hidden rounded-full font-medium transition-all duration-300 ease-premium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-light/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-45";

function updateFillPosition(element: HTMLElement, event: PointerEvent) {
  const bounds = element.getBoundingClientRect();
  element.style.setProperty("--fill-x", `${event.clientX - bounds.left}px`);
  element.style.setProperty("--fill-y", `${event.clientY - bounds.top}px`);
}

export const Button = forwardRef<
  HTMLAnchorElement | HTMLButtonElement,
  ButtonProps
>(function Button(
  {
    children,
    className,
    variant = "primary",
    size = "md",
    ...props
  },
  ref
) {
  const classes = cn(
    sharedClasses,
    variants[variant],
    sizes[size],
    className
  );

  if ("href" in props && props.href) {
    const { href, ...linkProps } = props;

    return (
      <Link
        ref={ref as React.ForwardedRef<HTMLAnchorElement>}
        href={href}
        className={classes}
        onPointerMove={(event) =>
          updateFillPosition(event.currentTarget, event.nativeEvent)
        }
        {...linkProps}
      >
        {variant === "primary" ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-white clip-path-circle-fill"
          />
        ) : null}
        <span className="relative z-10 inline-flex items-center gap-2">
          {children}
        </span>
      </Link>
    );
  }

  return (
    <button
      ref={ref as React.ForwardedRef<HTMLButtonElement>}
      className={classes}
      onPointerMove={(event) =>
        updateFillPosition(event.currentTarget, event.nativeEvent)
      }
      {...(props as ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {variant === "primary" ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-white clip-path-circle-fill"
        />
      ) : null}
      <span className="relative z-10 inline-flex items-center gap-2">
        {children}
      </span>
    </button>
  );
});
