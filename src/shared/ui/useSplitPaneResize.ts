import { type CSSProperties, type KeyboardEvent, type PointerEvent, useCallback, useEffect, useRef, useState } from "react";

interface SplitPaneResizeOptions {
  storageKey: string;
  cssVariableName: string;
  defaultRatio?: number;
  minEditorWidth?: number;
  minPreviewWidth?: number;
  dividerWidth?: number;
  minRatio?: number;
  maxRatio?: number;
  editorSelector?: string;
}

function loadRatio(storageKey: string, defaultRatio: number): number {
  try {
    const storedRatio = Number(window.localStorage.getItem(storageKey));
    return Number.isFinite(storedRatio) && storedRatio > 0 && storedRatio < 1 ? storedRatio : defaultRatio;
  } catch {
    return defaultRatio;
  }
}

function saveRatio(storageKey: string, ratio: number): void {
  try {
    window.localStorage.setItem(storageKey, String(ratio));
  } catch {
    // 저장소 접근이 제한되어도 현재 세션의 리사이즈 기능은 유지합니다.
  }
}

export function useSplitPaneResize<T extends HTMLElement>({
  storageKey,
  cssVariableName,
  defaultRatio = 0.48,
  minEditorWidth = 280,
  minPreviewWidth = 320,
  dividerWidth = 14,
  minRatio = 0.28,
  maxRatio = 0.72,
  editorSelector = ".workspace-editor",
}: SplitPaneResizeOptions) {
  const containerRef = useRef<T>(null);
  const resizingRef = useRef(false);
  const [editorRatio, setEditorRatio] = useState(() => loadRatio(storageKey, defaultRatio));
  const [editorWidth, setEditorWidth] = useState<number | null>(null);
  const [isResizing, setIsResizing] = useState(false);

  const updateEditorRatio = useCallback((clientX: number) => {
    const container = containerRef.current;
    const editor = container?.querySelector<HTMLElement>(editorSelector);
    if (!container || !editor) return;

    const containerRect = container.getBoundingClientRect();
    const editorLeft = editor.getBoundingClientRect().left;
    const availableWidth = containerRect.right - editorLeft - dividerWidth;
    if (availableWidth <= minEditorWidth + minPreviewWidth) return;

    const nextWidth = Math.min(
      Math.max(clientX - editorLeft, minEditorWidth),
      availableWidth - minPreviewWidth,
    );
    setEditorWidth(nextWidth);
    setEditorRatio(nextWidth / availableWidth);
  }, [dividerWidth, editorSelector, minEditorWidth, minPreviewWidth]);

  const applyEditorRatio = useCallback((ratio: number) => {
    const container = containerRef.current;
    const editor = container?.querySelector<HTMLElement>(editorSelector);
    if (!container || !editor) return;

    const containerRect = container.getBoundingClientRect();
    const editorLeft = editor.getBoundingClientRect().left;
    const availableWidth = containerRect.right - editorLeft - dividerWidth;
    if (availableWidth <= minEditorWidth + minPreviewWidth) return;

    const nextWidth = Math.min(
      Math.max(availableWidth * ratio, minEditorWidth),
      availableWidth - minPreviewWidth,
    );
    setEditorWidth(nextWidth);
    setEditorRatio(nextWidth / availableWidth);
  }, [dividerWidth, editorSelector, minEditorWidth, minPreviewWidth]);

  useEffect(() => {
    saveRatio(storageKey, editorRatio);
  }, [editorRatio, storageKey]);

  const stopDividerResize = useCallback(() => {
    resizingRef.current = false;
    setIsResizing(false);
    window.removeEventListener("pointerup", stopDividerResize);
    window.removeEventListener("pointercancel", stopDividerResize);
    window.removeEventListener("blur", stopDividerResize);
  }, []);

  const handleDividerPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    resizingRef.current = true;
    setIsResizing(true);
    window.addEventListener("pointerup", stopDividerResize, { once: true });
    window.addEventListener("pointercancel", stopDividerResize, { once: true });
    window.addEventListener("blur", stopDividerResize, { once: true });
    updateEditorRatio(event.clientX);
  };

  const handleDividerPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!resizingRef.current) return;
    updateEditorRatio(event.clientX);
  };

  const finishDividerResize = (event: PointerEvent<HTMLDivElement>) => {
    stopDividerResize();
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleDividerKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const direction = event.key === "ArrowLeft" ? -1 : 1;
    applyEditorRatio(Math.min(maxRatio, Math.max(minRatio, editorRatio + direction * 0.02)));
  };

  const resetDivider = () => {
    applyEditorRatio(defaultRatio);
  };

  const style = {
    [cssVariableName]: editorWidth === null ? `${editorRatio}fr` : `${editorWidth}px`,
  } as CSSProperties;

  return {
    containerRef,
    editorRatio,
    isResizing,
    style,
    dividerProps: {
      onDividerPointerDown: handleDividerPointerDown,
      onDividerPointerMove: handleDividerPointerMove,
      onDividerPointerUp: finishDividerResize,
      onDividerPointerCancel: finishDividerResize,
      onDividerLostPointerCapture: stopDividerResize,
      onDividerKeyDown: handleDividerKeyDown,
      onDividerReset: resetDivider,
    },
  };
}
