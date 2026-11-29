const HTML_PREVIEW_CSP = [
  "default-src 'none'",
  "img-src data: blob:",
  "style-src 'unsafe-inline'",
  "font-src data:",
  "script-src 'unsafe-inline'",
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");

const PREVIEW_STORAGE_SCRIPT = `
(() => {
  const values = new Map();
  const storage = {
    get length() { return values.size; },
    key(index) { return Array.from(values.keys())[index >>> 0] ?? null; },
    getItem(key) { return values.get(String(key)) ?? null; },
    setItem(key, value) { values.set(String(key), String(value)); },
    removeItem(key) { values.delete(String(key)); },
    clear() { values.clear(); },
  };
  Object.defineProperty(window, "localStorage", {
    value: new Proxy(storage, {
      get(target, key, receiver) {
        return Reflect.has(target, key) ? Reflect.get(target, key, receiver) : values.get(key);
      },
      set(target, key, value) {
        storage.setItem(key, value);
        return true;
      },
      deleteProperty(target, key) {
        storage.removeItem(key);
        return true;
      },
    }),
  });
})();
`;

export function buildHtmlPreviewDocument(source: string): string {
  const document = new DOMParser().parseFromString(source, "text/html");
  const policy = document.createElement("meta");
  policy.httpEquiv = "Content-Security-Policy";
  policy.content = HTML_PREVIEW_CSP;
  const storage = document.createElement("script");
  storage.textContent = PREVIEW_STORAGE_SCRIPT;
  document.head.prepend(policy, storage);
  for (const link of document.querySelectorAll('a[href^="#"], area[href^="#"]')) {
    // srcdoc의 상대 URL은 상위 페이지 주소를 기준으로 해석된다.
    link.setAttribute("href", `about:srcdoc${link.getAttribute("href")}`);
  }
  return `<!doctype html>\n${document.documentElement.outerHTML}`;
}
