export const BASE_CSS = `
:root {
  --section-scroll-offset: 24px;
}

html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  background: #fff;
  color: #222;
  font-family: -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
}

.document-layout {
  max-width: 800px;
  margin: 40px auto;
  padding: 0 20px;
}

.document-content {
  min-width: 0;
}

${createScopedContentCss(".document-content")}

.document-content h1,
.document-content h2,
.document-content h3 {
  scroll-margin-top: var(--section-scroll-offset);
}

.floating-section-nav {
  position: fixed;
  top: 50%;
  right: 24px;
  z-index: 20;
  display: grid;
  justify-items: end;
  transform: translateY(-50%);
}

.floating-section-nav-bars {
  display: grid;
  gap: 8px;
  justify-items: end;
  padding: 8px 0;
}

.floating-section-nav-bar {
  display: block;
  width: 20px;
  height: 3px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: #c7cdd5;
  opacity: 0.75;
  cursor: pointer;
  transition: width 140ms ease, background 140ms ease, opacity 140ms ease;
}

.floating-section-nav-bar.toc-level-3 {
  width: 13px;
}

.floating-section-nav-bar:hover,
.floating-section-nav-bar.is-active {
  width: 28px;
  background: #111827;
  opacity: 1;
}

.floating-section-nav-panel {
  position: absolute;
  top: 50%;
  right: 0;
  width: min(260px, calc(100vw - 96px));
  max-height: min(420px, calc(100vh - 48px));
  overflow: auto;
  padding: 14px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.98);
  box-shadow: 0 18px 42px rgba(15, 23, 42, 0.16);
  opacity: 0;
  pointer-events: none;
  transform: translateY(-50%) translateX(8px);
  transition: opacity 140ms ease, transform 140ms ease;
}

.floating-section-nav:hover .floating-section-nav-panel,
.floating-section-nav:focus-within .floating-section-nav-panel {
  opacity: 1;
  pointer-events: auto;
  transform: translateY(-50%) translateX(0);
}

.floating-section-nav-title {
  margin-bottom: 10px;
  color: #111827;
  font-size: 13px;
  font-weight: 800;
  line-height: 1.3;
}

.floating-section-nav-list {
  display: grid;
  gap: 5px;
}

.floating-section-nav-link {
  display: block;
  padding: 5px 6px;
  border-radius: 6px;
  color: #5d6673;
  font-size: 13px;
  line-height: 1.35;
  text-decoration: none;
  transition: background 140ms ease, color 140ms ease;
}

.floating-section-nav-link:hover,
.floating-section-nav-link.is-active {
  background: #f3f4f6;
  color: #111827;
}

.floating-section-nav-link.toc-level-3 {
  padding-left: 18px;
  font-size: 12px;
}

@media (max-width: 640px) {
  .floating-section-nav {
    display: none;
  }
}

${createBrowserPrintCss()}
`.trim();

export type ContentStyleMode = "screen" | "print";

export function createScopedContentCss(scope: string, mode: ContentStyleMode = "screen"): string {
  return `
${createContentRootCss(scope)}

${createContentCss(scope)}

${mode === "print" ? createPrintContentCss(scope) : ""}
`.trim();
}

export function createBrowserPrintCss(): string {
  return `
@page {
  size: A4 portrait;
  margin: 14mm;
}

@media print {
  html,
  body {
    margin: 0;
    padding: 0;
    background: #fff;
  }

  .document-layout {
    max-width: none;
    margin: 0;
    padding: 0;
  }

  .floating-section-nav {
    display: none;
  }

${indentCss(createScopedContentCss(".document-content", "print"), 2)}

  .document-content h1,
  .document-content h2,
  .document-content h3 {
    line-height: 1.4 !important;
  }

  .document-content h1 {
    margin: 0 0 12pt !important;
    font-size: 18pt !important;
  }

  .document-content h2 {
    margin: 18pt 0 8pt !important;
    font-size: 13pt !important;
  }

  .document-content h3 {
    margin: 14pt 0 6pt !important;
    font-size: 11pt !important;
  }

  .document-content table {
    margin: 10pt 0 !important;
    font-size: 8.5pt !important;
  }

  .document-content th,
  .document-content td {
    padding: 4pt 5pt !important;
    line-height: 1.4 !important;
  }
}
`.trim();
}

function createContentRootCss(
  selector: string,
  layout: { maxWidth?: string; margin?: string; padding?: string } = {},
): string {
  const layoutRules = [
    layout.maxWidth ? `  max-width: ${layout.maxWidth};` : "",
    layout.margin ? `  margin: ${layout.margin};` : "",
    layout.padding ? `  padding: ${layout.padding};` : "",
  ].filter(Boolean);

  return `
${selector} {
  font-family: -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
  line-height: 1.9;
  font-size: 16px;
  color: #222;
  background: #fff;
${layoutRules.join("\n")}
}
`.trim();
}

