import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const {
  convertMarkdown,
  copyPreviewHtml,
  downloadHtml,
  downloadMarkdown,
  openPdfPrintDialog,
  loadGuestDraft,
  saveGuestDraft,
  useAuth,
  listWorkspacePages,
  getWorkspacePage,
  createWorkspacePage,
  updateWorkspacePage,
  measureAsync,
} = vi.hoisted(() => ({
  convertMarkdown: vi.fn(),
  copyPreviewHtml: vi.fn(),
  downloadHtml: vi.fn(),
  downloadMarkdown: vi.fn(),
  openPdfPrintDialog: vi.fn(),
  loadGuestDraft: vi.fn(),
  saveGuestDraft: vi.fn(),
  useAuth: vi.fn(),
  listWorkspacePages: vi.fn(),
  getWorkspacePage: vi.fn(),
  createWorkspacePage: vi.fn(),
  updateWorkspacePage: vi.fn(),
  measureAsync: vi.fn((_name: string, task: () => Promise<unknown>) => task()),
}));

vi.mock("../../../src/shared/markdown/converter-core", () => ({ convertMarkdown }));
vi.mock("../../../src/shared/performance/measureAsync", () => ({ measureAsync }));
vi.mock("../../../src/shared/export/clipboard", () => ({
  copyMermaidPng: vi.fn(),
  copyPreviewHtml,
}));
vi.mock("../../../src/shared/export/html-export", () => ({ downloadHtml }));
vi.mock("../../../src/shared/export/markdown-export", () => ({ downloadMarkdown }));
vi.mock("../../../src/shared/export/pdf-export", () => ({ openPdfPrintDialog }));
vi.mock("../../../src/pages/workspace/guest-draft-store", () => ({ loadGuestDraft, saveGuestDraft }));
vi.mock("../../../src/features/auth/AuthProvider", () => ({ useAuth }));
vi.mock("../../../src/features/workspace/api", () => ({
  listWorkspacePages,
  getWorkspacePage,
  createWorkspacePage,
  updateWorkspacePage,
}));

import { MarkdownPastePage } from "../../../src/pages/markdown-paste/MarkdownPastePage";
import { clearQuickConversionDraft } from "../../../src/pages/markdown-paste/quick-conversion-draft-store";

function renderPage() {
  return render(
    <MemoryRouter>
      <MarkdownPastePage />
    </MemoryRouter>,
  );
}

async function waitForPreviewReady(expectedText = "변환된 본문") {
  await waitFor(() => {
    expect(screen.getByTitle<HTMLIFrameElement>("변환 결과").srcdoc).toContain(expectedText);
  });
}

const conversionResult = {
  bodyHtml: "<p>변환된 본문</p>",
  fullHtml:
    '<!doctype html><html><head><style>.document-layout { max-width: 800px; }</style></head><body><p>변환된 본문</p></body></html>',
};

