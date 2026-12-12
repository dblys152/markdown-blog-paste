import { Blob as NodeBlob } from "node:buffer";
import { strFromU8, unzipSync } from "fflate";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getWorkspacePage, getWorkspacePdfBlob, type WorkspacePageListItem } from "../../../src/features/workspace/api";
import { exportWorkspacePages } from "../../../src/features/workspace/page-export";

vi.mock("../../../src/features/workspace/api", () => ({
  getWorkspacePage: vi.fn(),
  getWorkspacePdfBlob: vi.fn(),
}));

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("exportWorkspacePages", () => {
  const parent = { id: "1", owner_id: "1", parent_id: null, sort_order: 0, title: "폴더" };
  const memo: WorkspacePageListItem = { ...parent, id: "2", parent_id: "1", title: "../메모", type: "MEMO" };
  const pdf: WorkspacePageListItem = { ...memo, id: "3", title: "원본", type: "PDF" };

  function captureDownload() {
    vi.stubGlobal("Blob", NodeBlob);
    vi.stubGlobal("URL", { createObjectURL: vi.fn(() => "blob:download"), revokeObjectURL: vi.fn() });
    vi.spyOn(window, "setTimeout").mockImplementation(() => 0);
    return vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  }

  it("선택한 파일 하나를 원본 그대로 다운로드한다", async () => {
    const click = captureDownload();
    vi.mocked(getWorkspacePage).mockResolvedValue({ ...memo, contents: "메모 원문" });
    await exportWorkspacePages([parent, memo], new Set(["2"]), vi.fn());
    expect(click.mock.contexts[0].download).toBe(".._메모.txt");
    const [blob] = vi.mocked(URL.createObjectURL).mock.calls[0];
    expect(await (blob as Blob).text()).toBe("메모 원문");
  });

  it("선택한 페이지의 계층과 원본 바이트를 ZIP에 보존하고 이름 충돌을 해결한다", async () => {
    const click = captureDownload();
    const duplicate = { ...memo, id: "4" };
    vi.mocked(getWorkspacePage)
      .mockResolvedValueOnce({ ...memo, contents: "첫 번째" })
      .mockResolvedValueOnce({ ...duplicate, contents: "두 번째" });
    vi.mocked(getWorkspacePdfBlob).mockResolvedValue(new Blob(["%PDF-example"]));
    const progress = vi.fn();

    await exportWorkspacePages([parent, memo, pdf, duplicate], new Set(["2", "3", "4"]), progress);

    expect(click.mock.contexts[0].download).toBe("내 기록장.zip");
    expect(getWorkspacePdfBlob).toHaveBeenCalledWith("/workspace/pages/3/pdf/content");
    expect(progress.mock.calls).toEqual([[1], [2], [3]]);
    const [blob] = vi.mocked(URL.createObjectURL).mock.calls[0];
    const files = unzipSync(new Uint8Array(await (blob as Blob).arrayBuffer()));
    expect(Object.fromEntries(Object.entries(files).map(([path, bytes]) => [path, strFromU8(bytes)]))).toEqual({
      "폴더/.._메모.txt": "첫 번째",
      "폴더/원본.pdf": "%PDF-example",
      "폴더/.._메모 (2).txt": "두 번째",
    });
  });
});