function createContentCss(scope = ""): string {
  const selector = (value: string) => scopeSelectors(scope, value);

  return `
${selector("h1")} {
  font-size: 28px;
  margin-top: 44px;
  margin-bottom: 24px;
  line-height: 1.4;
}

${selector("h2")} {
  font-size: 24px;
  margin-top: 44px;
  margin-bottom: 20px;
  line-height: 1.4;
}

${selector("h3")} {
  font-size: 19px;
  margin-top: 36px;
  margin-bottom: 16px;
  line-height: 1.5;
}

${selector("p")} {
  margin: 16px 0;
  line-height: 1.9;
}

${selector("ul, ol")} {
  margin: 16px 0;
  padding-left: 28px;
}

${selector("li")} {
  margin: 8px 0;
  line-height: 1.8;
}

${selector("blockquote")} {
  margin: 24px 0;
  padding: 14px 18px;
  border-left: 4px solid #d1d5db;
  background: #f9fafb;
  color: #555;
}

${selector("pre")} {
  display: block;
  background: #f8f9fa;
  color: #111827;
  padding: 18px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  overflow-x: auto;
  line-height: 1.75;
  font-size: 15px;
  white-space: pre;
  margin: 24px 0;
}

${selector("pre code")} {
  display: block;
  background: transparent;
  color: #111827;
  font-family: Consolas, Monaco, "Courier New", monospace;
  font-size: 15px;
  line-height: 1.75;
  white-space: pre;
}

${selector(".mermaid-diagram")} {
  display: flex;
  justify-content: center;
  margin: 24px 0;
  overflow-x: auto;
}

${selector(".mermaid-diagram svg")} {
  display: block;
  max-width: 100%;
  height: auto;
}

${selector(".mermaid-diagram.is-loading")} {
  min-height: 180px;
  border-radius: 10px;
  background: linear-gradient(100deg, #f4f5f7 30%, #fafafa 50%, #f4f5f7 70%);
  background-size: 220% 100%;
  animation: mermaid-placeholder 1.4s ease-in-out infinite;
}

@keyframes mermaid-placeholder {
  from { background-position: 100% 0; }
  to { background-position: -100% 0; }
}

${selector("pre.mermaid-error")} {
  border-color: #ef4444;
}

${selector("code")} {
  font-family: Consolas, Monaco, "Courier New", monospace;
}

${selector("p code, li code, td code, th code")} {
  background: #f3f4f6;
  color: #d6336c;
  padding: 2px 5px;
  border-radius: 4px;
  font-size: 0.9em;
  line-height: inherit;
  overflow-wrap: anywhere;
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
}

${selector("table")} {
  border-collapse: collapse;
  width: 100%;
  margin: 24px 0;
  font-size: 15px;
}

${selector("th, td")} {
  border: 1px solid #ddd;
  padding: 10px 12px;
  line-height: 1.7;
}

${selector("th")} {
  background: #f5f5f5;
  font-weight: 700;
}

${selector("hr")} {
  border: 0;
  border-top: 1px solid #e5e7eb;
  margin: 36px 0;
}

${selector(".editor-spacer")} {
  font-size: 16px;
  line-height: 1.4;
  margin: 0;
}

${selector("img")} {
  max-width: 100%;
}
`.trim();
}

function createPrintContentCss(scope: string): string {
  const selector = (value: string) => scopeSelectors(scope, value);

  return `
${scope} {
  color: #20242b;
  font-size: 10pt;
  line-height: 1.55;
  print-color-adjust: exact;
  -webkit-print-color-adjust: exact;
}

${selector("h1")} {
  margin: 0 0 12pt;
  font-size: 18pt;
}

${selector("h2")} {
  margin: 18pt 0 8pt;
  font-size: 13pt;
}

${selector("h3")} {
  margin: 14pt 0 6pt;
  font-size: 11pt;
}

${selector("h1, h2, h3")} {
  break-after: avoid-page;
  page-break-after: avoid;
}

${selector("p, ul, ol")} {
  margin-block: 8pt;
}

${selector("p, li")} {
  orphans: 3;
  widows: 3;
}

${selector("table")} {
  margin: 10pt 0;
  font-size: 8.5pt;
}

${selector("thead")} {
  display: table-header-group;
}

${selector("tr, pre, blockquote, img")} {
  break-inside: avoid-page;
  page-break-inside: avoid;
}

${selector("th, td")} {
  padding: 4pt 5pt;
  line-height: 1.4;
}

${selector("pre, pre code")} {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

${selector("a")} {
  color: inherit;
  text-decoration: underline;
}
`.trim();
}

