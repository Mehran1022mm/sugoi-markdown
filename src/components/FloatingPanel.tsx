"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

type FloatingPanelProps = {
  open: boolean;
  anchor: HTMLElement | null;
  onClose: () => void;
  width: number;
  align?: "start" | "end";
  className?: string;
  label: string;
  children: ReactNode;
};

export default function FloatingPanel({
  open,
  anchor,
  onClose,
  width,
  align = "start",
  className = "",
  label,
  children,
}: FloatingPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!open || !anchor) {
      return;
    }

    const panel = panelRef.current;

    if (!panel) {
      return;
    }

    const place = () => {
      const rect = anchor.getBoundingClientRect();
      const panelWidth = panel.offsetWidth;
      const panelHeight = panel.offsetHeight;

      let left = align === "end" ? rect.right - panelWidth : rect.left;
      left = Math.min(Math.max(10, left), window.innerWidth - panelWidth - 10);

      let top = rect.bottom + 8;

      if (top + panelHeight > window.innerHeight - 10) {
        const above = rect.top - panelHeight - 8;
        top = above > 10 ? above : Math.max(10, window.innerHeight - panelHeight - 10);
      }

      panel.style.left = `${Math.round(left)}px`;
      panel.style.top = `${Math.round(top)}px`;
      panel.style.visibility = "visible";
    };

    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);

    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [open, anchor, align]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;

      if (panelRef.current?.contains(target) || anchor?.contains(target)) {
        return;
      }

      onClose();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, anchor, onClose]);

  if (!open || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      ref={panelRef}
      className={`floating-panel ${className}`}
      style={{ width }}
      role="dialog"
      aria-label={label}
    >
      {children}
    </div>,
    document.body,
  );
}