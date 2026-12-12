import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export function WorkspacePageTitle({ title }: { title: string }) {
  const titleRef = useRef<HTMLSpanElement>(null);
  const [position, setPosition] = useState<{ left: number; top: number } | null>(null);

  useEffect(() => {
    const titleElement = titleRef.current;
    const row = titleElement?.closest<HTMLElement>(".workspace-page-item");
    if (!titleElement || !row) return;

    const show = (event: PointerEvent) => {
      if (event.pointerType === "touch" || titleElement.scrollWidth <= titleElement.clientWidth) return;
      const { left, bottom } = titleElement.getBoundingClientRect();
      setPosition({ left: Math.max(8, Math.min(left, window.innerWidth - 320)), top: bottom + 6 });
    };
    const hide = () => setPosition(null);
    row.addEventListener("pointerenter", show);
    row.addEventListener("pointerleave", hide);
    return () => {
      row.removeEventListener("pointerenter", show);
      row.removeEventListener("pointerleave", hide);
    };
  }, []);

  useEffect(() => {
    if (!position) return;
    const close = () => setPosition(null);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [position]);

  return (
    <span ref={titleRef}>
      {title}
      {position && createPortal(
        <span className="workspace-page-title-tooltip" style={position} aria-hidden="true">
          {title}
        </span>,
        document.body,
      )}
    </span>
  );
}
