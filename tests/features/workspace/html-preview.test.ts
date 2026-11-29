import { describe, expect, it } from "vitest";

import { buildHtmlPreviewDocument } from "../../../src/features/workspace/html-preview";

describe("buildHtmlPreviewDocument", () => {
  it("문서 내부 링크가 상위 페이지 대신 미리보기 iframe의 해시를 변경하도록 한다", () => {
    const html = buildHtmlPreviewDocument('<a href="#next">다음</a><a href="https://example.com/#next">외부</a>');
    const document = new DOMParser().parseFromString(html, "text/html");
    const links = Array.from(document.querySelectorAll("a"), (link) => link.getAttribute("href"));
    expect(links).toEqual(["about:srcdoc#next", "https://example.com/#next"]);
  });

  it("실행 모드에서는 인라인 스크립트를 허용하고 외부 이미지와 연결을 제한한다", () => {
    const html = buildHtmlPreviewDocument("<script>document.title = 'ready'</script>");
    const document = new DOMParser().parseFromString(html, "text/html");
    const policy = document.head.firstElementChild?.getAttribute("content");
    expect(policy).toContain("default-src 'none'");
    expect(policy).toContain("script-src 'unsafe-inline'");
    expect(policy).toContain("img-src data: blob:");
    expect(policy).not.toContain("https:");
  });

  it("완전한 HTML 문서를 body 안에 중첩하지 않고 CSP를 head에 삽입한다", () => {
    const result = buildHtmlPreviewDocument(`<!doctype html>
      <html lang="ko">
        <head><title>문서</title><style>body { color: red; }</style></head>
        <body><main>본문</main><script>window.alert('실행 금지')</script></body>
      </html>`);
    const document = new DOMParser().parseFromString(result, "text/html");

    expect(document.documentElement.lang).toBe("ko");
    expect(document.querySelectorAll("html")).toHaveLength(1);
    expect(document.querySelectorAll("body")).toHaveLength(1);
    expect(document.body.querySelector("main")?.textContent).toBe("본문");
    expect(document.head.firstElementChild?.getAttribute("http-equiv")).toBe("Content-Security-Policy");
    expect(document.head.firstElementChild?.nextElementSibling?.textContent).toContain('Object.defineProperty(window, "localStorage"');
    expect(document.head.firstElementChild?.getAttribute("content")).toContain("default-src 'none'");
  });

  it("HTML 조각을 미리보기 문서의 body로 구성한다", () => {
    const result = buildHtmlPreviewDocument("<section><h1>조각</h1></section>");
    const document = new DOMParser().parseFromString(result, "text/html");

    expect(document.body.innerHTML).toBe("<section><h1>조각</h1></section>");
    expect(document.head.querySelector('meta[http-equiv="Content-Security-Policy"]')).not.toBeNull();
  });
});
