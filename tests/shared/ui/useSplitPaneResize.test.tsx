import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSplitPaneResize } from "../../../src/shared/ui/useSplitPaneResize";

const STORAGE_KEY = "test-split-pane-ratio";

const storageValues = new Map<string, string>();
Object.defineProperty(window, "localStorage", {
  configurable: true,
  value: {
    clear: () => storageValues.clear(),
    getItem: (key: string) => storageValues.get(key) ?? null,
    removeItem: (key: string) => storageValues.delete(key),
    setItem: (key: string, value: string) => storageValues.set(key, String(value)),
  },
});

function SplitPaneHarness({
  defaultRatio = 0.5,
  minEditorWidth = 240,
  minPreviewWidth = 280,
}: {
  defaultRatio?: number;
  minEditorWidth?: number;
  minPreviewWidth?: number;
}) {
  const splitPane = useSplitPaneResize<HTMLDivElement>({
    storageKey: STORAGE_KEY,
    cssVariableName: "--split-editor-size",
    defaultRatio,
    minEditorWidth,
    minPreviewWidth,
  });

  return (
    <div
      ref={splitPane.containerRef}
      data-testid="container"
      data-resizing={String(splitPane.isResizing)}
      style={splitPane.style}
    >
      <div className="workspace-editor" data-testid="editor" />
      <div
        role="separator"
        tabIndex={0}
        aria-valuenow={Math.round(splitPane.editorRatio * 100)}
        onPointerDown={splitPane.dividerProps.onDividerPointerDown}
        onPointerMove={splitPane.dividerProps.onDividerPointerMove}
        onPointerUp={splitPane.dividerProps.onDividerPointerUp}
        onPointerCancel={splitPane.dividerProps.onDividerPointerCancel}
        onLostPointerCapture={splitPane.dividerProps.onDividerLostPointerCapture}
        onKeyDown={splitPane.dividerProps.onDividerKeyDown}
        onDoubleClick={splitPane.dividerProps.onDividerReset}
      />
    </div>
  );
}

function mockLayoutRects(containerWidth = 1014, editorLeft = 0) {
  const container = screen.getByTestId("container");
  const editor = screen.getByTestId("editor");
  const divider = screen.getByRole("separator");

  vi.spyOn(container, "getBoundingClientRect").mockReturnValue({
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    right: containerWidth,
    bottom: 600,
    width: containerWidth,
    height: 600,
    toJSON: () => ({}),
  });
  vi.spyOn(editor, "getBoundingClientRect").mockReturnValue({
    x: editorLeft,
    y: 0,
    top: 0,
    left: editorLeft,
    right: editorLeft + 500,
    bottom: 600,
    width: 500,
    height: 600,
    toJSON: () => ({}),
  });

  Object.defineProperty(divider, "setPointerCapture", { configurable: true, value: vi.fn() });
  Object.defineProperty(divider, "releasePointerCapture", { configurable: true, value: vi.fn() });
  Object.defineProperty(divider, "hasPointerCapture", { configurable: true, value: vi.fn(() => true) });

  return { container, divider };
}

describe("useSplitPaneResize", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("localStorage에 저장된 비율을 복원하고 잘못된 값은 기본값으로 대체한다", () => {
    window.localStorage.setItem(STORAGE_KEY, "0.62");
    const first = render(<SplitPaneHarness defaultRatio={0.48} />);
    expect(screen.getByTestId("container").style.getPropertyValue("--split-editor-size")).toBe("0.62fr");
    first.unmount();

    window.localStorage.setItem(STORAGE_KEY, "invalid");
    render(<SplitPaneHarness defaultRatio={0.48} />);
    expect(screen.getByTestId("container").style.getPropertyValue("--split-editor-size")).toBe("0.48fr");
  });

  it("방향키로 비율을 조정하고 더블클릭으로 기본값에 복원한다", () => {
    render(<SplitPaneHarness defaultRatio={0.5} />);
    const { container, divider } = mockLayoutRects(1014, 0);

    fireEvent.keyDown(divider, { key: "ArrowRight" });
    expect(container.style.getPropertyValue("--split-editor-size")).toBe("520px");
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe("0.52");

    fireEvent.keyDown(divider, { key: "ArrowLeft" });
    expect(container.style.getPropertyValue("--split-editor-size")).toBe("500px");
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe("0.5");

    fireEvent.keyDown(divider, { key: "ArrowRight" });
    fireEvent.doubleClick(divider);
    expect(container.style.getPropertyValue("--split-editor-size")).toBe("500px");
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe("0.5");
  });

  it("포인터 드래그 시 최소 너비 안쪽으로 제한하고 pointerup으로 리사이즈를 종료한다", () => {
    render(<SplitPaneHarness defaultRatio={0.5} minEditorWidth={240} minPreviewWidth={280} />);
    const { container, divider } = mockLayoutRects(1014, 0);

    firePointerEvent(divider, "pointerdown", 400);
    expect(container.getAttribute("data-resizing")).toBe("true");
    expect(container.style.getPropertyValue("--split-editor-size")).toBe("400px");

    firePointerEvent(divider, "pointermove", 100);
    expect(container.style.getPropertyValue("--split-editor-size")).toBe("240px");

    firePointerEvent(divider, "pointermove", 900);
    expect(container.style.getPropertyValue("--split-editor-size")).toBe("720px");

    firePointerEvent(divider, "pointerup", 720);
    expect(container.getAttribute("data-resizing")).toBe("false");
  });
});

function firePointerEvent(target: Element, type: string, clientX: number) {
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, "pointerId", { value: 1 });
  Object.defineProperty(event, "clientX", { value: clientX });
  fireEvent(target, event);
}