function scopeSelectors(scope: string, selectors: string): string {
  return selectors
    .split(",")
    .map((selector) => `${scope ? `${scope} ` : ""}${selector.trim()}`)
    .join(",\n");
}

function indentCss(css: string, spaces: number): string {
  const indentation = " ".repeat(spaces);
  return css.split("\n").map((line) => line ? `${indentation}${line}` : line).join("\n");
}

export const APP_CSS = `
:root {
  color: #111827;
  background: #f6f7f9;
  font-family: Inter, -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

* {
  box-sizing: border-box;
}

html,
body,
#app {
  min-height: 100%;
}

body {
  margin: 0;
}

button,
input,
select,
textarea {
  font: inherit;
}

button {
  border: 0;
}

.converter-page {
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background: #fff;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 28px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
}

.brand-mark-button {
  display: inline-flex;
  width: 46px;
  height: 46px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  cursor: pointer;
}

.brand-mark {
  display: block;
  width: 46px;
  height: 46px;
  border-radius: 8px;
  box-shadow: 0 12px 26px rgba(17, 18, 19, 0.18);
}

.brand h1 {
  margin: 0;
  font-size: 28px;
  line-height: 1.1;
  letter-spacing: 0;
}

.brand-title-button {
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font: inherit;
}

.brand p {
  margin: 7px 0 0;
  color: #5d6673;
  font-size: 14px;
}

.top-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.icon-button,
.secondary-button,
.primary-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 40px;
  border-radius: 8px;
  border: 1px solid #d8dde5;
  background: #fff;
  color: #111827;
  cursor: pointer;
  transition: border-color 140ms ease, box-shadow 140ms ease, background 140ms ease, transform 140ms ease;
}

.secondary-button,
.primary-button {
  width: 100%;
  padding: 0 16px;
  font-weight: 700;
}

.primary-button {
  border-color: #111213;
  background: #111213;
  color: #fff;
}

.icon-button {
  width: 40px;
  color: #0f1115;
  text-decoration: none;
}

.button-small {
  width: auto;
  min-height: 34px;
  padding: 0 12px;
  font-size: 13px;
}

button:hover {
  border-color: #aeb7c6;
  box-shadow: none;
}

button:active {
  transform: translateY(1px);
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
  box-shadow: none;
}

.layout {
  display: grid;
  grid-template-columns: 360px minmax(0, 1fr);
  align-items: stretch;
  height: 100%;
  min-height: 0;
  overflow: hidden;
}

.converter-main {
  display: grid;
  --converter-editor-size: .48fr;
  grid-template-columns: minmax(280px, var(--converter-editor-size)) 14px minmax(320px, 1fr);
  grid-template-rows: minmax(0, 1fr);
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: #fff;
}

.converter-main .workspace-editor,
.converter-main .workspace-preview {
  grid-template-rows: 54px minmax(0, 1fr) 36px;
}

.converter-main.is-resizing {
  cursor: col-resize;
  user-select: none;
}

.converter-main.is-resizing .workspace-divider span {
  border-color: #3f5bea;
  color: #2949df;
  box-shadow: 0 2px 12px rgba(63, 91, 234, 0.2);
}

.panel {
  border: 1px solid #dfe4ea;
  border-radius: 0;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: none;
}

.settings-panel {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  min-height: 0;
  overflow: hidden;
  padding: 0;
  border-width: 0 1px 0 0;
}

.panel h2 {
  display: flex;
  min-height: 54px;
  margin: 0;
  padding: 0 24px;
  align-items: center;
  border-bottom: 1px solid #dfe4ea;
  font-size: 16px;
  line-height: 1.2;
}

.settings-reset-button {
  margin-left: auto;
  padding: 6px 8px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #667085;
  font-size: 12px;
  font-weight: 750;
  cursor: pointer;
}

.settings-reset-button:hover {
  border-color: transparent;
  background: #f0f2f6;
  color: #344054;
  box-shadow: none;
}

.settings-scroll {
  min-height: 0;
  padding: 22px 24px;
  overflow-y: auto;
}

.section {
  padding-bottom: 24px;
  margin-bottom: 24px;
  border-bottom: 1px solid #dfe4ea;
}

.section:last-child {
  padding-bottom: 0;
  margin-bottom: 0;
  border-bottom: 0;
}

.section-title {
  margin: 0 0 14px;
  font-size: 16px;
  font-weight: 800;
}

.dropzone {
  display: grid;
  place-items: center;
  min-height: 148px;
  padding: 20px;
  border: 1px dashed #bfc7d4;
  border-radius: 8px;
  background: #fafbfc;
  cursor: pointer;
  text-align: center;
  transition: border-color 140ms ease, background 140ms ease;
}

.dropzone.is-dragging {
  border-color: #111213;
  background: #eef2f6;
}

.dropzone p {
  margin: 14px 0 5px;
  color: #374151;
  font-size: 14px;
  font-weight: 700;
}

.dropzone small {
  color: #7b8494;
  font-size: 12px;
}

.file-input {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
}

.file-chip {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  gap: 12px;
  align-items: center;
  margin-top: 14px;
  padding: 11px 12px;
  border: 1px solid #d8dde6;
  border-radius: 7px;
  background: #fff;
  color: #111827;
  font-size: 13px;
}

.file-name {
  display: inline-flex;
  align-items: center;
  min-width: 0;
  gap: 8px;
}

.file-name span:last-child {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.success-dot {
  width: 13px;
  height: 13px;
  border-radius: 999px;
  background: #22c55e;
  box-shadow: inset 0 0 0 3px rgba(255, 255, 255, 0.65);
}

.remove-file {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: transparent;
  color: #4b5563;
}

.mode-list {
  display: grid;
  gap: 14px;
}

.mode-option {
  display: grid;
  grid-template-columns: 20px 1fr;
  gap: 10px;
  align-items: start;
  cursor: pointer;
}

.mode-option input {
  width: 18px;
  height: 18px;
  margin: 1px 0 0;
  accent-color: #111213;
}

.mode-option strong {
  display: block;
  margin-bottom: 5px;
  font-size: 14px;
}

.mode-option span {
  color: #5d6673;
  font-size: 13px;
  line-height: 1.55;
}

.conversion-options {
  display: grid;
  gap: 15px;
}

.conversion-options .section-title { margin-bottom: 0; }

.conversion-options label {
  display: grid;
  grid-template-columns: 18px minmax(0, 1fr);
  gap: 10px;
  align-items: start;
  cursor: pointer;
}

.conversion-options input {
  width: 17px;
  height: 17px;
  margin: 1px 0 0;
  accent-color: #3f5bea;
}

.conversion-options span { display: grid; gap: 4px; }
.conversion-options strong { color: #344054; font-size: 13px; }

.action-stack {
  display: grid;
  gap: 10px;
}

.tip {
  margin-top: 24px;
  padding: 16px;
  border: 1px solid #f1d889;
  border-radius: 8px;
  background: #fff9e8;
  color: #765a13;
  font-size: 13px;
  line-height: 1.65;
}

.tip-title {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 6px;
  color: #b7791f;
}

.tip p {
  margin: 0;
}

.preview-panel {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  min-height: 0;
  overflow: hidden;
  border: 0;
}

.converter-mobile-tabs {
  display: none;
}

.preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  min-height: 54px;
  padding: 0 24px;
  border-bottom: 1px solid #dfe4ea;
}

.preview-tabs {
  display: flex;
  align-self: stretch;
  gap: 4px;
}

.preview-tabs button {
  position: relative;
  padding: 0 12px;
  border: 0;
  background: transparent;
  color: #667085;
  font-size: 14px;
  font-weight: 750;
  cursor: pointer;
}

.preview-tabs button:hover,
.preview-tabs button:active {
  border-color: transparent;
  background: transparent;
  color: #344054;
  box-shadow: none;
  transform: none;
}

.preview-tabs button[aria-selected="true"]:hover {
  color: #2949df;
}

.preview-tabs button:first-child {
  padding-left: 0;
}

.preview-tabs button:first-child[aria-selected="true"]::after {
  left: 0;
}

.preview-tabs button[aria-selected="true"] {
  color: #2949df;
}

.preview-tabs button[aria-selected="true"]::after {
  position: absolute;
  right: 7px;
  bottom: 0;
  left: 7px;
  height: 3px;
  border-radius: 3px 3px 0 0;
  background: #3f5bea;
  content: "";
}

.preview-controls {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #374151;
  font-size: 14px;
}

.preview-controls label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.preview-controls select {
  min-width: 148px;
  height: 36px;
  padding: 0 36px 0 12px;
  border: 1px solid #d8dde5;
  border-radius: 8px;
  background: #fff;
  color: #111827;
}

.preview-wrap {
  min-height: 0;
  margin: 0;
  background: #fff;
  overflow: hidden;
}

.markdown-source {
  height: 100%;
  margin: 0;
  padding: 28px 32px;
  overflow: auto;
  background: #fbfcfe;
  color: #263044;
  font: 13px/1.75 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  white-space: pre-wrap;
  word-break: break-word;
}

.preview-frame {
  width: 100%;
  height: 100%;
  min-height: 0;
  border: 0;
  background: #fff;
}

.toast {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 10;
  max-width: min(360px, calc(100vw - 48px));
  padding: 12px 14px;
  border-radius: 8px;
  background: #111213;
  color: #fff;
  font-size: 14px;
  box-shadow: 0 16px 32px rgba(15, 23, 42, 0.22);
}

.empty-state {
  display: grid;
  place-items: center;
  min-height: 360px;
  color: #6b7280;
  text-align: center;
}

@media (max-width: 1180px) {
  .layout {
    grid-template-columns: 280px minmax(0, 1fr);
  }

  .converter-main {
    grid-template-columns: minmax(240px, var(--converter-editor-size)) 14px minmax(280px, 1fr);
  }
}

@media (max-width: 920px) {
  .converter-page {
    padding: 18px;
  }

  .topbar {
    align-items: flex-start;
  }

  .converter-mobile-tabs {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    margin-bottom: 10px;
    padding: 3px;
    border: 1px solid #dfe3eb;
    border-radius: 9px;
    background: #f1f3f6;
  }

  .converter-mobile-tabs button {
    min-height: 38px;
    border: 0;
    border-radius: 7px;
    background: transparent;
    color: #667085;
    font-size: 13px;
    font-weight: 800;
  }

  .converter-mobile-tabs button[aria-selected="true"] {
    background: #fff;
    color: #2949df;
    box-shadow: 0 1px 4px rgba(15, 23, 42, .1);
  }

  .layout.mobile-section-settings .converter-main,
  .layout.mobile-section-editor .settings-panel,
  .layout.mobile-section-preview .settings-panel {
    display: none;
  }

  .layout {
    display: block;
    height: calc(100% - 56px);
    min-height: 0;
    overflow: hidden;
  }

  .converter-main,
  .settings-panel {
    height: 100%;
    min-height: 0;
  }

  .layout.mobile-section-editor .converter-main,
  .layout.mobile-section-preview .converter-main {
    display: grid;
    grid-template-columns: 1fr;
    grid-template-rows: minmax(0, 1fr);
  }

  .layout.mobile-section-editor .workspace-editor,
  .layout.mobile-section-preview .workspace-preview {
    display: grid;
    height: 100%;
    min-height: 0;
    border-right: 0;
  }

  .layout.mobile-section-editor .workspace-preview,
  .layout.mobile-section-editor .workspace-divider,
  .layout.mobile-section-preview .workspace-editor,
  .layout.mobile-section-preview .workspace-divider {
    display: none;
  }

  .settings-panel {
    padding: 0;
  }
}

@media (max-width: 620px) {
  .converter-page {
    padding: 12px;
  }

  .topbar {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: start;
    gap: 12px;
    margin-bottom: 16px;
  }

  .brand {
    align-items: flex-start;
  }

  .brand h1 {
    font-size: 24px;
  }

  .top-actions {
    gap: 8px;
    justify-content: flex-end;
  }

  .layout {
    gap: 16px;
  }

  .panel h2,
  .preview-header {
    min-height: 54px;
    padding-inline: 24px;
  }

  .settings-scroll {
    padding: 18px;
  }

  .preview-header {
    gap: 6px;
  }

  .preview-tabs {
    min-width: 0;
    gap: 0;
  }

  .preview-tabs button {
    padding: 0 7px;
    font-size: 12px;
    white-space: nowrap;
  }

  .preview-header .document-actions {
    gap: 4px;
  }

  .preview-header .document-actions > button,
  .preview-header .document-export > button {
    width: 34px;
    min-height: 34px;
    padding: 0;
    justify-content: center;
  }

  .preview-header .document-actions > button > span:last-child,
  .preview-header .document-export > button > span:last-child,
  .preview-header .document-save-button > span {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
  }

  .preview-controls {
    flex-shrink: 0;
    gap: 6px;
    font-size: 12px;
  }

  .preview-controls label {
    gap: 5px;
  }

  .preview-controls label span {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
  }

  .preview-controls select {
    min-width: 78px;
    height: 32px;
    padding: 0 26px 0 8px;
  }

  .preview-controls {
    justify-content: space-between;
  }

  .converter-actionbar {
    justify-content: stretch;
  }

  .converter-actionbar button {
    flex: 1 1 calc(50% - 6px);
    justify-content: center;
  }
}
`;
