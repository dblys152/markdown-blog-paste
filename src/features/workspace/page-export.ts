import { getWorkspacePage, getWorkspacePdfBlob, type PageType, type WorkspacePageListItem } from "./api";

const TEXT_FORMATS = {
  MARKDOWN: ["md", "text/markdown"],
  MEMO: ["txt", "text/plain"],
  HTML: ["html", "text/html"],
} as const satisfies Record<Exclude<PageType, "PDF">, readonly [string, string]>;

export class WorkspacePageExportError extends Error {}

function safeName(title: string): string {
  const name = title.normalize("NFC").replace(/[<>:"/\\|?*\x00-\x1f]/g, "_").trim().replace(/[. ]+$/, "");
  const shortened = Array.from(name).slice(0, 60).join("").replace(/[. ]+$/, "");
  if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(shortened)) return `_${shortened}`;
  return shortened || "제목 없음";
}

async function loadFile(page: WorkspacePageListItem): Promise<{ blob: Blob; extension: string }> {
  try {
    if (page.type === "PDF") {
      const blob = await getWorkspacePdfBlob(`/workspace/pages/${page.id}/pdf/content`);
      return { blob, extension: "pdf" };
    }
    const detail = await getWorkspacePage(page.id);
    const [extension, contentType] = TEXT_FORMATS[page.type ?? "MARKDOWN"];
    return { blob: new Blob([detail.contents ?? ""], { type: `${contentType};charset=utf-8` }), extension };
  } catch {
    throw new WorkspacePageExportError(`‘${page.title}’ 파일을 가져오지 못했습니다.`);
  }
}

export async function exportWorkspacePages(
  pages: readonly WorkspacePageListItem[],
  selectedIds: ReadonlySet<string>,
  onProgress: (completed: number) => void,
): Promise<void> {
  const selected = pages.filter((page) => selectedIds.has(page.id));
  if (selected.length === 0) return;

  if (selected.length === 1) {
    const page = selected[0];
    const { blob, extension } = await loadFile(page);
    download(blob, `${safeName(page.title)}.${extension}`);
    return;
  }

  const { zip } = await import("fflate");
  const files: Record<string, Uint8Array> = Object.create(null);
  const pagesById = new Map(pages.map((page) => [page.id, page]));
  const folders = new Map<string, string>();
  const usedPaths = new Set<string>();

  function uniquePath(parent: string, name: string, extension = ""): string {
    let path = parent + name + extension;
    for (let suffix = 2; usedPaths.has(path.toLowerCase()); suffix += 1) {
      path = `${parent}${name} (${suffix})${extension}`;
    }
    usedPaths.add(path.toLowerCase());
    return path;
  }

  function folderPath(id: string | null): string {
    const page = id === null ? undefined : pagesById.get(id);
    if (!page) return "";
    const cached = folders.get(page.id);
    if (cached !== undefined) return cached;
    const path = uniquePath(folderPath(page.parent_id), safeName(page.title)) + "/";
    folders.set(page.id, path);
    return path;
  }

  for (const [index, page] of selected.entries()) {
    const { blob, extension } = await loadFile(page);
    const path = uniquePath(folderPath(page.parent_id), safeName(page.title), `.${extension}`);
    files[path] = new Uint8Array(await blob.arrayBuffer());
    onProgress(index + 1);
  }

  const archive = await new Promise<Uint8Array<ArrayBuffer>>((resolve, reject) => {
    zip(files, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
  download(new Blob([archive], { type: "application/zip" }), "내 기록장.zip");
}

function download(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
