"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import LillianLink from "./LillianLink";

export default function LillianFloatingButton() {
  const container = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const element = container.current;
      if (!element) return;
      const bounds = element.getBoundingClientRect();
      const mobile = window.matchMedia("(max-width: 767px)").matches;
      // Measure the actual floating footprint, including after text wrapping or zoom.
      const overlaps = (target: Element) => {
        const rect = target.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 &&
          rect.left < bounds.right + 16 && rect.right > bounds.left - 16 &&
          rect.top < bounds.bottom + 16 && rect.bottom > bounds.top - 16;
      };
      const footerVisible = Array.from(document.querySelectorAll("footer")).some(footer => {
        const rect = footer.getBoundingClientRect();
        return rect.top < window.innerHeight && rect.bottom > 0;
      });
      const formButtonOverlap = mobile && Array.from(document.querySelectorAll(
        'form button, form input[type="submit"], form input[type="button"], form a',
      )).some(overlaps);
      const inputFocused = mobile && document.activeElement?.matches("input, textarea, select");
      // Keep geometry measurable while hidden so collision checks remain accurate.
      element.classList.toggle("invisible", footerVisible || formButtonOverlap || Boolean(inputFocused));
    };
    const scheduleUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const observer = new MutationObserver(scheduleUpdate);
    observer.observe(document.body, { childList: true, subtree: true });
    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(document.body);
    window.addEventListener("scroll", scheduleUpdate, true);
    window.addEventListener("resize", scheduleUpdate);
    document.addEventListener("focusin", scheduleUpdate);
    document.addEventListener("focusout", scheduleUpdate);
    update();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("scroll", scheduleUpdate, true);
      window.removeEventListener("resize", scheduleUpdate);
      document.removeEventListener("focusin", scheduleUpdate);
      document.removeEventListener("focusout", scheduleUpdate);
    };
  }, [pathname]);

  return (
    <div ref={container} className="fixed bottom-6 right-6 z-40 max-w-full">
      <LillianLink />
    </div>
  );
}
