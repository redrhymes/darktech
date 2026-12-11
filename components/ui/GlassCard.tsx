"use client";

import {
  forwardRef,
  type CSSProperties,
  type HTMLAttributes,
  type MouseEvent
} from "react";

import { cn } from "@/lib/utils";

type SpotlightProperties = CSSProperties & {
  "--spotlight-x": string;
  "--spotlight-y": string;
};

type GlassCardProps = HTMLAttributes<HTMLDivElement> & {
  spotlight?: boolean;
};

export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  function GlassCard(
    {
      children,
      className,
      spotlight = true,
      onMouseMove,
      style,
      ...props
    },
    ref
  ) {
    const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
      if (spotlight) {
        const rect = event.currentTarget.getBoundingClientRect();

        event.currentTarget.style.setProperty(
          "--spotlight-x",
          `${event.clientX - rect.left}px`
        );
        event.currentTarget.style.setProperty(
          "--spotlight-y",
          `${event.clientY - rect.top}px`
        );
      }

      onMouseMove?.(event);
    };

    const mergedStyle: SpotlightProperties = {
      "--spotlight-x": "50%",
      "--spotlight-y": "50%",
      ...style
    };

    return (
      <div
        {...props}
        ref={ref}
        style={mergedStyle}
        onMouseMove={handleMouseMove}
        className={cn(
          "group relative overflow-hidden rounded-2xl border border-border bg-card shadow-inset backdrop-blur-xl transition-all duration-500 ease-premium",
          "hover:-translate-y-1 hover:border-accent/25 hover:shadow-accent-xs",
          className
        )}
      >
        {spotlight ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            style={{
              background:
                "radial-gradient(380px circle at var(--spotlight-x) var(--spotlight-y), rgba(179,179,179,0.18), transparent 52%)"
            }}
          />
        ) : null}

        <div className="relative z-10">{children}</div>
      </div>
    );
  }
);
