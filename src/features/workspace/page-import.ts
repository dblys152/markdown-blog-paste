import { createPdfWorkspacePage, createWorkspacePage, type PageType } from "./api";

export const MIB = 1024 * 1024;
export const MAX_PDF_IMPORT_MB = 20;
export const MAX_TEXT_IMPORT_MB = 5;
export const MAX_BATCH_IMPORT_MB = 50;
const FILE_TYPES = new Map<string, PageType>([
  ["md", "MARKDOWN"], ["txt", "MEMO"], ["html", "HTML"], ["htm", "HTML"], ["pdf", "PDF"],
]);

export const IMPORT_FILE_ACCEPT = [...FILE_TYPES.keys()].map((extension) => `.${extension}`).join(",");

export function importFileType(file: File) {
  return FILE_TYPES.get(file.name.match(/\.([^.]+)$/)?.[1].toLowerCase() ?? "");
}

export function validateImportFiles(files: readonly File[]): string | null {
  if (files.length > 10) return "파일은 한 번에 최대 10개까지 가져올 수 있습니다.";
  if (files.reduce((total, file) => total + file.size, 0) > MAX_BATCH_IMPORT_MB * MIB) {
    return `전체 파일 크기는 최대 ${MAX_BATCH_IMPORT_MB}MB입니다.`;
  }
  for (const file of files) {
    const type = importFileType(file);
    if (!type) return `‘${file.name}’은 지원하지 않는 형식입니다.`;
    const maxMb = type === "PDF" ? MAX_PDF_IMPORT_MB : MAX_TEXT_IMPORT_MB;
    if (file.size > maxMb * MIB) return `‘${file.name}’의 파일 크기는 최대 ${maxMb}MB입니다.`;
  }
  return null;
}

export async function importWorkspaceFile(file: File, parentId: string | null) {
  const type = importFileType(file);
  if (!type) throw new Error("지원하지 않는 파일 형식입니다.");
  const title = Array.from(file.name.replace(/\.[^.]+$/, "").trim() || file.name).slice(0, 200).join("");
  return type === "PDF"
    ? createPdfWorkspacePage({ title, file, parent_id: parentId })
    : createWorkspacePage({ title, content: await file.text(), parent_id: parentId, type });
}
