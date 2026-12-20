import { type CSSProperties, type DragEvent, type KeyboardEvent, type PointerEvent, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthProvider";
import {
  createWorkspacePage,
  createPdfWorkspacePage,
  deleteWorkspacePage,
  getTrashedWorkspacePage,
  listTrashedWorkspacePages,
  listWorkspacePages,
  permanentlyDeleteWorkspacePage,
  restoreWorkspacePage,
  searchWorkspacePages,
  updateWorkspacePage,
  type TrashedWorkspacePage,
  type WorkspacePageListItem,
  type PageType,
} from "../../features/workspace/api";
import {
  PAGE_TYPE_OPTIONS,
  PageTypeIcon,
  pageTypeDescription,
  pageTypeName,
} from "../../features/workspace/page-type-presentation";
import {
  countDirectChildPages,
  collectPageBranchIds,
  resolvePageMoveDestination,
  type DropPlacement,
} from "../../features/workspace/page-tree";
import { measureAsync } from "../../shared/performance/measureAsync";
import { exportWorkspacePages, WorkspacePageExportError } from "../../features/workspace/page-export";
import { useConfirmDialog } from "../../shared/ui/ConfirmDialog";
import { WorkspaceDocumentView } from "./WorkspaceDocumentView";
import {
  IMPORT_FILE_ACCEPT,
  MAX_BATCH_IMPORT_MB,
  MAX_PDF_IMPORT_MB,
  MAX_TEXT_IMPORT_MB,
  MIB,
  importFileType,
  importWorkspaceFile,
  validateImportFiles,
} from "../../features/workspace/page-import";
import { WorkspacePageTitle } from "./WorkspacePageTitle";
import { useGuestDraftPersistence } from "./useGuestDraftPersistence";
import { useHtmlPreviewDocument } from "./useHtmlPreviewDocument";
import { useMarkdownConversion } from "./useMarkdownConversion";
import { useWorkspaceDocumentContent } from "./useWorkspaceDocumentContent";
import { useWorkspacePdfPreview } from "./useWorkspacePdfPreview";
import { usePersistedExpandedPageIds } from "./usePersistedExpandedPageIds";
import { useWorkspacePageMove } from "./useWorkspacePageMove";

const ADD_PAGE_ICON = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

const SAMPLE_MARKDOWN = `# 임시 Markdown 페이지

로그인 없이 자유롭게 작성해보세요. 이 내용은 현재 브라우저에 자동으로 저장됩니다.

## 시작하기

- Markdown 문법으로 내용을 작성할 수 있습니다.
- 오른쪽에서 변환 결과를 바로 확인할 수 있습니다.
- 로그인하면 이 페이지를 내 기록장으로 옮길 수 있습니다.

## Mermaid 미리보기

\`\`\`mermaid
flowchart LR
    A[Markdown 작성] --> B[실시간 미리보기]
    B --> C[로그인]
    C --> D[내 기록장으로 이전]
\`\`\`
`;

const DEFAULT_EDITOR_RATIO = 0.48;
const MIN_EDITOR_WIDTH = 360;
const MIN_PREVIEW_WIDTH = 460;
const DIVIDER_WIDTH = 14;
const EDITOR_RATIO_STORAGE_KEY = "md2blog-workspace-editor-ratio";

function loadEditorRatio(): number {
  try {
    const storedRatio = Number(window.localStorage.getItem(EDITOR_RATIO_STORAGE_KEY));
    return Number.isFinite(storedRatio) && storedRatio > 0 && storedRatio < 1 ? storedRatio : DEFAULT_EDITOR_RATIO;
  } catch {
    return DEFAULT_EDITOR_RATIO;
  }
}

function saveEditorRatio(ratio: number): void {
  try {
    window.localStorage.setItem(EDITOR_RATIO_STORAGE_KEY, String(ratio));
  } catch {
    // 저장소 접근이 제한되어도 현재 세션의 리사이즈 기능은 유지합니다.
  }
}

function collectTrashSubtreeIds(pages: TrashedWorkspacePage[], rootId: string): Set<string> {
  const subtreeIds = new Set([rootId]);
  let foundDescendant = true;
  while (foundDescendant) {
    foundDescendant = false;
    pages.forEach((page) => {
      if (page.parent_id !== null && subtreeIds.has(page.parent_id) && !subtreeIds.has(page.id)) {
        subtreeIds.add(page.id);
        foundDescendant = true;
      }
    });
  }
  return subtreeIds;
}

function compareTrashRoots(left: TrashedWorkspacePage, right: TrashedWorkspacePage): number {
  const deletedAtDifference = Date.parse(right.deleted_at) - Date.parse(left.deleted_at);
  if (deletedAtDifference !== 0) return deletedAtDifference;
  if (left.sort_order !== right.sort_order) return left.sort_order - right.sort_order;
  return left.id.localeCompare(right.id);
}

function comparePageOrder(left: TrashedWorkspacePage, right: TrashedWorkspacePage): number {
  if (left.sort_order !== right.sort_order) return left.sort_order - right.sort_order;
  return left.id.localeCompare(right.id);
}

function PageTreeIcon({
  pageTitle,
  pageType,
  hasChildren,
  isExpanded,
  onToggle,
}: {
  pageTitle: string;
  pageType: PageType | undefined;
  hasChildren: boolean;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  if (!hasChildren) {
    return <span className="workspace-page-icon"><PageTypeIcon pageType={pageType} className="workspace-page-type-icon" accessible /></span>;
  }
  return (
    <button
      type="button"
      className={`workspace-page-disclosure ${isExpanded ? "is-expanded" : ""}`}
      aria-label={`${pageTitle} 하위 페이지 ${isExpanded ? "접기" : "펼치기"}`}
      aria-expanded={isExpanded}
      onClick={(event) => {
        event.stopPropagation();
        onToggle();
      }}
    >
      <PageTypeIcon pageType={pageType} className="workspace-page-type-icon" accessible />
      <svg className="workspace-page-chevron" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="m7 5 5 5-5 5" />
      </svg>
    </button>
  );
}

export function WorkspaceGatePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { status: authStatus, user: authUser } = useAuth();
  const { requestConfirmation, confirmationDialog } = useConfirmDialog();
  const isEmailVerificationRequired = authStatus === "authenticated" && authUser?.email_verified === false;
  const isAuthenticated = authStatus === "authenticated" && authUser?.email_verified === true;
  const requestedPageId = typeof location.state === "object"
    && location.state !== null
    && "selectedPageId" in location.state
    && typeof location.state.selectedPageId === "string"
    ? location.state.selectedPageId
    : null;
  const [pages, setPages] = useState<WorkspacePageListItem[]>([]);
  const [selectedPageIds, setSelectedPageIds] = useState<ReadonlySet<string> | null>(null);
  const [exportProgress, setExportProgress] = useState<number | null>(null);
  const [isMovingSelection, setIsMovingSelection] = useState(false);
  const isPageSelecting = selectedPageIds !== null;
  const isExporting = exportProgress !== null;
  const isSelectionBusy = isExporting || isMovingSelection;
  const selectedPageCount = pages.filter((page) => selectedPageIds?.has(page.id)).length;
  const [trashedPages, setTrashedPages] = useState<TrashedWorkspacePage[]>([]);
  const [selectedTrashedPageId, setSelectedTrashedPageId] = useState<string | null>(null);
  const [sidebarView, setSidebarView] = useState<"pages" | "trash">("pages");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<WorkspacePageListItem[]>([]);
  const [searchState, setSearchState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const hasSearchQuery = searchQuery.trim().length > 0;
  const [trashLoadState, setTrashLoadState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);
  const [expandedPageIds, setExpandedPageIds] = usePersistedExpandedPageIds(authUser?.id, "pages");
  const [expandedTrashPageIds, setExpandedTrashPageIds] = usePersistedExpandedPageIds(authUser?.id, "trash");
  const [draggedPageId, setDraggedPageId] = useState<string | null>(null);
  const [dropHint, setDropHint] = useState<{ pageId: string; placement: DropPlacement } | null>(null);
  const [openPageMenuId, setOpenPageMenuId] = useState<string | null>(null);
  const [openPageMenuUpward, setOpenPageMenuUpward] = useState(false);
  const [openTrashMenuId, setOpenTrashMenuId] = useState<string | null>(null);
  const [openTrashMenuUpward, setOpenTrashMenuUpward] = useState(false);
  const [renamingPageId, setRenamingPageId] = useState<string | null>(null);
  const [renameTitle, setRenameTitle] = useState("");
  const [createDialog, setCreateDialog] = useState<{ parentId: string | null } | null>(null);
  const [newPageType, setNewPageType] = useState<PageType>("MARKDOWN");
  const [createMode, setCreateMode] = useState<"single" | "batch">("single");
  const [importFiles, setImportFiles] = useState<File[]>([]);
  const [importError, setImportError] = useState<string | null>(null);
  const [importProgress, setImportProgress] = useState(0);
  const [newPageTitle, setNewPageTitle] = useState("");
  const [newPageFile, setNewPageFile] = useState<File | null>(null);
  const [newPageTitleEdited, setNewPageTitleEdited] = useState(false);
  const [isCreatingPage, setIsCreatingPage] = useState(false);
  const [toast, setToast] = useState("");
  const [isGuestInfoOpen, setIsGuestInfoOpen] = useState(true);
  const [workspaceLoadState, setWorkspaceLoadState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [workspaceReloadKey, setWorkspaceReloadKey] = useState(0);
  const [editorRatio, setEditorRatio] = useState(loadEditorRatio);
  const [editorWidth, setEditorWidth] = useState<number | null>(null);
  const [isResizing, setIsResizing] = useState(false);
  const [mobilePane, setMobilePane] = useState<"pages" | "editor" | "preview">("pages");
  const workspaceRef = useRef<HTMLElement>(null);
  const resizingRef = useRef(false);
  const toastTimer = useRef<number | undefined>(undefined);
  const trashContentCache = useRef(new Map<string, string>());
  const pendingTrashContentRequests = useRef(new Map<string, Promise<string>>());
  const trashContentRequestId = useRef(0);
  const selectedPage = pages.find((page) => page.id === selectedPageId) ?? null;
  const selectedTrashedPage = trashedPages.find((page) => page.id === selectedTrashedPageId) ?? null;
  const pageById = useMemo(() => new Map(pages.map((page) => [page.id, page])), [pages]);
  const childPageCounts = useMemo(() => countDirectChildPages(pages), [pages]);
  const getPagePath = useCallback((page: WorkspacePageListItem) => {
    const path = [page.title];
    const visitedIds = new Set([page.id]);
    let parentId = page.parent_id;
    while (parentId !== null && !visitedIds.has(parentId)) {
      visitedIds.add(parentId);
      const parent = pageById.get(parentId);
      if (!parent) break;
      path.unshift(parent.title);
      parentId = parent.parent_id;
    }
    return path.join(" › ");
  }, [pageById]);
  const title = isAuthenticated
    ? sidebarView === "trash"
      ? (selectedTrashedPage?.title ?? "삭제된 페이지를 선택하세요")
      : (selectedPage?.title ?? "페이지를 선택하세요")
    : "임시 페이지";
  const selectedPageType: PageType = sidebarView === "trash"
    ? (selectedTrashedPage?.type ?? "MARKDOWN")
    : (selectedPage?.type ?? "MARKDOWN");
  const showToast = useCallback((message: string) => {
    window.clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = window.setTimeout(() => setToast(""), 2600);
  }, []);
  const handlePdfPreviewError = useCallback(() => {
    showToast("PDF를 불러오지 못했습니다.");
  }, [showToast]);
  const handleDocumentLoadError = useCallback(() => {
    showToast("페이지 내용을 불러오지 못했습니다.");
  }, [showToast]);
  const handlePageMoveError = useCallback(() => {
    showToast("페이지를 이동하지 못했습니다.");
  }, [showToast]);
  const movePage = useWorkspacePageMove({
    pages,
    setPages,
    setExpandedPageIds,
    onError: handlePageMoveError,
  });
  const {
    content: markdown,
    setContent: setMarkdown,
    saveState,
    setSaveState,
    loadPageContent,
    prefetchPageContent,
    initializeEmptyContent,
    suspendAutosave,
    cachePageContent,
    removeCachedContent,
    preventNextSave,
  } = useWorkspaceDocumentContent({
    initialContent: SAMPLE_MARKDOWN,
    autosaveEnabled: isAuthenticated && sidebarView === "pages",
    selectedPageId,
    pageType: selectedPageType,
    title,
    setPages,
    onLoadError: handleDocumentLoadError,
  });
  const activeDocumentId = sidebarView === "trash" ? selectedTrashedPageId : selectedPageId;
  const htmlPreviewDocument = useHtmlPreviewDocument(
    markdown,
    `${sidebarView}:${activeDocumentId ?? "none"}`,
    selectedPageType === "HTML",
  );
  const { result, isConverting } = useMarkdownConversion(markdown, title, selectedPageType === "MARKDOWN");
  const activePdfPageId = isAuthenticated
    ? (sidebarView === "trash" ? selectedTrashedPageId : selectedPageId)
    : null;
  const pdfUrl = useWorkspacePdfPreview({
    pageId: activePdfPageId,
    pageType: selectedPageType,
    onError: handlePdfPreviewError,
  });
  useGuestDraftPersistence({
    enabled: authStatus === "guest",
    title,
    markdown,
    onMarkdownLoaded: setMarkdown,
    setSaveState,
  });

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const fetchTrashedPageContent = useCallback((page: TrashedWorkspacePage): Promise<string> => {
    if (page.type === "PDF") return Promise.resolve("");
    const cachedContent = trashContentCache.current.get(page.id);
    if (cachedContent !== undefined) return Promise.resolve(cachedContent);
    const pendingRequest = pendingTrashContentRequests.current.get(page.id);
    if (pendingRequest) return pendingRequest;

    const request = measureAsync("md2blog.workspace.trash-page-detail", async () => {
      const detail = await getTrashedWorkspacePage(page.id);
      const pageContent = detail.contents ?? "";
      trashContentCache.current.set(page.id, pageContent);
      return pageContent;
    }).finally(() => pendingTrashContentRequests.current.delete(page.id));
    pendingTrashContentRequests.current.set(page.id, request);
    return request;
  }, []);

  const prefetchTrashedPageContent = useCallback((page: TrashedWorkspacePage) => {
    if (page.type === "PDF" || trashContentCache.current.has(page.id)) return;
    void fetchTrashedPageContent(page).catch(() => {
      // 선로딩 실패는 실제 페이지 선택 시 다시 시도합니다.
    });
  }, [fetchTrashedPageContent]);

  useEffect(() => {
    if (!selectedPageId) return;
    const ancestorIds: string[] = [];
    const visitedIds = new Set([selectedPageId]);
    let parentId = pageById.get(selectedPageId)?.parent_id ?? null;
    while (parentId !== null && !visitedIds.has(parentId)) {
      visitedIds.add(parentId);
      ancestorIds.push(parentId);
      parentId = pageById.get(parentId)?.parent_id ?? null;
    }
    if (ancestorIds.length === 0) return;
    setExpandedPageIds((current) => {
      const next = new Set(current);
      ancestorIds.forEach((id) => next.add(id));
      return next;
    });
  }, [pageById, selectedPageId]);

  useEffect(() => {
    if (openPageMenuId === null) return;
    const closePageMenu = (event: Event) => {
      const target = event.target;
      if (target instanceof Element && target.closest(".workspace-page-actions")) return;
      setOpenPageMenuId(null);
    };
    document.addEventListener("pointerdown", closePageMenu);
    return () => document.removeEventListener("pointerdown", closePageMenu);
  }, [openPageMenuId]);

  useEffect(() => {
    if (openTrashMenuId === null) return;
    const closeTrashMenu = (event: Event) => {
      const target = event.target;
      if (target instanceof Element && target.closest(".workspace-page-actions")) return;
      setOpenTrashMenuId(null);
    };
    document.addEventListener("pointerdown", closeTrashMenu);
    return () => document.removeEventListener("pointerdown", closeTrashMenu);
  }, [openTrashMenuId]);

  useEffect(() => {
    if (!isAuthenticated || !isSearchOpen) return;
    const query = searchQuery.trim();
    if (!query) {
      setSearchResults([]);
      setSearchState("idle");
      return;
    }

    let cancelled = false;
    setSearchState("loading");
    const timer = window.setTimeout(() => {
      searchWorkspacePages(query)
        .then((results) => {
          if (cancelled) return;
          setSearchResults(results);
          setSearchState("ready");
        })
        .catch(() => {
          if (cancelled) return;
          setSearchResults([]);
          setSearchState("error");
        });
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isAuthenticated, isSearchOpen, searchQuery]);

  useEffect(() => {
    if (!isAuthenticated) {
      suspendAutosave();
      setWorkspaceLoadState("idle");
      return;
    }
    let cancelled = false;
    suspendAutosave();
    setWorkspaceLoadState("loading");
    setSaveState("loading");
    listWorkspacePages()
      .then((loadedPages) => {
        if (cancelled) return;
        setPages(loadedPages);
        const initialPage = loadedPages.find((page) => page.id === requestedPageId) ?? loadedPages[0] ?? null;
        setSelectedPageId(initialPage?.id ?? null);
        setWorkspaceLoadState("ready");
        if (initialPage) {
          void loadPageContent(initialPage, { useCache: false });
        } else {
          initializeEmptyContent();
        }
      })
      .catch(() => {
        if (!cancelled) {
          setWorkspaceLoadState("error");
          setSaveState("error");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [initializeEmptyContent, isAuthenticated, loadPageContent, requestedPageId, setSaveState, suspendAutosave, workspaceReloadKey]);

  const selectPage = useCallback(async (page: WorkspacePageListItem) => {
    setOpenPageMenuId(null);
    setSelectedPageId(page.id);
    setMobilePane(page.type === "PDF" ? "preview" : "editor");
    await loadPageContent(page);
  }, [loadPageContent]);

  const addPage = useCallback(async (parentId: string | null = null) => {
    setCreateDialog({ parentId });
    setCreateMode("single");
    setImportFiles([]);
    setImportError(null);
    setNewPageType("MARKDOWN");
    setNewPageTitle("");
    setNewPageFile(null);
    setNewPageTitleEdited(false);
  }, []);

  const submitNewPage = useCallback(async () => {
    if (!createDialog || !newPageTitle.trim()) return;
    if (newPageType === "PDF" && !newPageFile) return;
    if (newPageFile) {
      const extension = newPageFile.name.split(".").pop()?.toLowerCase();
      const validExtension = newPageType === "MARKDOWN"
        ? extension === "md"
        : newPageType === "HTML"
          ? extension === "html" || extension === "htm"
          : extension === "pdf";
      const maxBytes = (newPageType === "PDF" ? MAX_PDF_IMPORT_MB : MAX_TEXT_IMPORT_MB) * MIB;
      if (!validExtension) {
        showToast("선택한 페이지 타입에 맞는 파일을 선택해 주세요.");
        return;
      }
      if (newPageFile.size > maxBytes) {
        showToast(`${newPageType === "PDF" ? "PDF" : "텍스트"} 파일 크기 제한을 초과했습니다.`);
        return;
      }
    }
    setIsCreatingPage(true);
    try {
      let created;
      if (newPageType === "PDF") {
        created = await createPdfWorkspacePage({
          title: newPageTitle.trim(),
          file: newPageFile as File,
          parent_id: createDialog.parentId,
        });
      } else {
        const content = newPageFile ? await newPageFile.text() : "";
        created = await createWorkspacePage({
          title: newPageTitle.trim(),
          content,
          parent_id: createDialog.parentId,
          type: newPageType,
        });
      }
      cachePageContent(created.id, created.contents);
      setPages((current) => [...current, created]);
      if (createDialog.parentId !== null) {
        setExpandedPageIds((current) => new Set(current).add(createDialog.parentId as string));
      }
      setCreateDialog(null);
      await selectPage(created);
    } catch {
      showToast("페이지를 만들지 못했습니다.");
    } finally {
      setIsCreatingPage(false);
    }
  }, [cachePageContent, createDialog, newPageFile, newPageTitle, newPageType, selectPage, showToast]);

  const submitFileImport = async () => {
    if (!createDialog || !importFiles.length || isCreatingPage) return;
    const validationError = validateImportFiles(importFiles);
    if (validationError) {
      setImportError(validationError);
      return;
    }
    const { parentId } = createDialog;
    const failed: File[] = [];
    setIsCreatingPage(true);
    setImportError(null);
    setImportProgress(0);
    try {
      for (const [index, file] of importFiles.entries()) {
        try {
          const created = await importWorkspaceFile(file, parentId);
          cachePageContent(created.id, created.contents);
          setPages((current) => [...current, created]);
        } catch {
          failed.push(file);
        }
        setImportProgress(index + 1);
      }
      const completed = importFiles.length - failed.length;
      if (completed && parentId !== null) setExpandedPageIds((current) => new Set(current).add(parentId));
      setImportFiles(failed);
      if (failed.length) setImportError(`${completed}개 생성, ${failed.length}개 실패. 아래 파일을 다시 시도할 수 있습니다.`);
      else {
        setCreateDialog(null);
        showToast(`${completed}개 페이지를 만들었습니다.`);
      }
    } finally {
      setIsCreatingPage(false);
    }
  };

  const removePage = useCallback(async (page: WorkspacePageListItem) => {
    const hasChildren = pages.some((candidate) => candidate.parent_id === page.id);
    const message = hasChildren
      ? `'${page.title}'\n페이지와 모든 하위 페이지를 휴지통으로 이동할까요?`
      : `'${page.title}'\n페이지를 휴지통으로 이동할까요?`;
    const confirmed = await requestConfirmation({
      title: "휴지통으로 이동",
      message,
      confirmLabel: "휴지통으로 이동",
      tone: "danger",
    });
    if (!confirmed) return;

    const deletedIds = collectPageBranchIds(pages, page.id);
    const deletedPages = pages.filter((candidate) => deletedIds.has(candidate.id));
    const remaining = pages.filter((candidate) => !deletedIds.has(candidate.id));
    const selectedPageWasDeleted = deletedIds.has(selectedPageId ?? "");

    setPages(remaining);
    if (selectedPageWasDeleted) {
      preventNextSave();
      const nextPage = remaining[0] ?? null;
      if (nextPage) void selectPage(nextPage);
      else {
        setSelectedPageId(null);
        setMarkdown("");
      }
    }

    try {
      await deleteWorkspacePage(page.id);
      removeCachedContent(deletedIds);
    } catch {
      setPages((current) => {
        const currentIds = new Set(current.map((candidate) => candidate.id));
        return [...current, ...deletedPages.filter((candidate) => !currentIds.has(candidate.id))];
      });
      showToast("페이지를 삭제하지 못했습니다.");
    }
  }, [pages, preventNextSave, removeCachedContent, requestConfirmation, selectPage, selectedPageId, showToast]);

  const selectTrashedPage = useCallback(async (page: TrashedWorkspacePage) => {
    const currentRequestId = ++trashContentRequestId.current;
    setOpenTrashMenuId(null);
    setSelectedTrashedPageId(page.id);
    setMobilePane(page.type === "PDF" ? "preview" : "editor");
    setSaveState("loading");
    suspendAutosave();
    try {
      const pageContent = await fetchTrashedPageContent(page);
      if (trashContentRequestId.current !== currentRequestId) return;
      setMarkdown(pageContent);
      setSaveState("saved");
    } catch {
      setSaveState("error");
      showToast("삭제된 페이지 내용을 불러오지 못했습니다.");
    }
  }, [fetchTrashedPageContent, showToast, suspendAutosave]);

  const openTrash = useCallback(async () => {
    const hasCachedPages = trashLoadState === "ready";
    setIsSearchOpen(false);
    setSearchQuery("");
    setSearchResults([]);
    setSidebarView("trash");
    setOpenTrashMenuId(null);
    const cachedPageIds = new Set(trashedPages.map((page) => page.id));
    const cachedFirstPage = trashedPages
      .filter((page) => page.parent_id === null || !cachedPageIds.has(page.parent_id))
      .sort(compareTrashRoots)[0];
    if (hasCachedPages && cachedFirstPage) void selectTrashedPage(cachedFirstPage);
    else setSelectedTrashedPageId(null);
    const selectionRequestIdAtOpen = trashContentRequestId.current;
    if (!hasCachedPages) setTrashLoadState("loading");
    try {
      const loadedPages = await listTrashedWorkspacePages();
      setTrashedPages(loadedPages);
      setTrashLoadState("ready");
      if (trashContentRequestId.current !== selectionRequestIdAtOpen) return;
      const loadedPageIds = new Set(loadedPages.map((page) => page.id));
      const firstPage = loadedPages
        .filter((page) => page.parent_id === null || !loadedPageIds.has(page.parent_id))
        .sort(compareTrashRoots)[0];
      if (firstPage) {
        const currentRequestId = ++trashContentRequestId.current;
        setSelectedTrashedPageId(firstPage.id);
        setSaveState("loading");
        suspendAutosave();
        const pageContent = await fetchTrashedPageContent(firstPage);
        if (trashContentRequestId.current !== currentRequestId) return;
        setMarkdown(pageContent);
        setSaveState("saved");
      } else {
        setMarkdown("");
      }
    } catch {
      setTrashLoadState(hasCachedPages ? "ready" : "error");
      setSaveState("error");
      showToast("휴지통을 불러오지 못했습니다.");
    }
  }, [fetchTrashedPageContent, selectTrashedPage, showToast, suspendAutosave, trashLoadState, trashedPages]);

  const restorePage = useCallback(async (page: TrashedWorkspacePage) => {
    setOpenTrashMenuId(null);
    const hasChildren = trashedPages.some((candidate) => candidate.parent_id === page.id);
    const message = hasChildren
      ? `'${page.title}'\n페이지와 모든 하위 페이지를 복원할까요?`
      : `'${page.title}'\n페이지를 복원할까요?`;
    const confirmed = await requestConfirmation({
      title: "페이지 복원",
      message,
      confirmLabel: "복원",
    });
    if (!confirmed) return;
    const ownerId = authUser?.id;
    if (!ownerId) return;

    const restoredIds = collectTrashSubtreeIds(trashedPages, page.id);
    const restoredTrashPages = trashedPages.filter((candidate) => restoredIds.has(candidate.id));
    const remainingTrashPages = trashedPages.filter((candidate) => !restoredIds.has(candidate.id));
    const restoredPages = restoredTrashPages.map<WorkspacePageListItem>((candidate) => ({
      id: candidate.id,
      owner_id: ownerId,
      title: candidate.title,
      parent_id: candidate.parent_id,
      sort_order: candidate.sort_order,
      type: candidate.type,
    }));
    const restoredPageIds = new Set(restoredPages.map((candidate) => candidate.id));
    const previousSelectedTrashedPageId = selectedTrashedPageId;
    const previousMarkdown = markdown;

    trashContentRequestId.current += 1;
    setTrashedPages(remainingTrashPages);
    setPages((current) => [
      ...current.filter((candidate) => !restoredPageIds.has(candidate.id)),
      ...restoredPages,
    ]);
    if (selectedTrashedPageId !== null && restoredIds.has(selectedTrashedPageId)) {
      setSelectedTrashedPageId(null);
      setMarkdown("");
    }

    try {
      await restoreWorkspacePage(page.id);
      restoredIds.forEach((pageId) => trashContentCache.current.delete(pageId));
      showToast("페이지를 복원했습니다.");
    } catch {
      setTrashedPages((current) => {
        const currentIds = new Set(current.map((candidate) => candidate.id));
        return [...current, ...restoredTrashPages.filter((candidate) => !currentIds.has(candidate.id))];
      });
      setPages((current) => current.filter((candidate) => !restoredPageIds.has(candidate.id)));
      if (previousSelectedTrashedPageId !== null && restoredIds.has(previousSelectedTrashedPageId)) {
        setSelectedTrashedPageId(previousSelectedTrashedPageId);
        setMarkdown(previousMarkdown);
      }
      showToast("페이지를 복원하지 못했습니다.");
    }
  }, [authUser?.id, markdown, requestConfirmation, selectedTrashedPageId, showToast, trashedPages]);

  const permanentlyDeletePage = useCallback(async (page: TrashedWorkspacePage) => {
    setOpenTrashMenuId(null);
    const hasChildren = trashedPages.some((candidate) => candidate.parent_id === page.id);
    const message = hasChildren
      ? `'${page.title}'\n페이지와 모든 하위 페이지를 영구 삭제할까요?\n이 작업은 되돌릴 수 없습니다.`
      : `'${page.title}'\n페이지를 영구 삭제할까요?\n이 작업은 되돌릴 수 없습니다.`;
    const confirmed = await requestConfirmation({
      title: "페이지 영구 삭제",
      message,
      confirmLabel: "영구 삭제",
      tone: "danger",
    });
    if (!confirmed) return;
    const deletedIds = collectTrashSubtreeIds(trashedPages, page.id);
    const deletedPages = trashedPages.filter((candidate) => deletedIds.has(candidate.id));
    const previousSelectedTrashedPageId = selectedTrashedPageId;
    const previousMarkdown = markdown;

    trashContentRequestId.current += 1;
    setTrashedPages((current) => current.filter((candidate) => !deletedIds.has(candidate.id)));
    if (selectedTrashedPageId !== null && deletedIds.has(selectedTrashedPageId)) {
      setSelectedTrashedPageId(null);
      setMarkdown("");
    }

    try {
      await permanentlyDeleteWorkspacePage(page.id);
      deletedIds.forEach((pageId) => trashContentCache.current.delete(pageId));
      showToast("페이지를 영구 삭제했습니다.");
    } catch {
      setTrashedPages((current) => {
        const currentIds = new Set(current.map((candidate) => candidate.id));
        return [...current, ...deletedPages.filter((candidate) => !currentIds.has(candidate.id))];
      });
      if (previousSelectedTrashedPageId !== null && deletedIds.has(previousSelectedTrashedPageId)) {
        setSelectedTrashedPageId(previousSelectedTrashedPageId);
        setMarkdown(previousMarkdown);
      }
      showToast("페이지를 영구 삭제하지 못했습니다.");
    }
  }, [markdown, requestConfirmation, selectedTrashedPageId, showToast, trashedPages]);

  const beginRenamePage = (page: WorkspacePageListItem) => {
    setOpenPageMenuId(null);
    setRenamingPageId(page.id);
    setRenameTitle(page.title);
  };

  const commitPageRename = async (page: WorkspacePageListItem) => {
    const nextTitle = renameTitle.trim();
    setRenamingPageId(null);
    if (!nextTitle || nextTitle === page.title) return;
    try {
      const updated = await updateWorkspacePage(page.id, { title: nextTitle });
      if (page.id === selectedPageId) preventNextSave();
      setPages((current) => current.map((candidate) => (
        candidate.id === updated.id ? updated : candidate
      )));
    } catch {
      showToast("페이지 이름을 변경하지 못했습니다.");
    }
  };

  const getDropPlacement = (event: DragEvent<HTMLDivElement>): DropPlacement => {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = rect.height > 0 ? (event.clientY - rect.top) / rect.height : 0.5;
    if (ratio < 0.25) return "before";
    if (ratio > 0.75) return "after";
    return "inside";
  };

  const handlePageDrop = (
    event: DragEvent<HTMLDivElement>,
    targetPage: WorkspacePageListItem,
  ) => {
    event.preventDefault();
    event.stopPropagation();
    const placement = getDropPlacement(event);
    const destination = draggedPageId
      ? resolvePageMoveDestination(pages, draggedPageId, targetPage.id, placement)
      : null;
    setDropHint(null);
    setDraggedPageId(null);
    if (!draggedPageId || !destination) return;

    movePage(draggedPageId, destination);
  };

  const confirmPageExport = async () => {
    if (!selectedPageIds || !selectedPageCount || isSelectionBusy) return;
    setExportProgress(0);
    try {
      await exportWorkspacePages(pages, selectedPageIds, setExportProgress);
      setSelectedPageIds(null);
      showToast("다운로드를 시작했습니다.");
    } catch (error) {
      showToast(error instanceof WorkspacePageExportError ? error.message : "페이지를 내보내지 못했습니다.");
    } finally {
      setExportProgress(null);
    }
  };

  const moveSelectionToTrash = async () => {
    if (!selectedPageIds || !selectedPageCount || isSelectionBusy) return;
    const selected = pages.filter((page) => selectedPageIds.has(page.id));
    const affected = new Set(selected.flatMap((page) => [...collectPageBranchIds(pages, page.id)]));
    const roots = selected.filter((page) => page.parent_id === null || !affected.has(page.parent_id));
    const uncheckedCount = affected.size - selected.length;
    setIsMovingSelection(true);
    try {
      const confirmed = await requestConfirmation({
        title: "선택한 페이지 휴지통으로 이동",
        message: `총 ${affected.size}개 페이지를 휴지통으로 이동할까요?${
          uncheckedCount ? `\n체크하지 않은 하위 페이지 ${uncheckedCount}개도 함께 이동합니다.` : ""
        }`,
        confirmLabel: "휴지통으로 이동",
        tone: "danger",
      });
      if (!confirmed) return;

      setPages((current) => current.filter((page) => !affected.has(page.id)));
      const selectedPageMoving = selectedPageId !== null && affected.has(selectedPageId);
      const nextPage = pages.find((page) => !affected.has(page.id));
      if (selectedPageMoving) {
        preventNextSave();
        if (nextPage) void selectPage(nextPage);
        else {
          setSelectedPageId(null);
          setMarkdown("");
        }
      }

      const moved = new Set<string>();
      for (const root of roots) {
        try {
          await deleteWorkspacePage(root.id);
          for (const id of collectPageBranchIds(pages, root.id)) moved.add(id);
        } catch {
          // 실패한 분기는 선택 상태에 남겨 다시 시도할 수 있게 한다.
        }
      }

      removeCachedContent(moved);
      const failed = pages.filter((page) => affected.has(page.id) && !moved.has(page.id));
      if (failed.length) {
        setPages((current) => {
          const currentIds = new Set(current.map((page) => page.id));
          return [...current, ...failed.filter((page) => !currentIds.has(page.id))];
        });
        if (selectedPageMoving && !nextPage) void selectPage(failed[0]);
      }
      const remaining = failed.length;
      setSelectedPageIds(remaining ? new Set([...selectedPageIds].filter((id) => !moved.has(id))) : null);
      showToast(remaining
        ? `${moved.size}개를 이동했습니다. ${remaining}개는 이동하지 못했습니다.`
        : `${moved.size}개 페이지를 휴지통으로 이동했습니다.`);
    } finally {
      setIsMovingSelection(false);
    }
  };

  const renderPageTree = (parentId: string | null, depth = 0): ReactNode => {
    return pages
      .filter((page) => page.parent_id === parentId)
      .sort((left, right) => left.sort_order - right.sort_order)
      .map((page) => {
        const childCount = childPageCounts.get(page.id) ?? 0;
        const hasChildren = childCount > 0;
        const isExpanded = expandedPageIds.has(page.id);
        return (
          <div key={page.id} className="workspace-page-node">
          <div
            className={`workspace-page-item ${page.id === selectedPageId ? "is-active" : ""} ${draggedPageId === page.id ? "is-dragging" : ""} ${dropHint?.pageId === page.id ? `drop-${dropHint.placement}` : ""}`}
            style={{
              paddingLeft: `${16 + Math.min(depth, 6) * 16}px`,
              gridTemplateColumns: isPageSelecting ? "auto 22px minmax(0, 1fr)" : undefined,
            }}
            draggable={!isPageSelecting}
            onMouseEnter={isPageSelecting ? undefined : () => prefetchPageContent(page)}
            onClick={isPageSelecting ? undefined : () => selectPage(page)}
            onDragStart={(event) => {
              setOpenPageMenuId(null);
              event.dataTransfer.effectAllowed = "move";
              event.dataTransfer.setData("text/plain", page.id);
              setDraggedPageId(page.id);
            }}
            onDragEnd={() => {
              setDraggedPageId(null);
              setDropHint(null);
            }}
            onDragOver={(event) => {
              if (!draggedPageId || draggedPageId === page.id) return;
              event.preventDefault();
              event.stopPropagation();
              event.dataTransfer.dropEffect = "move";
              setDropHint({ pageId: page.id, placement: getDropPlacement(event) });
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDropHint(null);
            }}
            onDrop={(event) => handlePageDrop(event, page)}
          >
            {isPageSelecting && (
              <input
                id={`workspace-export-page-${page.id}`}
                className="workspace-export-checkbox"
                type="checkbox"
                checked={selectedPageIds.has(page.id)}
                disabled={isSelectionBusy}
                onChange={(event) => {
                  const checked = event.currentTarget.checked;
                  const branchIds = collectPageBranchIds(pages, page.id);
                  setSelectedPageIds((current) => {
                    const next = new Set(current);
                    for (const id of branchIds) {
                      if (checked) next.add(id);
                      else next.delete(id);
                    }
                    return next;
                  });
                }}
              />
            )}
            <PageTreeIcon
              pageTitle={page.title}
              pageType={page.type}
              hasChildren={hasChildren}
              isExpanded={isExpanded}
              onToggle={() => {
                setExpandedPageIds((current) => {
                  const next = new Set(current);
                  if (next.has(page.id)) next.delete(page.id);
                  else next.add(page.id);
                  return next;
                });
              }}
            />
            {isPageSelecting ? (
              <label className="workspace-page-select workspace-export-choice" htmlFor={`workspace-export-page-${page.id}`}>
                <WorkspacePageTitle title={page.title} />
              </label>
            ) : renamingPageId === page.id ? (
              <input
                className="workspace-page-rename-input"
                aria-label={`${page.title} 이름 변경`}
                value={renameTitle}
                maxLength={200}
                autoFocus
                onClick={(event) => event.stopPropagation()}
                onChange={(event) => setRenameTitle(event.target.value)}
                onBlur={() => void commitPageRename(page)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") event.currentTarget.blur();
                }}
              />
            ) : (
              <button
                type="button"
              className="workspace-page-select"
              >
                <WorkspacePageTitle title={page.title} />
                {hasChildren && <span className="workspace-page-child-count" aria-hidden="true">{childCount}</span>}
              </button>
            )}
            {!isPageSelecting && <div
              className={`workspace-page-actions ${openPageMenuId === page.id ? "is-menu-open" : ""}`}
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                className="workspace-page-add-button"
                aria-label={`${page.title} 하위 페이지 추가`}
                data-tooltip="하위 페이지 추가"
                onClick={() => void addPage(page.id)}
              >+</button>
              <button
                type="button"
                aria-label={`${page.title} 메뉴`}
                onClick={(event) => {
                  if (openPageMenuId === page.id) {
                    setOpenPageMenuId(null);
                    return;
                  }

                  const list = event.currentTarget.closest<HTMLElement>(".workspace-page-list");
                  const buttonRect = event.currentTarget.getBoundingClientRect();
                  const listRect = list?.getBoundingClientRect();
                  const spaceBelow = listRect ? listRect.bottom - buttonRect.bottom : window.innerHeight - buttonRect.bottom;
                  const spaceAbove = listRect ? buttonRect.top - listRect.top : buttonRect.top;
                  setOpenPageMenuUpward(spaceBelow < 78 && spaceAbove > spaceBelow);
                  setOpenPageMenuId(page.id);
                }}
              >⋮</button>
              {openPageMenuId === page.id && (
                <div className={`workspace-page-menu ${openPageMenuUpward ? "is-upward" : ""}`} role="menu">
                  <button type="button" role="menuitem" onClick={() => beginRenamePage(page)}>이름 변경</button>
                  <button type="button" role="menuitem" className="is-danger" onClick={() => {
                    setOpenPageMenuId(null);
                    void removePage(page);
                  }}>휴지통</button>
                </div>
              )}
            </div>}
          </div>
          {isExpanded && hasChildren && renderPageTree(page.id, depth + 1)}
        </div>
        );
      });
  };

  const trashedPageIds = useMemo(() => new Set(trashedPages.map((page) => page.id)), [trashedPages]);
  const trashChildPageCounts = useMemo(() => countDirectChildPages(trashedPages), [trashedPages]);
  const renderTrashTree = (parentId: string | null, depth = 0): ReactNode => {
    return trashedPages
      .filter((page) => {
        if (parentId !== null) return page.parent_id === parentId;
        return page.parent_id === null || !trashedPageIds.has(page.parent_id);
      })
      .sort(parentId === null ? compareTrashRoots : comparePageOrder)
      .map((page) => {
        const isRoot = page.parent_id === null || !trashedPageIds.has(page.parent_id);
        const childCount = trashChildPageCounts.get(page.id) ?? 0;
        const hasChildren = childCount > 0;
        const isExpanded = expandedTrashPageIds.has(page.id);
        return (
          <div className="workspace-page-node" key={page.id}>
            <div
              className={`workspace-page-item ${page.id === selectedTrashedPageId ? "is-active" : ""}`}
              style={{ marginLeft: `${Math.min(depth, 6) * 14}px` }}
              onMouseEnter={() => prefetchTrashedPageContent(page)}
              onClick={() => void selectTrashedPage(page)}
            >
              <PageTreeIcon
                pageTitle={page.title}
                pageType={page.type}
                hasChildren={hasChildren}
                isExpanded={isExpanded}
                onToggle={() => {
                  setExpandedTrashPageIds((current) => {
                    const next = new Set(current);
                    if (next.has(page.id)) next.delete(page.id);
                    else next.add(page.id);
                    return next;
                  });
                }}
              />
              <button type="button" className="workspace-page-select">
                <WorkspacePageTitle title={page.title} />
                {hasChildren && <span className="workspace-page-child-count" aria-hidden="true">{childCount}</span>}
              </button>
              {isRoot && (
                <div
                  className={`workspace-page-actions ${openTrashMenuId === page.id ? "is-menu-open" : ""}`}
                  onClick={(event) => event.stopPropagation()}
                >
                  <button
                    type="button"
                    aria-label={`${page.title} 메뉴`}
                    onClick={(event) => {
                      if (openTrashMenuId === page.id) {
                        setOpenTrashMenuId(null);
                        return;
                      }

                      const list = event.currentTarget.closest<HTMLElement>(".workspace-page-list");
                      const buttonRect = event.currentTarget.getBoundingClientRect();
                      const listRect = list?.getBoundingClientRect();
                      const spaceBelow = listRect ? listRect.bottom - buttonRect.bottom : window.innerHeight - buttonRect.bottom;
                      const spaceAbove = listRect ? buttonRect.top - listRect.top : buttonRect.top;
                      setOpenTrashMenuUpward(spaceBelow < 78 && spaceAbove > spaceBelow);
                      setOpenTrashMenuId(page.id);
                    }}
                  >⋮</button>
                  {openTrashMenuId === page.id && (
                    <div className={`workspace-page-menu ${openTrashMenuUpward ? "is-upward" : ""}`} role="menu">
                      <button type="button" role="menuitem" onClick={() => void restorePage(page)}>복원</button>
                      <button
                        type="button"
                        role="menuitem"
                        className="is-danger"
                        onClick={() => void permanentlyDeletePage(page)}
                      >영구 삭제</button>
                    </div>
                  )}
                </div>
              )}
            </div>
            {isExpanded && hasChildren && renderTrashTree(page.id, depth + 1)}
          </div>
        );
      });
  };

  const pageTree = useMemo(() => renderPageTree(null), [
    addPage,
    childPageCounts,
    draggedPageId,
    dropHint,
    expandedPageIds,
    selectedPageIds,
    isSelectionBusy,
    openPageMenuId,
    openPageMenuUpward,
    pages,
    prefetchPageContent,
    removePage,
    renameTitle,
    renamingPageId,
    selectPage,
  ]);
  const trashTree = useMemo(() => renderTrashTree(null), [
    expandedTrashPageIds,
    openTrashMenuId,
    openTrashMenuUpward,
    permanentlyDeletePage,
    prefetchTrashedPageContent,
    restorePage,
    selectTrashedPage,
    selectedTrashedPageId,
    trashChildPageCounts,
    trashedPageIds,
    trashedPages,
  ]);

  const updateEditorRatio = useCallback((clientX: number) => {
    const workspace = workspaceRef.current;
    const editor = workspace?.querySelector<HTMLElement>(".workspace-editor");
    if (!workspace || !editor) return;

    const workspaceRect = workspace.getBoundingClientRect();
    const editorLeft = editor.getBoundingClientRect().left;
    const availableWidth = workspaceRect.right - editorLeft - DIVIDER_WIDTH;
    if (availableWidth <= MIN_EDITOR_WIDTH + MIN_PREVIEW_WIDTH) return;

    const editorWidth = Math.min(
      Math.max(clientX - editorLeft, MIN_EDITOR_WIDTH),
      availableWidth - MIN_PREVIEW_WIDTH,
    );
    setEditorWidth(editorWidth);
    setEditorRatio(editorWidth / availableWidth);
  }, []);

  const applyEditorRatio = useCallback((ratio: number) => {
    const workspace = workspaceRef.current;
    const editor = workspace?.querySelector<HTMLElement>(".workspace-editor");
    if (!workspace || !editor) return;

    const workspaceRect = workspace.getBoundingClientRect();
    const editorLeft = editor.getBoundingClientRect().left;
    const availableWidth = workspaceRect.right - editorLeft - DIVIDER_WIDTH;
    if (availableWidth <= MIN_EDITOR_WIDTH + MIN_PREVIEW_WIDTH) return;

    const nextWidth = Math.min(
      Math.max(availableWidth * ratio, MIN_EDITOR_WIDTH),
      availableWidth - MIN_PREVIEW_WIDTH,
    );
    setEditorWidth(nextWidth);
    setEditorRatio(nextWidth / availableWidth);
  }, []);

  useEffect(() => {
    saveEditorRatio(editorRatio);
  }, [editorRatio]);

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
    applyEditorRatio(Math.min(.72, Math.max(.28, editorRatio + direction * .02)));
  };

  const workspaceStyle = {
    "--workspace-editor-size": editorWidth === null ? `${editorRatio}fr` : `${editorWidth}px`,
  } as CSSProperties;

  if (isEmailVerificationRequired) {
    return <Navigate replace to="/verify-email" />;
  }

  if (authStatus === "loading" || (isAuthenticated && workspaceLoadState !== "ready" && workspaceLoadState !== "error")) {
    return (
      <main className="workspace-loading-state" aria-live="polite" aria-busy="true">
        <span className="workspace-loading-spinner" aria-hidden="true" />
        <strong>내 기록장을 불러오는 중…</strong>
      </main>
    );
  }

  if (isAuthenticated && workspaceLoadState === "error") {
    return (
      <main className="workspace-loading-state" role="alert">
        <strong>내 기록장을 불러오지 못했습니다.</strong>
        <button type="button" onClick={() => setWorkspaceReloadKey((key) => key + 1)}>다시 시도</button>
      </main>
    );
  }

  return (
    <main ref={workspaceRef} className={`workspace-shell mobile-pane-${mobilePane} ${isResizing ? "is-resizing" : ""}`} style={workspaceStyle}>
      <div className={`workspace-mobile-tabs${selectedPageType === "MEMO" || selectedPageType === "PDF" ? " is-two-pane" : ""}`} role="tablist" aria-label="기록장 화면">
        <button type="button" role="tab" aria-selected={mobilePane === "pages"} onClick={() => setMobilePane("pages")}>페이지</button>
        {selectedPageType !== "PDF" && (
          <button type="button" role="tab" aria-selected={mobilePane === "editor"} onClick={() => setMobilePane("editor")}>
            {pageTypeName(selectedPageType)}
          </button>
        )}
        {selectedPageType !== "MEMO" && (
          <button type="button" role="tab" aria-selected={mobilePane === "preview"} onClick={() => setMobilePane("preview")}>
            {selectedPageType === "PDF" ? "PDF" : "미리보기"}
          </button>
        )}
      </div>
      <aside className="workspace-sidebar" aria-label="기록장 페이지">
        <div className={`workspace-sidebar-title ${isSearchOpen ? "is-searching" : ""}`}>
          {isSearchOpen ? (
            <>
              <span className="workspace-search-icon" aria-hidden="true">⌕</span>
              <input
                type="search"
                aria-label="페이지 검색어"
                placeholder="페이지 검색"
                value={searchQuery}
                autoFocus
                onChange={(event) => setSearchQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== "Escape") return;
                  setIsSearchOpen(false);
                  setSearchQuery("");
                  setSearchResults([]);
                }}
              />
              <button type="button" aria-label="검색 닫기" onClick={() => {
                setIsSearchOpen(false);
                setSearchQuery("");
                setSearchResults([]);
              }}>×</button>
            </>
          ) : (
            <>
              <strong>내 기록장</strong>
              {isAuthenticated && sidebarView === "pages" && !isPageSelecting && (
                <button type="button" aria-label="페이지 검색" onClick={() => setIsSearchOpen(true)}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" />
                    <path d="m16 16 4 4" />
                  </svg>
                </button>
              )}
            </>
          )}
        </div>

        <div className="workspace-pages-heading">
          <span>{sidebarView === "trash" ? "휴지통" : hasSearchQuery ? `검색 결과 ${searchResults.length}` : "페이지"}</span>
          {hasSearchQuery ? null : sidebarView === "trash" ? (
            <button type="button" aria-label="페이지 목록으로 돌아가기" onClick={() => {
              trashContentRequestId.current += 1;
              setSidebarView("pages");
              setSelectedTrashedPageId(null);
              if (selectedPage) void selectPage(selectedPage);
            }}>←</button>
          ) : isAuthenticated ? (
            <div className="workspace-pages-controls">
              <button
                type="button"
                className="workspace-root-page-select"
                aria-label="페이지 선택"
                data-tooltip="페이지 선택"
                disabled={pages.length === 0 || isPageSelecting}
                onClick={() => {
                  setIsSearchOpen(false);
                  setOpenPageMenuId(null);
                  setSelectedPageIds(new Set());
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="3" />
                  <path d="m7 12 3 3 7-7" />
                </svg>
              </button>
              <button
                type="button"
                className="workspace-root-page-add"
                aria-label="새 페이지 추가"
                data-tooltip="페이지 추가"
                disabled={isPageSelecting}
                onClick={() => void addPage()}
              >{ADD_PAGE_ICON}</button>
            </div>
          ) : (
            <Link
              to="/login"
              className="workspace-root-page-add"
              aria-label="새 페이지 추가"
              data-tooltip="페이지 추가"
              onClick={(event) => {
                event.preventDefault();
                void requestConfirmation({
                  title: "로그인이 필요합니다",
                  message: "페이지를 추가하고 기기 간에 동기화하려면 로그인이 필요합니다.",
                  details: (
                    <div className="workspace-login-page-types" aria-label="로그인 후 생성 가능한 페이지 유형">
                      {PAGE_TYPE_OPTIONS.map((pageType) => (
                        <span key={pageType}>
                          <PageTypeIcon pageType={pageType} className="workspace-login-page-type-icon" />
                          <strong>{pageTypeName(pageType)}</strong>
                        </span>
                      ))}
                    </div>
                  ),
                  confirmLabel: "로그인",
                }).then((confirmed) => {
                  if (confirmed) navigate("/login");
                });
              }}
            >{ADD_PAGE_ICON}</Link>
          )}
        </div>

        {isAuthenticated && isSearchOpen && hasSearchQuery ? (
          <div className="workspace-page-list workspace-search-results" role="region" aria-label="페이지 검색 결과">
            {searchState === "loading" ? (
              <p className="workspace-empty-pages">페이지를 검색하는 중…</p>
            ) : searchState === "error" ? (
              <p className="workspace-empty-pages">페이지를 검색하지 못했습니다.</p>
            ) : searchResults.length === 0 ? (
              <p className="workspace-empty-pages">일치하는 페이지가 없습니다.</p>
            ) : searchResults.map((page) => (
              <button
                className={`workspace-page-item workspace-search-result ${page.id === selectedPageId ? "is-active" : ""}`}
                type="button"
                key={page.id}
                onMouseEnter={() => prefetchPageContent(page)}
                onClick={() => void selectPage(page)}
              >
                <span className="workspace-page-icon"><PageTypeIcon pageType={page.type} className="workspace-page-type-icon" accessible /></span>
                <span><strong>{page.title}</strong><small>{getPagePath(page)}</small></span>
              </button>
            ))}
          </div>
        ) : isAuthenticated && sidebarView === "trash" ? (
          <div className="workspace-page-list workspace-trash-list" role="region" aria-label="휴지통 목록">
            <p className="workspace-trash-notice">휴지통의 페이지는 30일 후 영구 삭제됩니다.</p>
            {trashLoadState === "loading" && <p className="workspace-empty-pages">휴지통을 불러오는 중…</p>}
            {trashLoadState === "error" && <button type="button" onClick={() => void openTrash()}>다시 시도</button>}
            {trashLoadState === "ready" && trashedPages.length === 0 && (
              <p className="workspace-empty-pages">휴지통이 비어 있습니다.</p>
            )}
            {trashTree}
          </div>
        ) : isAuthenticated ? (
          <div className="workspace-page-list" role="region" aria-label="페이지 목록">
            {pages.length > 0 ? pageTree : (
              <p className="workspace-empty-pages">아직 페이지가 없습니다.<br />+ 버튼으로 첫 페이지를 만들어보세요.</p>
            )}
          </div>
        ) : (
          <button className="workspace-page-item is-active" type="button" aria-label={title} onClick={() => setMobilePane("editor")}>
            <span className="workspace-page-icon"><PageTypeIcon pageType="MARKDOWN" className="workspace-page-type-icon" accessible /></span>
            <span>{title}</span>
          </button>
        )}

        {!isAuthenticated && isGuestInfoOpen && (
          <section className="workspace-guest-card" aria-label="임시 페이지 안내">
            <button type="button" aria-label="안내 닫기" onClick={() => setIsGuestInfoOpen(false)}>×</button>
            <strong>현재 브라우저에 저장 중</strong>
            <p>지금은 임시 페이지에 저장됩니다. 로그인하고 내 페이지에서 관리해 보세요.</p>
            <Link to="/login">내 기록장으로 옮기기</Link>
          </section>
        )}

        {isAuthenticated && sidebarView === "pages" && isPageSelecting && (
          <div className="workspace-export-footer">
            <button type="button" className="workspace-bulk-trash" disabled={isSelectionBusy || selectedPageCount === 0} onClick={() => void moveSelectionToTrash()}>
              {isMovingSelection ? "이동 중…" : "휴지통으로 이동"}
            </button>
            <button type="button" className="workspace-bulk-export" disabled={isSelectionBusy || selectedPageCount === 0} onClick={() => void confirmPageExport()}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3v12m-5-5 5 5 5-5M5 20h14" />
              </svg>
              <span>{isExporting ? `내보내는 중 (${exportProgress}/${selectedPageCount})` : `${selectedPageCount}개 내보내기`}</span>
            </button>
            <button type="button" className="workspace-bulk-cancel" disabled={isSelectionBusy} onClick={() => setSelectedPageIds(null)}>취소</button>
          </div>
        )}
        {isAuthenticated && sidebarView === "pages" && !isPageSelecting && (
          <button type="button" className="workspace-trash-button" onClick={() => void openTrash()}>
            <span aria-hidden="true">♲</span> 휴지통
          </button>
        )}

        {!isAuthenticated && <div className="workspace-sidebar-footer">
          <span aria-hidden="true">ⓘ</span>
          브라우저 데이터를 삭제하면 임시 페이지도 사라집니다.
        </div>}
      </aside>

      <WorkspaceDocumentView
        pageType={selectedPageType}
        title={title}
        pdfUrl={pdfUrl}
        content={markdown}
        result={result}
        isConverting={isConverting}
        htmlPreviewDocument={htmlPreviewDocument}
        editableTitle={isAuthenticated && sidebarView === "pages" && selectedPage ? selectedPage.title : null}
        saveState={saveState}
        isAuthenticated={isAuthenticated}
        editorReadOnly={isAuthenticated && sidebarView === "trash"}
        editorDisabled={isAuthenticated && sidebarView === "pages" && !selectedPage}
        editorRatio={editorRatio}
        onTitleChange={(nextTitle) => setPages((current) => current.map((page) => (
          page.id === selectedPage?.id ? { ...page, title: nextTitle } : page
        )))}
        onContentChange={setMarkdown}
        onMessage={showToast}
        onDividerPointerDown={handleDividerPointerDown}
        onDividerPointerMove={handleDividerPointerMove}
        onDividerPointerUp={finishDividerResize}
        onDividerPointerCancel={finishDividerResize}
        onDividerLostPointerCapture={stopDividerResize}
        onDividerKeyDown={handleDividerKeyDown}
        onDividerReset={() => applyEditorRatio(DEFAULT_EDITOR_RATIO)}
      />
      {createDialog && (
        <div className="confirm-dialog-backdrop" role="presentation" onMouseDown={(event) => {
          if (!isCreatingPage && event.target === event.currentTarget) setCreateDialog(null);
        }}>
          <form className="page-create-dialog" role="dialog" aria-modal="true" aria-labelledby="page-create-title" onSubmit={(event) => {
            event.preventDefault();
            if (isCreatingPage) return;
            if (createMode === "batch") void submitFileImport();
            else void submitNewPage();
          }}>
            <div className="account-dialog-heading">
              <div><span>내 기록장</span><h2 id="page-create-title">새 페이지</h2></div>
              <button type="button" aria-label="닫기" disabled={isCreatingPage} onClick={() => setCreateDialog(null)}>×</button>
            </div>
            <div className="page-create-modes" role="group" aria-label="페이지 추가 방식">
              <button type="button" aria-pressed={createMode === "single"} disabled={isCreatingPage} onClick={() => setCreateMode("single")}>페이지 추가</button>
              <button type="button" aria-pressed={createMode === "batch"} disabled={isCreatingPage} onClick={() => setCreateMode("batch")}>파일 일괄 가져오기</button>
            </div>
            <div className="page-create-single" hidden={createMode !== "single"}>
            <fieldset className="page-type-cards">
              <legend>페이지 타입</legend>
              {PAGE_TYPE_OPTIONS.map((type) => (
                <label key={type} className={newPageType === type ? "is-selected" : ""}>
                  <input type="radio" name="page-type" value={type} checked={newPageType === type} onChange={() => {
                    setNewPageType(type);
                    setNewPageFile(null);
                  }} />
                  <strong>{pageTypeName(type)}</strong>
                  <small>{pageTypeDescription(type)}</small>
                </label>
              ))}
            </fieldset>
            <label className="page-create-field">제목
              <input value={newPageTitle} maxLength={200} autoFocus onChange={(event) => {
                setNewPageTitle(event.target.value);
                setNewPageTitleEdited(true);
              }} />
            </label>
            {newPageType !== "MEMO" && (
              <label className="page-create-field">{newPageType === "PDF" ? "PDF 파일 *" : "파일 가져오기 (선택)"}
                <input type="file" accept={newPageType === "MARKDOWN" ? ".md,text/markdown,text/plain" : newPageType === "HTML" ? ".html,.htm,text/html" : ".pdf,application/pdf"} onChange={(event) => {
                  const file = event.target.files?.[0] ?? null;
                  setNewPageFile(file);
                  if (file && !newPageTitleEdited) setNewPageTitle(file.name.replace(/\.[^.]+$/, ""));
                }} />
                <small>최대 {newPageType === "PDF" ? MAX_PDF_IMPORT_MB : MAX_TEXT_IMPORT_MB}MB</small>
              </label>
            )}
            </div>
            {createMode === "batch" && <div className="page-create-import">
              <small className="page-create-import-location">
                생성 위치 {createDialog.parentId === null
                  ? "내 기록장 최상위"
                  : `‘${pages.find((page) => page.id === createDialog.parentId)?.title ?? "선택한 페이지"}’ 하위`}
              </small>
              <label className="page-create-field">파일 선택
                <input className="page-create-import-input" aria-label="파일 선택" type="file" multiple accept={IMPORT_FILE_ACCEPT} disabled={isCreatingPage} onChange={(event) => {
                  const files = [...importFiles, ...Array.from(event.currentTarget.files ?? [])];
                  event.currentTarget.value = "";
                  const error = validateImportFiles(files);
                  setImportError(error);
                  if (!error) setImportFiles(files);
                }} />
                <span className="page-create-import-picker" aria-hidden="true">
                  <span>{importFiles.length ? "파일 더 선택" : "파일 고르기"}</span>
                  {importFiles.length > 0 && <small>{importFiles.length}개 선택됨</small>}
                </span>
                <small>최대 10개 · 총 {MAX_BATCH_IMPORT_MB}MB · PDF 각각 {MAX_PDF_IMPORT_MB}MB · 텍스트 각각 {MAX_TEXT_IMPORT_MB}MB</small>
              </label>
              {importFiles.length > 0 && (
                <ul className="page-create-import-files" aria-label="선택한 파일">
                  {importFiles.map((file, index) => (
                    <li key={index}>
                      <PageTypeIcon pageType={importFileType(file)} className="workspace-login-page-type-icon" accessible />
                      <span>{file.name}</span>
                      <button type="button" disabled={isCreatingPage} aria-label={`${file.name} 제외`} onClick={() => {
                        setImportFiles((current) => current.filter((_, itemIndex) => itemIndex !== index));
                        setImportError(null);
                      }}>×</button>
                    </li>
                  ))}
                </ul>
              )}
              {importError && <p role="alert">{importError}</p>}
              <div className="page-create-field">
                <span id="page-import-types">지원 페이지 타입</span>
                <div className="workspace-login-page-types" role="group" aria-labelledby="page-import-types">
                  {PAGE_TYPE_OPTIONS.map((type) => (
                    <span key={type}>
                      <PageTypeIcon pageType={type} className="workspace-login-page-type-icon" />
                      <strong>{pageTypeName(type)}</strong>
                    </span>
                  ))}
                </div>
              </div>
            </div>}
            <div className="save-dialog-actions">
              <button type="button" disabled={isCreatingPage} onClick={() => setCreateDialog(null)}>취소</button>
              <button type="submit" className="is-primary" disabled={isCreatingPage || (createMode === "batch"
                ? !importFiles.length
                : !newPageTitle.trim() || (newPageType === "PDF" && !newPageFile))}>
                {createMode === "single" ? "추가" : isCreatingPage ? `가져오는 중 (${importProgress}/${importFiles.length})` : `${importFiles.length}개 페이지 추가`}
              </button>
            </div>
          </form>
        </div>
      )}
      {toast && <div className="toast">{toast}</div>}
      {confirmationDialog}
    </main>
  );
}