describe("MarkdownPastePage", () => {
  beforeEach(() => {
    clearQuickConversionDraft();
    convertMarkdown.mockResolvedValue(conversionResult);
    copyPreviewHtml.mockResolvedValue("html");
    openPdfPrintDialog.mockResolvedValue(undefined);
    loadGuestDraft.mockResolvedValue(null);
    saveGuestDraft.mockResolvedValue(undefined);
    useAuth.mockReturnValue({ status: "guest", user: null });
    listWorkspacePages.mockResolvedValue([]);
    getWorkspacePage.mockResolvedValue({
      id: "10",
      title: "개발 노트",
      content: "기존 내용",
      parent_id: null,
      sort_order: 0,
    });
    createWorkspacePage.mockResolvedValue({
      id: "20",
      owner_id: "1",
      title: "sample-post",
      contents: "# sample-post",
      parent_id: null,
      sort_order: 0,
    });
    updateWorkspacePage.mockResolvedValue(undefined);
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("샘플 Markdown을 변환해 미리보기를 표시한다", async () => {
    renderPage();

    expect(screen.getByRole("tab", { name: "변환 설정" }).getAttribute("aria-selected")).toBe("true");
    expect(convertMarkdown).toHaveBeenCalledWith(expect.stringContaining("# "), "basic", "sample-post", {
      excludeFirstH1: false,
      generateH2Toc: false,
      addH2Dividers: false,
    }, expect.any(Function));
    expect(measureAsync).toHaveBeenCalledWith(
      "md2blog.quick-conversion.markdown-conversion",
      expect.any(Function),
    );
    await waitForPreviewReady();
    expect(screen.getByText("sample-post.md")).not.toBeNull();
  });

  it("변환 모드를 변경하면 Markdown을 다시 변환한다", async () => {
    const user = userEvent.setup();
    renderPage();
    await waitForPreviewReady();

    await user.click(screen.getByRole("radio", { name: /네이버 블로그/ }));

    await waitFor(() => {
      expect(convertMarkdown).toHaveBeenLastCalledWith(
        expect.stringContaining("# "),
        "naver",
        "sample-post",
        { excludeFirstH1: false, generateH2Toc: false, addH2Dividers: false },
        expect.any(Function),
      );
    });
  });

  it("추가 옵션을 변경하면 즉시 다시 변환한다", async () => {
    const user = userEvent.setup();
    renderPage();
    await waitForPreviewReady();

    await user.click(screen.getByRole("checkbox", { name: "H2 목차 자동 생성" }));

    await waitFor(() => {
      expect(convertMarkdown).toHaveBeenLastCalledWith(expect.stringContaining("# "), "basic", "sample-post", {
        excludeFirstH1: false,
        generateH2Toc: true,
        addH2Dividers: false,
      }, expect.any(Function));
    });
  });

  it("내보내기 메뉴에서 HTML을 다운로드한다", async () => {
    const user = userEvent.setup();
    renderPage();
    await waitForPreviewReady();

    await user.click(screen.getByRole("button", { name: /내보내기/ }));
    await user.click(screen.getByRole("menuitem", { name: /HTML 다운로드/ }));

    expect(downloadHtml).toHaveBeenCalledWith(conversionResult.fullHtml, "sample-post");
  });

  it("내보내기 메뉴에서 원본 Markdown을 다운로드한다", async () => {
    const user = userEvent.setup();
    renderPage();
    await waitForPreviewReady();

    await user.click(screen.getByRole("button", { name: /내보내기/ }));
    await user.click(screen.getByRole("menuitem", { name: /Markdown 다운로드/ }));

    expect(downloadMarkdown).toHaveBeenCalledWith(expect.stringContaining("# "), "sample-post");
  });

  it("내보내기 메뉴에서 변환된 본문을 PDF로 다운로드한다", async () => {
    const user = userEvent.setup();
    renderPage();
    await waitForPreviewReady();

    await user.click(screen.getByRole("button", { name: /내보내기/ }));
    await user.click(screen.getByRole("menuitem", { name: /PDF로 저장/ }));

    await waitFor(() => {
      expect(openPdfPrintDialog).toHaveBeenCalledWith(conversionResult.bodyHtml, "sample-post");
      expect(screen.getByText("인쇄 창에서 PDF로 저장할 수 있습니다.")).not.toBeNull();
    });
  });

  it("내보내기 메뉴는 바깥 클릭과 Escape로 닫힌다", async () => {
    const user = userEvent.setup();
    renderPage();
    await waitForPreviewReady();

    const trigger = screen.getByRole("button", { name: /내보내기/ });
    await user.click(trigger);
    expect(screen.getByRole("menu")).not.toBeNull();
    await user.pointer({ keys: "[MouseLeft]", target: screen.getByRole("tab", { name: "변환 설정" }) });
    expect(screen.queryByRole("menu")).toBeNull();

    await user.click(trigger);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("미리보기 복사 결과를 토스트로 안내한다", async () => {
    const user = userEvent.setup();
    renderPage();
    await waitForPreviewReady();

    await user.click(screen.getByRole("button", { name: "미리보기 내용 복사" }));

    expect(copyPreviewHtml).toHaveBeenCalledWith("<p>변환된 본문</p>");
    expect(screen.getByText("미리보기 HTML을 클립보드에 복사했습니다.")).not.toBeNull();
  });

  it("Markdown 편집기와 미리보기를 나란히 표시하고 직접 수정하면 변환 결과와 파일 크기를 갱신한다", async () => {
    const user = userEvent.setup();
    convertMarkdown.mockImplementation(async (markdown: string) => ({
      bodyHtml: `<p>${markdown}</p>`,
      fullHtml: `<!doctype html><html><body><p>${markdown}</p></body></html>`,
    }));
    const { container } = renderPage();

    const editor = screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Markdown 내용" });
    expect(editor.value).toContain("Markdown Blog Post 예시");
    await waitForPreviewReady("Markdown Blog Post 예시");
    const preview = screen.getByTitle<HTMLIFrameElement>("변환 결과");
    expect(preview.getAttribute("sandbox")).toBe("allow-scripts");
    expect(screen.getByRole("separator", { name: "에디터와 미리보기 너비 조절" })).not.toBeNull();
    expect(screen.getByText("✓ 임시 저장됨")).not.toBeNull();

    const lineNumbers = container.querySelector<HTMLDivElement>(".workspace-line-numbers");
    expect(lineNumbers).not.toBeNull();
    editor.scrollTop = 120;
    fireEvent.scroll(editor);
    expect(lineNumbers?.scrollTop).toBe(120);

    const fileChip = screen.getByText("sample-post.md").closest(".file-chip");
    expect(fileChip?.textContent).not.toContain("0.0 KB");

    await user.clear(editor);
    await user.type(editor, "# 직접 작성");

    await waitFor(() => {
      expect(convertMarkdown).toHaveBeenLastCalledWith(
        "# 직접 작성",
        "basic",
        "sample-post",
        { excludeFirstH1: false, generateH2Toc: false, addH2Dividers: false },
        expect.any(Function),
      );
      expect(screen.getByTitle<HTMLIFrameElement>("변환 결과").srcdoc).toContain("# 직접 작성");
    });
    expect(fileChip?.textContent).toContain("sample-post.md");
    expect(fileChip?.textContent).toContain("0.0 KB");
  });

  it("직접 작성 중인 내용이 디바운스 전에 화면을 이동해도 복원된다", async () => {
    const firstRender = renderPage();
    await waitForPreviewReady();
    convertMarkdown.mockClear();

    const editor = screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Markdown 내용" });
    fireEvent.change(editor, { target: { value: "# 즉시 이동" } });
    expect(convertMarkdown).not.toHaveBeenCalled();

    firstRender.unmount();
    renderPage();

    expect(screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Markdown 내용" }).value).toBe("# 즉시 이동");
    expect(convertMarkdown).toHaveBeenLastCalledWith(
      "# 즉시 이동",
      "basic",
      "sample-post",
      { excludeFirstH1: false, generateH2Toc: false, addH2Dividers: false },
      expect.any(Function),
    );
  });

  it("모바일 탭에서 변환 설정, 편집, 미리보기를 전환한다", async () => {
    const user = userEvent.setup();
    const { container } = renderPage();
    const layout = container.querySelector(".layout");
    expect(layout?.classList.contains("mobile-section-settings")).toBe(true);

    await user.click(screen.getByRole("tab", { name: "편집" }));
    expect(screen.getByRole("tab", { name: "편집" }).getAttribute("aria-selected")).toBe("true");
    expect(layout?.classList.contains("mobile-section-editor")).toBe(true);

    await user.click(screen.getByRole("tab", { name: "미리보기" }));
    expect(screen.getByRole("tab", { name: "미리보기" }).getAttribute("aria-selected")).toBe("true");
    expect(layout?.classList.contains("mobile-section-preview")).toBe(true);

    await user.click(screen.getByRole("tab", { name: "변환 설정" }));
    expect(screen.getByRole("tab", { name: "변환 설정" }).getAttribute("aria-selected")).toBe("true");
    expect(layout?.classList.contains("mobile-section-settings")).toBe(true);
  });

  it("다른 화면을 다녀와도 업로드한 Markdown 작업을 복원한다", async () => {
    const user = userEvent.setup();
    const firstRender = renderPage();
    const file = new File(["# 유지되는 문서"], "kept.md", { type: "text/markdown" });
    Object.defineProperty(file, "text", { value: vi.fn().mockResolvedValue("# 유지되는 문서") });

    await user.upload(screen.getByLabelText("Markdown 파일 선택"), file);
    await screen.findByText("kept.md");
    await waitFor(() => {
      expect(screen.getByRole("tablist", { name: "빠른 변환 화면" }).querySelector('[aria-selected="true"]')?.textContent).toBe("미리보기");
    });
    firstRender.unmount();

    renderPage();

    expect(await screen.findByText("kept.md")).not.toBeNull();
    expect(screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Markdown 내용" }).value).toBe("# 유지되는 문서");
    expect(screen.getByRole("tab", { name: "편집" })).not.toBeNull();
    expect(convertMarkdown).toHaveBeenLastCalledWith(
      "# 유지되는 문서",
      "basic",
      "kept",
      { excludeFirstH1: false, generateH2Toc: false, addH2Dividers: false },
      expect.any(Function),
    );
  });

  it("파일을 연속으로 불러오면 두 번째 문서 변환 후 미리보기를 표시한다", async () => {
    const user = userEvent.setup();
    convertMarkdown.mockImplementation(async (markdown: string) => ({
      bodyHtml: `<p>${markdown}</p>`,
      fullHtml: `<!doctype html><html><body><p>${markdown}</p></body></html>`,
    }));
    renderPage();
    const firstFile = new File(["# 첫 번째"], "first.md", { type: "text/markdown" });
    const secondFile = new File(["# 두 번째"], "second.md", { type: "text/markdown" });
    Object.defineProperty(firstFile, "text", { value: vi.fn().mockResolvedValue("# 첫 번째") });
    Object.defineProperty(secondFile, "text", { value: vi.fn().mockResolvedValue("# 두 번째") });

    await user.upload(screen.getByLabelText("Markdown 파일 선택"), firstFile);
    await screen.findByText("first.md");
    await user.click(screen.getByRole("tab", { name: "변환 설정" }));
    await user.upload(screen.getByLabelText("Markdown 파일 선택"), secondFile);

    await waitFor(() => {
      expect(convertMarkdown).toHaveBeenLastCalledWith(
        "# 두 번째",
        "basic",
        "second",
        { excludeFirstH1: false, generateH2Toc: false, addH2Dividers: false },
        expect.any(Function),
      );
      expect(screen.getByRole("tablist", { name: "빠른 변환 화면" }).querySelector('[aria-selected="true"]')?.textContent).toBe("미리보기");
      expect(screen.getByTitle<HTMLIFrameElement>("변환 결과").srcdoc).toContain("# 두 번째");
    });
  });

  it("전체 초기화는 파일과 변환 옵션을 기본값으로 되돌린다", async () => {
    const user = userEvent.setup();
    renderPage();
    const file = new File(["# 초기화 대상"], "reset-target.md", { type: "text/markdown" });
    Object.defineProperty(file, "text", { value: vi.fn().mockResolvedValue("# 초기화 대상") });

    await user.upload(screen.getByLabelText("Markdown 파일 선택"), file);
    await user.click(screen.getByRole("radio", { name: /네이버 블로그/ }));
    await user.click(screen.getByRole("checkbox", { name: "H2 목차 자동 생성" }));
    await user.click(screen.getByRole("button", { name: "전체 초기화" }));

    expect(screen.getByText("sample-post.md")).not.toBeNull();
    expect((screen.getByRole("radio", { name: /표준 변환/ }) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByRole("checkbox", { name: "H2 목차 자동 생성" }) as HTMLInputElement).checked).toBe(false);
    expect(screen.getByText("빠른 변환 작업을 초기화했습니다.")).not.toBeNull();
  });

  it("기록장에 저장 버튼은 즉시 저장하지 않고 교체가 기본인 선택 창을 연다", async () => {
    const user = userEvent.setup();
    loadGuestDraft.mockResolvedValue({ title: "기존 페이지", markdown: "기존 내용", updatedAt: 1 });
    renderPage();
    await waitForPreviewReady();

    await user.click(screen.getByRole("button", { name: "기록장에 저장" }));

    expect(saveGuestDraft).not.toHaveBeenCalled();
    expect((await screen.findByRole("dialog", { name: "기록장에 저장" })).classList.contains("has-workspace-picker")).toBe(false);
    expect((screen.getByRole("radio", { name: "임시 페이지를 현재 내용으로 교체" }) as HTMLInputElement).checked).toBe(true);
    expect(screen.getByText("기존 임시 페이지 내용이 현재 내용으로 교체됩니다.")).not.toBeNull();
  });

  it("비회원 임시 페이지를 불러오기 전에는 저장하지 못한다", async () => {
    let resolveDraft!: (draft: null) => void;
    loadGuestDraft.mockReturnValue(new Promise((resolve) => {
      resolveDraft = resolve;
    }));
    const user = userEvent.setup();
    renderPage();
    await waitForPreviewReady();

    await user.click(screen.getByRole("button", { name: "기록장에 저장" }));

    const dialog = screen.getByRole("dialog", { name: "기록장에 저장" });
    expect(within(dialog).getByRole("status").textContent).toBe("임시 페이지 정보를 불러오는 중…");
    expect((within(dialog).getByRole("button", { name: "임시 페이지에 저장" }) as HTMLButtonElement).disabled).toBe(true);

    resolveDraft(null);
    await within(dialog).findByRole("radio", { name: "임시 페이지를 현재 내용으로 교체" });
    expect((within(dialog).getByRole("button", { name: "임시 페이지에 저장" }) as HTMLButtonElement).disabled).toBe(false);
  });

  it("내용 추가를 선택하면 기존 본문 뒤에 현재 Markdown을 이어 저장한다", async () => {
    const user = userEvent.setup();
    loadGuestDraft.mockResolvedValue({ title: "기존 페이지", markdown: "기존 내용\n", updatedAt: 1 });
    renderPage();
    await waitForPreviewReady();

    await user.click(screen.getByRole("button", { name: "기록장에 저장" }));
    await user.click(await screen.findByRole("radio", { name: "임시 페이지에 내용 추가" }));
    await user.click(screen.getByRole("button", { name: "임시 페이지에 저장" }));

    await waitFor(() => {
      expect(saveGuestDraft).toHaveBeenCalledWith({
        title: "임시 페이지",
        markdown: expect.stringMatching(/^기존 내용\n\n# /),
        updatedAt: expect.any(Number),
      });
    });
  });

  it("교체 저장에서도 비회원 페이지 이름은 임시 페이지로 유지한다", async () => {
    const user = userEvent.setup();
    loadGuestDraft.mockResolvedValue({ title: "잘못 저장된 파일명", markdown: "기존 내용", updatedAt: 1 });
    renderPage();
    await waitForPreviewReady();

    await user.click(screen.getByRole("button", { name: "기록장에 저장" }));
    await user.click(await screen.findByRole("button", { name: "임시 페이지에 저장" }));

    await waitFor(() => {
      expect(saveGuestDraft).toHaveBeenCalledWith({
        title: "임시 페이지",
        markdown: expect.stringMatching(/^# /),
        updatedAt: expect.any(Number),
      });
    });
  });

  it("로그인 사용자는 임시 페이지 대신 서버 기록장 저장 대상을 선택한다", async () => {
    useAuth.mockReturnValue({ status: "authenticated", user: { id: "1", email_verified: true } });
    listWorkspacePages.mockResolvedValue([
      { id: "10", owner_id: "1", title: "개발 노트", parent_id: null, sort_order: 0 },
    ]);
    const user = userEvent.setup();
    renderPage();
    await waitForPreviewReady();

    await user.click(screen.getByRole("button", { name: "기록장에 저장" }));

    const dialog = await screen.findByRole("dialog", { name: "기록장에 저장" });
    expect(dialog.classList.contains("has-workspace-picker")).toBe(true);
    expect(within(dialog).getByRole("button", { name: "닫기" })).not.toBeNull();
    expect(within(dialog).queryByText("임시 페이지를 현재 내용으로 교체")).toBeNull();
    expect(within(dialog).getByRole("listbox", { name: "저장 대상" })).not.toBeNull();
    expect(within(dialog).getByRole("option", { name: /새 Markdown 페이지 만들기/ })).not.toBeNull();
    expect(within(dialog).getByRole("option", { name: /개발 노트/ })).not.toBeNull();

    await user.click(within(dialog).getByRole("button", { name: "저장" }));

    await waitFor(() => {
      expect(createWorkspacePage).toHaveBeenCalledWith({
        title: "sample-post",
        content: expect.stringContaining("# "),
        parent_id: null,
      });
    });
    expect(saveGuestDraft).not.toHaveBeenCalled();
  });

  it("로그인 사용자의 저장 창을 즉시 열고 페이지 목록을 내부에서 불러온다", async () => {
    useAuth.mockReturnValue({ status: "authenticated", user: { id: "1", email_verified: true } });
    let resolvePages!: (pages: WorkspacePageListItem[]) => void;
    listWorkspacePages.mockReturnValue(new Promise((resolve) => {
      resolvePages = resolve;
    }));
    const user = userEvent.setup();
    renderPage();
    await waitForPreviewReady();

    await user.click(screen.getByRole("button", { name: "기록장에 저장" }));

    const dialog = screen.getByRole("dialog", { name: "기록장에 저장" });
    expect(within(dialog).getByRole("status").textContent).toBe("페이지 목록을 불러오는 중…");
    expect((within(dialog).getByRole("button", { name: "저장" }) as HTMLButtonElement).disabled).toBe(true);

    resolvePages([{ id: "10", owner_id: "1", title: "개발 노트", parent_id: null, sort_order: 0 }]);
    expect(await within(dialog).findByRole("option", { name: /개발 노트/ })).not.toBeNull();
    expect((within(dialog).getByRole("button", { name: "저장" }) as HTMLButtonElement).disabled).toBe(false);

    await user.click(within(dialog).getByRole("button", { name: "취소" }));
    await user.click(screen.getByRole("button", { name: "기록장에 저장" }));
    expect(within(screen.getByRole("dialog", { name: "기록장에 저장" })).getByRole("option", { name: /개발 노트/ })).not.toBeNull();
    expect(listWorkspacePages).toHaveBeenCalledTimes(1);
  });

  it("페이지 목록 조회 실패를 저장 창 안에서 재시도한다", async () => {
    useAuth.mockReturnValue({ status: "authenticated", user: { id: "1", email_verified: true } });
    listWorkspacePages
      .mockRejectedValueOnce(new Error("failed"))
      .mockResolvedValueOnce([{ id: "10", owner_id: "1", title: "개발 노트", parent_id: null, sort_order: 0 }]);
    const user = userEvent.setup();
    renderPage();
    await waitForPreviewReady();

    await user.click(screen.getByRole("button", { name: "기록장에 저장" }));
    const dialog = screen.getByRole("dialog", { name: "기록장에 저장" });
    await user.click(await within(dialog).findByRole("button", { name: "다시 시도" }));

    expect(await within(dialog).findByRole("option", { name: /개발 노트/ })).not.toBeNull();
    expect(listWorkspacePages).toHaveBeenCalledTimes(2);
  });

  it("기록장 저장 대상을 계층과 전체 경로로 표시하고 검색한다", async () => {
    useAuth.mockReturnValue({ status: "authenticated", user: { id: "1", email_verified: true } });
    listWorkspacePages.mockResolvedValue([
      { id: "10", owner_id: "1", title: "프로젝트", parent_id: null, sort_order: 0, type: "MARKDOWN" },
      { id: "20", owner_id: "1", title: "API 설계", parent_id: "10", sort_order: 0, type: "MARKDOWN" },
      { id: "30", owner_id: "1", title: "참고 사이트", parent_id: null, sort_order: 1, type: "HTML" },
      { id: "40", owner_id: "1", title: "회의 메모", parent_id: null, sort_order: 2, type: "MEMO" },
    ]);
    const user = userEvent.setup();
    renderPage();
    await waitForPreviewReady();

    await user.click(screen.getByRole("button", { name: "기록장에 저장" }));
    const dialog = await screen.findByRole("dialog", { name: "기록장에 저장" });

    const childOption = within(dialog).getByRole("option", { name: /API 설계/ });
    expect(childOption.getAttribute("style")).toContain("--save-target-indent: 18px");
    expect(childOption.querySelector("small")?.textContent).toBe("프로젝트 › API 설계");
    expect(within(dialog).getByRole("option", { name: /참고 사이트/ }).hasAttribute("disabled")).toBe(true);
    const memoOption = within(dialog).getByRole("option", { name: /회의 메모/ });
    expect(memoOption.hasAttribute("disabled")).toBe(true);
    expect(memoOption.querySelector(".workspace-save-picker-type.is-memo svg")).not.toBeNull();
    expect(memoOption.querySelector("text")).toBeNull();

    await user.type(within(dialog).getByRole("searchbox", { name: "저장 대상 페이지 검색" }), "API");
    expect(within(dialog).getByRole("option", { name: /API 설계/ })).not.toBeNull();
    expect(within(dialog).getAllByRole("option").some((option) => (
      option.querySelector("strong")?.textContent === "프로젝트"
    ))).toBe(false);

    await user.click(within(dialog).getByRole("option", { name: /API 설계/ }));
    expect((within(dialog).getByRole("searchbox", { name: "저장 대상 페이지 검색" }) as HTMLInputElement).value).toBe("API");
    expect(within(dialog).getAllByRole("option").some((option) => (
      option.querySelector("strong")?.textContent === "프로젝트"
    ))).toBe(false);
  });
});
