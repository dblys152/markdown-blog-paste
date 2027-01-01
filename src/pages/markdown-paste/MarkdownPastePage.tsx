import { type ChangeEvent, type DragEvent, useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthProvider";
import { copyMermaidPng } from "../../shared/export/clipboard";
import { convertMarkdown } from "../../shared/markdown/converter-core";
import type {
  ConversionMode,
  ConversionResult,
  ModeOption,
  UploadedMarkdownFile,
} from "../../shared/markdown/types";
import { measureAsync } from "../../shared/performance/measureAsync";
import { fileIcon } from "../../shared/ui/icons";
import { useSplitPaneResize } from "../../shared/ui/useSplitPaneResize";
import { WorkspaceDocumentView } from "../workspace/WorkspaceDocumentView";
import { SAMPLE_MARKDOWN } from "./sample";
import { buildPreviewHtml } from "./preview";
import { loadQuickConversionDraft, saveQuickConversionDraft } from "./quick-conversion-draft-store";
import { SaveToWorkspaceDialog } from "./SaveToWorkspaceDialog";
import { useSaveToWorkspaceDialog } from "./useSaveToWorkspaceDialog";

const MODE_OPTIONS: ModeOption[] = [
  { id: "basic", title: "표준 변환", description: "일반적인 문서에 적합한 기본 스타일로 변환" },
  {
    id: "blank-lines",
    title: "빈 줄 추가",
    description: "문단, 제목, 코드블록 뒤에 에디터용 빈 줄 추가",
  },
  {
    id: "naver",
    title: "네이버 블로그",
    description: "네이버 에디터에 최적화된 코드블록 스타일 적용",
  },
];

const MAX_MARKDOWN_FILE_SIZE = 10 * 1024 * 1024;
const EDIT_DEBOUNCE_MS = 200;
const EDITOR_RATIO_STORAGE_KEY = "md2blog-quick-conversion-editor-ratio";

function createSampleFile(): UploadedMarkdownFile {
  return {
    name: "sample-post.md",
    size: new Blob([SAMPLE_MARKDOWN]).size,
    text: SAMPLE_MARKDOWN,
    isSample: true,
  };
}

export function MarkdownPastePage() {
  const navigate = useNavigate();
  const { status: authStatus } = useAuth();
  const [initialDraft] = useState(loadQuickConversionDraft);
  const [markdownText, setMarkdownText] = useState(initialDraft?.markdownText ?? SAMPLE_MARKDOWN);
  const [debouncedMarkdown, setDebouncedMarkdown] = useState(initialDraft?.markdownText ?? SAMPLE_MARKDOWN);
  const [currentFile, setCurrentFile] = useState<UploadedMarkdownFile>(initialDraft?.currentFile ?? createSampleFile);
  const [mode, setMode] = useState<ConversionMode>(initialDraft?.mode ?? "basic");
  const [excludeFirstH1, setExcludeFirstH1] = useState(initialDraft?.excludeFirstH1 ?? false);
  const [generateH2Toc, setGenerateH2Toc] = useState(initialDraft?.generateH2Toc ?? false);
  const [addH2Dividers, setAddH2Dividers] = useState(initialDraft?.addH2Dividers ?? false);
  const [result, setResult] = useState<ConversionResult | null>(null);
  const [previewRevision, setPreviewRevision] = useState(0);
  const [isConverting, setIsConverting] = useState(true);
  const [toast, setToast] = useState("");
  const [mobileSection, setMobileSection] = useState<"settings" | "editor" | "preview">("settings");
  const previewFrameRef = useRef<HTMLIFrameElement>(null);
  const toastTimerRef = useRef<number | undefined>(undefined);
  const editDebounceTimerRef = useRef<number | undefined>(undefined);
  const splitPane = useSplitPaneResize<HTMLDivElement>({
    storageKey: EDITOR_RATIO_STORAGE_KEY,
    cssVariableName: "--converter-editor-size",
    minEditorWidth: 240,
    minPreviewWidth: 280,
  });

  const currentFileName = currentFile.name;
  const currentFileIsSample = currentFile.isSample;
  const outputTitle = currentFileName.replace(/\.(md|markdown)$/i, "") || "MD2Blog";
  const isMarkdownPending = markdownText !== debouncedMarkdown;
  const latestDraftRef = useRef({
    markdownText,
    currentFile,
    mode,
    excludeFirstH1,
    generateH2Toc,
    addH2Dividers,
  });

  latestDraftRef.current = {
    markdownText,
    currentFile,
    mode,
    excludeFirstH1,
    generateH2Toc,
    addH2Dividers,
  };

  const showToast = useCallback((message: string) => {
    window.clearTimeout(toastTimerRef.current);
    setToast(message);
    toastTimerRef.current = window.setTimeout(() => setToast(""), 2600);
  }, []);

  const handleSaveCompleted = useCallback((pageId?: string) => {
    navigate("/workspace", pageId ? { state: { selectedPageId: pageId } } : undefined);
  }, [navigate]);

  const saveDialog = useSaveToWorkspaceDialog({
    authStatus,
    markdown: markdownText,
    title: outputTitle,
    onMessage: showToast,
    onSaved: handleSaveCompleted,
  });

  useEffect(() => {
    return () => {
      window.clearTimeout(toastTimerRef.current);
      if (editDebounceTimerRef.current !== undefined) {
        window.clearTimeout(editDebounceTimerRef.current);
        saveQuickConversionDraft(latestDraftRef.current);
      }
    };
  }, []);

  useEffect(() => {
    saveQuickConversionDraft({
      markdownText: debouncedMarkdown,
      currentFile: {
        name: currentFileName,
        isSample: currentFileIsSample,
        size: new Blob([debouncedMarkdown]).size,
        text: debouncedMarkdown,
      },
      mode,
      excludeFirstH1,
      generateH2Toc,
      addH2Dividers,
    });
  }, [debouncedMarkdown, currentFileName, currentFileIsSample, mode, excludeFirstH1, generateH2Toc, addH2Dividers]);

  useEffect(() => {
    let active = true;
    setIsConverting(true);

    void measureAsync("md2blog.quick-conversion.markdown-conversion", () => (
      convertMarkdown(
        debouncedMarkdown,
        mode,
        outputTitle,
        { excludeFirstH1, generateH2Toc, addH2Dividers },
        (partialResult) => {
          if (active) {
            setResult(partialResult);
            setPreviewRevision((revision) => revision + 1);
          }
        },
      )
    ))
      .then((nextResult) => {
        if (!active) return;
        setResult(nextResult);
        setPreviewRevision((revision) => revision + 1);
        setIsConverting(false);
      })
      .catch(() => {
        if (!active) return;
        setIsConverting(false);
        showToast("Markdown을 변환할 수 없습니다. 문서 내용을 확인해 주세요.");
      });

    return () => {
      active = false;
    };
  }, [debouncedMarkdown, mode, outputTitle, excludeFirstH1, generateH2Toc, addH2Dividers, showToast]);

  useEffect(() => {
    const handlePreviewMessage = (event: MessageEvent) => {
      if (event.source !== previewFrameRef.current?.contentWindow) return;

      const data = event.data as { type?: unknown; svg?: unknown } | null;
      if (data?.type !== "copy-mermaid-png" || typeof data.svg !== "string") return;

      void copyMermaidPng(data.svg)
        .then(() => showToast("Mermaid 다이어그램을 PNG 이미지로 복사했습니다."))
        .catch(() => showToast("PNG 이미지를 복사할 수 없습니다. 브라우저 권한을 확인해 주세요."));
    };

    window.addEventListener("message", handlePreviewMessage);
    return () => window.removeEventListener("message", handlePreviewMessage);
  }, [showToast]);

  const applyMarkdownImmediately = (file: UploadedMarkdownFile) => {
    window.clearTimeout(editDebounceTimerRef.current);
    editDebounceTimerRef.current = undefined;
    setCurrentFile(file);
    setMarkdownText(file.text);
    setDebouncedMarkdown(file.text);
  };

  const handleMarkdownChange = (nextText: string) => {
    setMarkdownText(nextText);
    setCurrentFile((prev) => ({
      ...prev,
      size: new Blob([nextText]).size,
      text: nextText,
    }));
    window.clearTimeout(editDebounceTimerRef.current);
    editDebounceTimerRef.current = window.setTimeout(() => {
      editDebounceTimerRef.current = undefined;
      setDebouncedMarkdown(nextText);
    }, EDIT_DEBOUNCE_MS);
  };

  const loadMarkdownFile = async (file: File) => {
    if (!isMarkdownFile(file)) {
      showToast("Markdown 파일(.md, .markdown)만 업로드할 수 있습니다.");
      return;
    }

    if (file.size > MAX_MARKDOWN_FILE_SIZE) {
      showToast("10MB 이하의 Markdown 파일만 업로드할 수 있습니다.");
      return;
    }

    const text = await file.text();
    applyMarkdownImmediately({ name: file.name, size: file.size, text, isSample: false });
    setMobileSection("preview");
    showToast(`${file.name} 파일을 불러왔습니다.`);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (file) void loadMarkdownFile(file);
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.currentTarget.classList.remove("is-dragging");
    const file = event.dataTransfer.files[0];
    if (file) void loadMarkdownFile(file);
  };

  const resetSample = () => {
    applyMarkdownImmediately(createSampleFile());
    showToast("샘플 Markdown 미리보기로 되돌렸습니다.");
  };

  const resetAll = () => {
    applyMarkdownImmediately(createSampleFile());
    setMode("basic");
    setExcludeFirstH1(false);
    setGenerateH2Toc(false);
    setAddH2Dividers(false);
    showToast("빠른 변환 작업을 초기화했습니다.");
  };

  return (
    <>
      <main className="converter-page">
        <div className="converter-mobile-tabs" role="tablist" aria-label="빠른 변환 화면">
          <button type="button" role="tab" aria-selected={mobileSection === "settings"} onClick={() => setMobileSection("settings")}>변환 설정</button>
          <button type="button" role="tab" aria-selected={mobileSection === "editor"} onClick={() => setMobileSection("editor")}>편집</button>
          <button type="button" role="tab" aria-selected={mobileSection === "preview"} onClick={() => setMobileSection("preview")}>미리보기</button>
        </div>
        <div className={`layout mobile-section-${mobileSection}`}>
          <aside className="panel settings-panel" aria-label="변환 설정">
            <h2>
              <span>변환 설정</span>
              <button className="settings-reset-button" type="button" onClick={resetAll}>전체 초기화</button>
            </h2>
            <div className="settings-scroll">
              <section className="section">
                <h3 className="section-title">Markdown 파일 업로드</h3>
                <label
                  className="dropzone"
                  onDragOver={(event) => {
                    event.preventDefault();
                    event.currentTarget.classList.add("is-dragging");
                  }}
                  onDragLeave={(event) => event.currentTarget.classList.remove("is-dragging")}
                  onDrop={handleDrop}
                >
                  <input
                    className="file-input"
                    type="file"
                    aria-label="Markdown 파일 선택"
                    accept=".md,.markdown,text/markdown,text/plain"
                    onChange={handleFileChange}
                  />
                  <Icon html={fileIcon()} />
                  <p>파일을 드래그하거나 클릭하여 업로드</p>
                  <small>.md 파일만 지원 (최대 10MB)</small>
                </label>
                <div className="file-chip">
                  <span className="file-name">
                    <span className="success-dot" aria-hidden="true" />
                    <span>{currentFile.name}</span>
                  </span>
                  <span>{formatBytes(currentFile.size)}</span>
                  {!currentFile.isSample && (
                    <button
                      className="remove-file"
                      type="button"
                      title="샘플 미리보기로 되돌리기"
                      onClick={resetSample}
                    >
                      ×
                    </button>
                  )}
                </div>
              </section>

              <section className="section">
                <h3 className="section-title">변환 모드</h3>
                <div className="mode-list">
                  {MODE_OPTIONS.map((option) => (
                    <label className="mode-option" key={option.id}>
                      <input
                        type="radio"
                        name="conversion-mode"
                        value={option.id}
                        checked={mode === option.id}
                        onChange={() => setMode(option.id)}
                      />
                      <span>
                        <strong>{option.title}</strong>
                        <span>{option.description}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </section>

              <section className="section conversion-options">
                <h3 className="section-title">추가 옵션</h3>
                <label>
                  <input type="checkbox" checked={excludeFirstH1} onChange={(event) => setExcludeFirstH1(event.target.checked)} />
                  <span><strong>첫 번째 제목(H1) 제외</strong></span>
                </label>
                <label>
                  <input type="checkbox" checked={generateH2Toc} onChange={(event) => setGenerateH2Toc(event.target.checked)} />
                  <span><strong>H2 목차 자동 생성</strong></span>
                </label>
                <label>
                  <input type="checkbox" checked={addH2Dividers} onChange={(event) => setAddH2Dividers(event.target.checked)} />
                  <span><strong>H2 구분선 추가</strong></span>
                </label>
              </section>

            </div>
          </aside>

          <div
            ref={splitPane.containerRef}
            className={`converter-main${splitPane.isResizing ? " is-resizing" : ""}`}
            style={splitPane.style}
          >
            <WorkspaceDocumentView
              pageType="MARKDOWN"
              title={outputTitle}
              pdfUrl=""
              content={markdownText}
              result={result}
              isConverting={isConverting || isMarkdownPending}
              htmlPreviewDocument=""
              editableTitle={null}
              saveState="saved"
              saveLabel="✓ 임시 저장됨"
              isAuthenticated={false}
              editorReadOnly={false}
              editorDisabled={false}
              editorRatio={splitPane.editorRatio}
              previewFrameRef={previewFrameRef}
              previewFrameKey={previewRevision}
              previewFrameTitle="변환 결과"
              previewSandbox="allow-scripts"
              previewSrcDoc={result ? buildPreviewHtml(result.fullHtml, "default") : ""}
              onPreviewSave={saveDialog.open}
              disablePreviewNavigation
              onTitleChange={() => {}}
              onContentChange={handleMarkdownChange}
              onMessage={showToast}
              {...splitPane.dividerProps}
            />
          </div>
        </div>
      </main>
      <SaveToWorkspaceDialog controller={saveDialog} />
      {toast && <div className="toast">{toast}</div>}
    </>
  );
}

function Icon({ html }: { html: string }) {
  return <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />;
}

function isMarkdownFile(file: File): boolean {
  const lowerName = file.name.toLowerCase();
  return lowerName.endsWith(".md") || lowerName.endsWith(".markdown") || file.type === "text/markdown";
}

function formatBytes(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} KB`;
}
