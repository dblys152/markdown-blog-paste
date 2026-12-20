export const APP_LAYOUT_CSS = `
.app-frame {
  display: grid;
  grid-template-rows: 68px minmax(0, 1fr);
  height: 100dvh;
  min-height: 0;
  overflow: hidden;
  background: #f7f8fa;
  color: #172033;
}

.app-header {
  position: relative;
  z-index: 40;
  display: flex;
  min-width: 0;
  align-items: stretch;
  gap: 26px;
  padding: 0 28px;
  border-bottom: 1px solid #dfe3eb;
  background: #fff;
}

.app-brand {
  display: inline-flex;
  align-items: center;
  color: #17213b;
  text-decoration: none;
}

.app-brand strong { font-size: 23px; letter-spacing: -0.04em; }

.app-top-nav {
  display: flex;
  align-items: stretch;
  gap: 18px;
}

.app-top-nav a {
  position: relative;
  display: inline-flex;
  align-items: center;
  padding: 0 8px;
  color: #303849;
  font-size: 15px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -.02em;
  text-decoration: none;
}

.app-top-nav a::after {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 3px;
  border-radius: 3px 3px 0 0;
  background: #3f5bea;
  content: "";
  opacity: 0;
}

.app-top-nav a.is-active { color: #2949df; }
.app-top-nav a.is-active::after { opacity: 1; }

.app-header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

.app-login-link {
  display: inline-flex;
  height: 38px;
  align-items: center;
  justify-content: center;
  border: 1px solid #3f5bea;
  border-radius: 7px;
  background: #3f5bea;
  color: #fff;
  text-decoration: none;
}

.app-login-link { padding: 0 16px; font-size: 13px; font-weight: 800; transition: background-color .15s, border-color .15s, color .15s, box-shadow .15s; }
.app-login-link:hover { border-color: #2949df; background: #2949df; }
.app-login-link:focus-visible { outline: 0; box-shadow: 0 0 0 3px rgba(63, 91, 234, .2); }
.app-account-menu { position: relative; }
.app-account-menu-trigger { display: flex; height: 38px; min-width: 0; align-items: center; gap: 7px; padding: 0 11px 0 7px; border: 1px solid #d6dbe5; border-radius: 7px; background: #fff; color: #475467; font: inherit; cursor: pointer; }
.app-account-menu-trigger:hover { border-color: #aeb7c6; background: #f8fafc; }
.app-account-avatar { width: 26px; height: 26px; flex: 0 0 auto; border: 1px solid #dbe3ff; border-radius: 50%; background: #f2f5ff; object-fit: cover; }
.app-user-name { max-width: 140px; overflow: hidden; color: #374151; font-size: 13px; font-weight: 800; text-overflow: ellipsis; white-space: nowrap; }
.app-account-menu-popover { position: absolute; top: calc(100% + 7px); right: 0; z-index: 60; display: grid; width: 132px; padding: 6px; border: 1px solid #dfe3eb; border-radius: 9px; background: #fff; box-shadow: 0 12px 30px rgba(15, 23, 42, .14); }
.app-account-menu-popover button { min-height: 34px; padding: 0 10px; border: 0; border-radius: 6px; background: transparent; color: #475467; font: inherit; font-size: 12px; font-weight: 750; text-align: left; cursor: pointer; }
.app-account-menu-popover button:hover { background: #f4f6f9; }
.app-account-menu-popover button.is-danger { color: #dc2626; }
.app-auth-loading { width: 18px; height: 18px; border: 2px solid #dbe1ea; border-top-color: #3f5bea; border-radius: 50%; animation: app-auth-spin .7s linear infinite; }
@keyframes app-auth-spin { to { transform: rotate(360deg); } }

.confirm-dialog-backdrop { position: fixed; z-index: 140; inset: 0; display: grid; padding: 20px; place-items: center; background: rgba(15, 23, 42, .48); }
.confirm-dialog { display: grid; width: min(100%, 420px); padding: 22px; grid-template-columns: 32px minmax(0, 1fr); column-gap: 12px; row-gap: 16px; border-radius: 11px; background: #fff; box-shadow: 0 24px 70px rgba(15, 23, 42, .25); }
.confirm-dialog-icon { display: grid; width: 32px; height: 32px; place-items: center; border-radius: 50%; background: #eef2ff; color: #3f5bea; font-size: 14px; font-weight: 900; }
.confirm-dialog.is-danger .confirm-dialog-icon { background: #fee2e2; color: #dc2626; }
.confirm-dialog-content h2 { margin: 1px 0 0; color: #111827; font-size: 16px; letter-spacing: -.02em; }
.confirm-dialog-content p { margin: 6px 0 0; color: #667085; font-size: 12px; line-height: 1.55; white-space: pre-line; }
.confirm-dialog:has(.workspace-login-page-types) .confirm-dialog-content { padding-right: 12px; }
.workspace-login-page-types { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; margin-top: 14px; }
.workspace-login-page-types > span { display: grid; min-width: 0; min-height: 58px; place-items: center; align-content: center; gap: 5px; padding: 7px 3px; border: 1px solid #e1e5ec; border-radius: 7px; background: #fafbfc; color: #475467; }
.workspace-login-page-types strong { overflow: hidden; font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }
.workspace-login-page-type-icon { width: 20px; height: 20px; color: #52657a; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; stroke-width: 1.45; }
.workspace-login-page-type-icon.is-html { color: #c35a21; }
.workspace-login-page-type-icon.is-pdf { color: #c2414b; }
.workspace-login-page-type-icon.is-memo { color: #b7791f; }
.confirm-dialog:has(.workspace-login-page-types) .confirm-dialog-actions { padding-right: 12px; }
.confirm-dialog-actions { display: flex; grid-column: 1 / -1; justify-content: flex-end; gap: 7px; }
.confirm-dialog-actions button { min-height: 36px; padding: 0 12px; border: 1px solid #d6dbe5; border-radius: 7px; background: #fff; color: #475467; font: inherit; font-size: 11px; font-weight: 800; cursor: pointer; }
.confirm-dialog-actions button.is-primary { border-color: #3f5bea; background: #3f5bea; color: #fff; }
.confirm-dialog-actions button.is-danger { border-color: #dc2626; background: #dc2626; color: #fff; }

.account-deletion-backdrop { position: fixed; z-index: 100; inset: 0; display: grid; padding: 20px; place-items: center; background: rgba(15, 23, 42, .48); }
.account-deletion-dialog, .account-management-dialog { width: min(100%, 520px); padding: 26px; border-radius: 12px; background: #fff; box-shadow: 0 24px 70px rgba(15, 23, 42, .25); }
.account-dialog-heading { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; }
.account-dialog-heading span { display: block; margin-bottom: 4px; color: #667085; font-size: 11px; font-weight: 800; }
.account-dialog-heading h2 { margin: 0; color: #111827; font-size: 21px; }
.account-dialog-heading > button { display: grid; width: 30px; height: 30px; padding: 0; place-items: center; border: 0; border-radius: 6px; background: transparent; color: #667085; font-size: 20px; cursor: pointer; }
.account-dialog-heading > button:hover { background: #f2f4f7; color: #344054; }
.account-deletion-dialog > p { margin: 12px 0 0; color: #5f6b7a; font-size: 13px; line-height: 1.65; }
.account-deletion-dialog form { display: grid; gap: 16px; margin-top: 22px; }
.account-google-deletion { display: grid; gap: 18px; margin-top: 22px; }
.account-google-verification-request { display: grid; padding: 16px; justify-items: center; border: 1px solid #e4e7ec; border-radius: 9px; background: #f9fafb; text-align: center; }
.account-google-verification-request > strong { color: #344054; font-size: 13px; }
.account-google-verification-request > p { margin: 6px 0 14px; color: #667085; font-size: 11px; line-height: 1.5; }
.account-google-verification-request .google-identity-button > div { display: flex; justify-content: center; }
.account-google-verification { display: flex; padding: 14px 16px; align-items: center; gap: 10px; border: 1px solid #a7f3d0; border-radius: 9px; background: #ecfdf5; }
.account-google-verification > span { display: grid; width: 24px; height: 24px; flex: 0 0 auto; place-items: center; border-radius: 50%; background: #16a34a; color: #fff; font-size: 12px; font-weight: 900; }
.account-google-verification strong { color: #166534; font-size: 12px; }
.account-google-verification p { margin: 3px 0 0; color: #4b7c5c; font-size: 11px; }
.account-deletion-dialog label { display: grid; gap: 8px; color: #374151; font-size: 13px; font-weight: 750; }
.account-deletion-dialog input { height: 42px; padding: 0 12px; border: 1px solid #d1d5db; border-radius: 7px; font: inherit; }
.account-deletion-dialog input:focus { border-color: #dc2626; outline: 3px solid rgba(220, 38, 38, .1); }
.account-deletion-actions { display: flex; justify-content: flex-end; gap: 8px; }
.account-deletion-actions button { min-height: 38px; padding: 0 14px; border: 1px solid #d6dbe5; border-radius: 7px; background: #fff; color: #475467; font: inherit; font-size: 12px; font-weight: 800; cursor: pointer; }
.account-deletion-actions button.is-danger { border-color: #dc2626; background: #dc2626; color: #fff; }
.account-deletion-actions button:disabled { cursor: default; opacity: .6; }
.account-profile-details { display: grid; margin: 22px 0 0; border-top: 1px solid #eaecf0; }
.account-profile-details > div { display: grid; grid-template-columns: 104px minmax(0, 1fr); min-height: 48px; align-items: center; border-bottom: 1px solid #eaecf0; }
.account-profile-details dt { color: #667085; font-size: 12px; font-weight: 750; }
.account-profile-details dd { min-width: 0; margin: 0; overflow: hidden; color: #344054; font-size: 13px; font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
.account-profile-details dd.is-verified { color: #16a34a; }
.account-display-name-row { padding-block: 6px; }
.account-display-name-row dd { overflow: visible; white-space: normal; }
.account-display-name-value { display: flex; min-width: 0; align-items: center; gap: 7px; }
.account-display-name-value > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.account-display-name-value button { display: grid; width: 27px; height: 27px; flex: 0 0 auto; padding: 0; place-items: center; border: 0; border-radius: 6px; background: transparent; color: #667085; cursor: pointer; }
.account-display-name-value button:hover { background: #f2f4f7; color: #2949df; }
.account-display-name-value svg { width: 15px; height: 15px; fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; stroke-width: 1.8; }
.account-display-name-form { display: flex; align-items: center; gap: 6px; }
.account-display-name-form input { width: min(100%, 210px); height: 34px; padding: 0 9px; border: 1px solid #cbd5e1; border-radius: 6px; color: #344054; font: inherit; }
.account-display-name-form input:focus { border-color: #3f5bea; outline: 3px solid rgba(63,91,234,.1); }
.account-display-name-form button { height: 32px; padding: 0 9px; border: 1px solid #d6dbe5; border-radius: 6px; background: #fff; color: #475467; font: inherit; font-size: 11px; font-weight: 800; cursor: pointer; }
.account-display-name-form button[type="submit"] { border-color: #3f5bea; background: #3f5bea; color: #fff; }
.account-display-name-form button:disabled { cursor: default; opacity: .6; }
.account-display-name-error { display: block; margin-top: 5px; color: #be123c; font-size: 11px; font-weight: 700; line-height: 1.4; }
.account-danger-zone { display: flex; margin-top: 24px; padding: 16px; align-items: center; justify-content: space-between; gap: 18px; border: 1px solid #fecaca; border-radius: 9px; background: #fffafa; }
.account-danger-zone strong { color: #b42318; font-size: 13px; }
.account-danger-zone p { margin: 5px 0 0; color: #7a4b48; font-size: 11px; line-height: 1.5; }
.account-danger-zone button { min-height: 34px; flex: 0 0 auto; padding: 0 11px; border: 1px solid #dc2626; border-radius: 6px; background: #fff; color: #dc2626; font: inherit; font-size: 11px; font-weight: 800; cursor: pointer; }
.account-danger-zone button:hover { background: #dc2626; color: #fff; }

.app-route-content { min-width: 0; min-height: 0; overflow: hidden; }

.route-page {
  min-height: 100%;
  padding: 32px;
  overflow: auto;
  background: #f6f7f9;
}

.route-page-centered { display: grid; place-items: center; }

.auth-card,
.workspace-gate,
.not-found-card {
  width: min(100%, 460px);
  padding: 36px;
  border: 1px solid #dfe4ea;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 20px 48px rgba(15, 23, 42, 0.08);
}

.route-eyebrow { margin-bottom: 10px; color: #3f5bea; font-size: 12px; font-weight: 800; letter-spacing: .08em; }
.route-page h1 { margin: 0; color: #111827; font-size: 28px; letter-spacing: -.03em; }
.route-description { margin: 14px 0 0; color: #667085; line-height: 1.7; }
.auth-form { display: grid; gap: 16px; margin-top: 28px; }
.auth-forgot-password { margin-top: -7px; color: #5263b7; font-size: 13px; font-weight: 700; justify-self: end; text-decoration: none; }
.auth-forgot-password:hover { color: #2949df; text-decoration: underline; }
.password-recovery-card { width: min(100%, 520px); }
.auth-form label { display: grid; gap: 8px; color: #374151; font-size: 13px; font-weight: 700; }
.auth-form input { width: 100%; height: 44px; padding: 0 12px; border: 1px solid #d1d5db; border-radius: 8px; background: #fff; }
.auth-form input:focus { border-color: #3f5bea; outline: 3px solid rgba(63,91,234,.12); }
.auth-submit { min-height: 44px; border: 0; border-radius: 8px; background: #3f5bea; color: #fff; font-weight: 800; }
.auth-submit:not(:disabled) { cursor: pointer; }
.auth-submit:disabled { opacity: .62; }
.auth-secondary-button { min-height: 40px; border: 1px solid #d6dbe5; border-radius: 8px; background: #fff; color: #475467; font-weight: 750; cursor: pointer; }
.auth-secondary-button:disabled { cursor: default; opacity: .62; }
.auth-divider { display: flex; margin: 22px 0; align-items: center; gap: 12px; color: #98a2b3; font-size: 11px; font-weight: 700; }
.auth-divider::before, .auth-divider::after { height: 1px; flex: 1; background: #eaecf0; content: ""; }
.google-identity-button { display: grid; width: 100%; justify-items: center; }
.google-identity-button > div { display: flex; width: 100%; min-height: 44px; justify-content: center; }
.google-identity-button.is-disabled { pointer-events: none; opacity: .55; }
.google-auth-unavailable { margin: 0; padding: 10px 12px; border-radius: 7px; background: #f8fafc; color: #667085; font-size: 11px; line-height: 1.5; text-align: center; }
.google-auth-completion { margin-top: 24px; }
.google-auth-account { display: grid; gap: 4px; padding: 12px; border: 1px solid #e4e7ec; border-radius: 8px; background: #f9fafb; }
.google-auth-account strong { overflow: hidden; color: #344054; font-size: 13px; text-overflow: ellipsis; white-space: nowrap; }
.google-auth-account span { color: #667085; font-size: 11px; }
.auth-error { margin: -2px 0 0; padding: 10px 12px; border-radius: 7px; background: #fff1f2; color: #be123c; font-size: 12px; font-weight: 700; line-height: 1.5; }
.auth-success { margin: 18px 0 0; padding: 10px 12px; border-radius: 7px; background: #ecfdf3; color: #15803d; font-size: 12px; font-weight: 700; line-height: 1.5; }
.verification-card { text-align: center; }
.verification-hint { margin: 18px 0 0; color: #667085; font-size: 13px; }
.verification-actions { display: grid; margin-top: 24px; }
.verification-actions .route-primary-link { margin-top: 0; justify-content: center; }
.auth-footer { margin: 22px 0 0; color: #6b7280; font-size: 13px; text-align: center; }
.auth-footer a { color: #2949df; font-weight: 800; }
.auth-copyright { display: block; margin-top: 20px; color: #98a2b3; font-size: 10px; line-height: 1.5; text-align: center; }
.auth-centered-link { justify-content: center; }
.account-google-section { margin-top: 20px; padding: 16px; border: 1px solid #e4e7ec; border-radius: 9px; }
.account-google-heading { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.account-google-heading strong { color: #344054; font-size: 13px; }
.account-google-heading p { margin: 5px 0 0; color: #667085; font-size: 11px; line-height: 1.5; }
.account-connected-badge { padding: 4px 7px; border-radius: 999px; background: #ecfdf3; color: #15803d; font-size: 10px; font-weight: 800; }
.account-google-connection { display: flex; min-width: 0; margin-top: 14px; align-items: center; justify-content: space-between; gap: 12px; }
.account-google-connection > span { overflow: hidden; color: #475467; font-size: 12px; font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
.account-google-connection button { min-height: 32px; flex: 0 0 auto; padding: 0 10px; border: 1px solid #d6dbe5; border-radius: 6px; background: #fff; color: #475467; font-size: 11px; font-weight: 800; cursor: pointer; }
.account-google-connection button:disabled { cursor: default; opacity: .6; }
.account-google-section .google-identity-button { margin-top: 14px; }
.account-google-loading { display: block; margin-top: 14px; color: #98a2b3; font-size: 11px; }
.not-found-card { text-align: center; }
.route-primary-link { display: inline-flex; min-height: 42px; margin-top: 24px; padding: 0 18px; align-items: center; border-radius: 8px; background: #3f5bea; color: #fff; font-weight: 800; text-decoration: none; }

.workspace-shell {
  display: grid;
  --workspace-sidebar-width: 280px;
  --workspace-editor-size: .48fr;
  grid-template-columns: var(--workspace-sidebar-width) minmax(360px, var(--workspace-editor-size)) 14px minmax(460px, 1fr);
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: #fff;
}

.workspace-mobile-tabs { display: none; }

.workspace-loading-state { display: grid; min-height: 0; place-content: center; justify-items: center; gap: 14px; background: #fff; color: #475467; font-size: 13px; }
.workspace-loading-spinner { width: 24px; height: 24px; border: 2px solid #dfe4ee; border-top-color: #3f5bea; border-radius: 50%; animation: workspace-loading-spin .7s linear infinite; }
.workspace-loading-state button { min-height: 36px; padding: 0 14px; border: 1px solid #d8dde6; border-radius: 7px; background: #fff; color: #344054; font-weight: 750; cursor: pointer; }
@keyframes workspace-loading-spin { to { transform: rotate(360deg); } }

.workspace-sidebar {
  display: flex;
  min-height: 0;
  flex-direction: column;
  overflow: hidden;
  border-right: 1px solid #dfe3eb;
  background: #fbfcfe;
}

.workspace-sidebar button { font-family: inherit; }
.workspace-sidebar-title { display: flex; height: 54px; align-items: center; justify-content: space-between; padding: 0 16px 0 22px; border-bottom: 1px solid #e4e7ed; }
.workspace-sidebar-title strong { color: #1f2937; font-size: 14px; font-weight: 800; }
.workspace-sidebar-title button { display: grid; width: 28px; height: 28px; padding: 0; place-items: center; border: 0; border-radius: 6px; background: transparent; color: #667085; cursor: pointer; }
.workspace-sidebar-title button:hover { background: #e9edff; color: #2949df; }
.workspace-sidebar-title button svg { width: 16px; height: 16px; }
.workspace-sidebar-title.is-searching { gap: 7px; padding-left: 15px; }
.workspace-sidebar-title.is-searching input { min-width: 0; height: 32px; flex: 1; border: 0; outline: none; background: transparent; color: #253047; font: inherit; font-size: 12px; }
.workspace-sidebar-title.is-searching input::-webkit-search-cancel-button { display: none; }
.workspace-search-icon { color: #7a8495; font-size: 18px; line-height: 1; }
.workspace-search-result { width: calc(100% - 20px); height: 50px; box-sizing: border-box; }
.workspace-search-result > span:last-child { display: grid; min-width: 0; gap: 2px; }
.workspace-search-result strong, .workspace-search-result small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.workspace-search-result strong { font-size: 12px; }
.workspace-search-result small { color: #8a94a4; font-size: 10px; font-weight: 500; }
.workspace-search-result.is-active small { color: #6578d8; }

.workspace-pages-heading { display: flex; align-items: center; justify-content: space-between; padding: 17px 15px 8px 22px; color: #667085; font-size: 11px; font-weight: 800; }
.workspace-pages-heading a, .workspace-pages-heading button { position: relative; display: grid; width: 28px; height: 28px; place-items: center; border: 0; border-radius: 6px; background: transparent; color: #344054; font-size: 21px; line-height: 1; text-decoration: none; cursor: pointer; }
.workspace-pages-heading a:hover, .workspace-pages-heading button:hover { background: #e9edff; color: #2949df; }
.workspace-pages-controls { display: flex; align-items: center; gap: 6px; }
.workspace-pages-heading :is(.workspace-root-page-add, .workspace-root-page-select) { box-sizing: border-box; padding: 0; }
.workspace-pages-heading button:disabled, .workspace-export-footer button:disabled { opacity: 0.5; cursor: default; }
.workspace-export-choice { cursor: pointer; }
.workspace-export-checkbox { justify-self: start; margin: 0; accent-color: #2949df; }
.workspace-export-choice span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.workspace-export-footer { display: flex; gap: 4px; padding: 10px 6px; border-top: 1px solid #e4e7ed; }
.workspace-export-footer button { min-width: 0; padding: 6px 4px; border: 1px solid #dfe3eb; border-radius: 6px; background: #fff; color: #344054; font-size: 11px; white-space: nowrap; cursor: pointer; }
.workspace-export-footer button.workspace-bulk-export { border-color: #2949df; background: #2949df; color: #fff; }
.workspace-export-footer button.workspace-bulk-trash { color: #b42318; }
.workspace-export-footer button.workspace-bulk-export { display: inline-flex; align-items: center; gap: 4px; }
.workspace-export-footer button.workspace-bulk-export svg { flex: 0 0 auto; }
.workspace-export-footer button.workspace-bulk-export span { overflow: hidden; text-overflow: ellipsis; }
:is(.workspace-root-page-add, .workspace-root-page-select)::after { position: absolute; z-index: 30; top: calc(100% + 6px); right: 0; width: max-content; padding: 6px 8px; border-radius: 5px; background: #202938; color: #fff; content: attr(data-tooltip); font-size: 11px; font-weight: 600; line-height: 1.35; opacity: 0; pointer-events: none; white-space: nowrap; box-shadow: 0 6px 18px rgba(15, 23, 42, .2); transform: translateY(-2px); transition: opacity .1s ease .12s, transform .1s ease .12s; }
.workspace-export-footer button.workspace-bulk-cancel { margin-inline-start: auto; padding-inline: 8px; flex-shrink: 0; }
:is(.workspace-root-page-add, .workspace-root-page-select):hover::after, :is(.workspace-root-page-add, .workspace-root-page-select):focus-visible::after { opacity: 1; transform: translateY(0); }
.workspace-page-list { min-height: 0; flex: 1 1 auto; padding-bottom: 14px; overflow-x: hidden; overflow-y: auto; scrollbar-gutter: stable; overscroll-behavior: contain; }
.workspace-page-list::-webkit-scrollbar { width: 8px; }
.workspace-page-list::-webkit-scrollbar-thumb { border: 2px solid transparent; border-radius: 999px; background: #cbd2df; background-clip: padding-box; }
.workspace-page-list::-webkit-scrollbar-track { background: transparent; }

.workspace-page-item { display: grid; grid-template-columns: 22px minmax(0,1fr); gap: 8px; align-items: center; height: 38px; margin: 0 10px; padding: 0 10px 0 14px; border: 0; border-radius: 6px; background: transparent; color: #344054; font-size: 13px; cursor: pointer; text-align: left; }
.workspace-page-item:hover { background: #f2f4f8; }
.workspace-page-item.is-active { background: #edf0ff; color: #2949df; font-weight: 750; }
.workspace-page-item.is-active:hover { background: #e7ebff; }
.workspace-page-node > .workspace-page-item { grid-template-columns: 22px minmax(0,1fr) auto; gap: 4px; cursor: pointer; }
.workspace-page-node > .workspace-page-item.is-dragging { opacity: .45; }
.workspace-page-node > .workspace-page-item.drop-before { box-shadow: inset 0 2px #4263eb; }
.workspace-page-node > .workspace-page-item.drop-after { box-shadow: inset 0 -2px #4263eb; }
.workspace-page-node > .workspace-page-item.drop-inside { outline: 2px solid #8095ff; outline-offset: -2px; background: #edf0ff; }
.workspace-page-icon, .workspace-page-disclosure { position: relative; display: grid; width: 22px; height: 28px; place-items: center; color: #7b8494; }
.workspace-page-disclosure { padding: 0; border: 0; border-radius: 5px; background: transparent; cursor: pointer; }
.workspace-page-disclosure:hover, .workspace-page-disclosure:focus-visible { background: #dfe3ea; color: #4b5565; box-shadow: none; transform: none; }
.workspace-page-type-icon, .workspace-page-chevron { position: absolute; width: 17px; height: 17px; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; stroke-width: 1.45; }
.workspace-page-type-icon.is-html { color: #c35a21; }
.workspace-page-type-icon.is-pdf { color: #c2414b; }
.workspace-page-type-icon.is-memo { color: #b7791f; }
.workspace-page-type-icon.is-markdown { color: #52657a; }
.workspace-page-type-text { fill: currentColor; stroke: none; text-anchor: middle; font-family: ui-sans-serif, system-ui, sans-serif; font-size: 5.2px; font-weight: 800; letter-spacing: -.15px; }
.workspace-page-type-text.is-markdown { font-size: 6px; letter-spacing: 0; }
.workspace-page-chevron { opacity: 0; transition: transform .12s ease; }
.workspace-page-disclosure:hover .workspace-page-type-icon, .workspace-page-disclosure:focus-visible .workspace-page-type-icon { opacity: 0; }
.workspace-page-disclosure:hover .workspace-page-chevron, .workspace-page-disclosure:focus-visible .workspace-page-chevron { opacity: 1; }
.workspace-page-disclosure.is-expanded .workspace-page-chevron { transform: rotate(90deg); }
.workspace-page-item.is-active .workspace-page-icon, .workspace-page-item.is-active .workspace-page-disclosure { color: currentColor; }
.workspace-page-select { position: relative; display: flex; min-width: 0; gap: 6px; align-items: center; overflow: visible; border: 0; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; }
.workspace-page-select:hover, .workspace-page-select:active { border-color: transparent; box-shadow: none; transform: none; }
.workspace-page-select > span:first-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.workspace-page-title-tooltip { position: fixed; z-index: 30; max-width: min(300px, calc(100vw - 32px)); padding: 6px 8px; border-radius: 5px; background: #202938; color: #fff; font-size: 11px; font-weight: 600; line-height: 1.35; overflow-wrap: anywhere; pointer-events: none; box-shadow: 0 6px 18px rgba(15, 23, 42, .2); animation: workspace-page-title-tooltip-in .1s ease .12s both; }
@keyframes workspace-page-title-tooltip-in { from { opacity: 0; } to { opacity: 1; } }
.workspace-page-child-count { display: inline-grid; min-width: 18px; height: 18px; margin-left: auto; flex: 0 0 auto; padding: 0 5px; place-items: center; border-radius: 999px; background: #e8ebf1; color: #667085; font-size: 10px; font-weight: 750; line-height: 18px; }
.workspace-page-item.is-active .workspace-page-child-count { background: #dce3ff; color: #2949df; }
.workspace-page-actions { position: relative; display: flex; opacity: 0; }
.workspace-page-item:hover .workspace-page-actions, .workspace-page-item:focus-within .workspace-page-actions { opacity: 1; }
.workspace-page-actions.is-menu-open { opacity: 1; }
.workspace-page-actions button { display: grid; width: 22px; height: 24px; place-items: center; border: 0; border-radius: 4px; background: transparent; color: #667085; font-size: 14px; line-height: 1; cursor: pointer; }
.workspace-page-actions button:hover { background: #dfe5ff; color: #2949df; }
.workspace-page-add-button::after { position: absolute; z-index: 30; top: calc(100% + 6px); right: 0; width: max-content; padding: 6px 8px; border-radius: 5px; background: #202938; color: #fff; content: attr(data-tooltip); font-size: 11px; font-weight: 600; line-height: 1.35; opacity: 0; pointer-events: none; white-space: nowrap; box-shadow: 0 6px 18px rgba(15, 23, 42, .2); transform: translateY(-2px); transition: opacity .1s ease .12s, transform .1s ease .12s; }
.workspace-page-add-button:hover::after, .workspace-page-add-button:focus-visible::after { opacity: 1; transform: translateY(0); }
.workspace-page-rename-input { min-width: 0; height: 28px; padding: 0 7px; border: 1px solid #8095ff; border-radius: 5px; outline: none; background: #fff; color: #253b80; font: inherit; }
.workspace-page-actions .workspace-page-menu { position: absolute; z-index: 20; top: 28px; right: 0; display: grid; width: 112px; padding: 5px; border: 1px solid #dfe3eb; border-radius: 7px; background: #fff; box-shadow: 0 10px 28px rgba(15, 23, 42, .16); }
.workspace-page-actions .workspace-page-menu.is-upward { top: auto; bottom: 28px; }
.workspace-page-actions .workspace-page-menu button { display: block; width: 100%; height: 30px; padding: 0 9px; color: #344054; font-size: 12px; line-height: 30px; text-align: left; white-space: nowrap; }
.workspace-page-actions .workspace-page-menu button.is-danger { color: #dc2626; }
.workspace-empty-pages { margin: 12px 22px; color: #98a2b3; font-size: 12px; line-height: 1.7; }
.workspace-trash-button { display: flex; min-height: 38px; margin: auto 12px 14px; padding: 0 12px; align-items: center; gap: 8px; border: 1px solid #e1e5ec; border-radius: 7px; background: #fff; color: #667085; font-size: 12px; font-weight: 700; cursor: pointer; }
.workspace-trash-button:hover { border-color: #cbd3e2; background: #f7f8fb; color: #344054; }
.workspace-trash-list { padding-bottom: 14px; }
.workspace-trash-notice { margin: 4px 20px 10px; color: #8a94a4; font-size: 10px; line-height: 1.5; }

.workspace-guest-card { position: relative; margin: 18px 12px 0; padding: 15px; border: 1px solid #d9def8; border-radius: 9px; background: #f7f8ff; }
.workspace-guest-card > button { position: absolute; top: 7px; right: 8px; border: 0; background: transparent; color: #7a8496; cursor: pointer; }
.workspace-guest-card strong { color: #273453; font-size: 12px; }
.workspace-guest-card p { margin: 8px 0 12px; color: #697386; font-size: 11px; line-height: 1.55; }
.workspace-guest-card a { color: #2949df; font-size: 11px; font-weight: 800; text-decoration: none; }
.workspace-sidebar-footer { display: flex; gap: 8px; margin: auto 12px 14px; padding: 12px; border: 1px solid #e1e5ec; border-radius: 8px; color: #747e8e; font-size: 10px; line-height: 1.45; }

.workspace-editor,
.workspace-preview { display: grid; min-width: 0; min-height: 0; grid-template-rows: 52px minmax(0,1fr) 36px; background: #fff; }
.workspace-editor { border-right: 1px solid #e0e4eb; }
.workspace-editor.is-memo-editor { grid-column: 2 / -1; border-right: 0; }
.workspace-editor-heading { display: flex; min-width: 0; align-items: center; justify-content: space-between; gap: 12px; padding: 0 18px; overflow: hidden; border-bottom: 1px solid #dfe3eb; color: #303849; }
.workspace-editor-heading > div:first-child { display: flex; flex: 0 0 auto; align-items: center; gap: 10px; }
.workspace-editor-heading > div:first-child span { font-size: 17px; }
.workspace-editor-heading strong { font-size: 14px; font-weight: 700; }
.workspace-document-state { display: flex; min-width: 0; flex: 1 1 auto; align-items: center; justify-content: flex-end; gap: 5px; overflow: hidden; color: #667085; font-size: 11px; white-space: nowrap; }
.workspace-document-title { min-width: 0; overflow: hidden; color: #475467; font-weight: 700; text-overflow: ellipsis; }
.workspace-document-title-input { width: 100%; min-width: 40px; max-width: 220px; flex: 1 1 auto; overflow: hidden; border: 1px solid transparent; border-radius: 5px; background: transparent; color: #475467; font: inherit; font-weight: 700; text-align: right; text-overflow: ellipsis; }
.workspace-document-title-input:hover, .workspace-document-title-input:focus { border-color: #cbd3ea; outline: none; background: #fff; }
.workspace-document-state > span[aria-hidden="true"], .workspace-save-label { flex: 0 0 auto; }
.workspace-save-label.save-saving { color: #b86f00; }
.workspace-save-label.save-saved { color: #16a34a; }
.workspace-save-label.save-error { color: #dc2626; }

.workspace-code-area { display: grid; min-width: 0; min-height: 0; grid-template-columns: 44px minmax(0,1fr); overflow: hidden; }
.workspace-line-numbers { display: flex; padding: 12px 8px; flex-direction: column; overflow: hidden; border-right: 1px solid #edf0f4; background: #fafbfc; color: #98a1b0; font: 12px/1.7 ui-monospace, SFMono-Regular, Menlo, monospace; text-align: right; }
.workspace-code-area textarea { width: 100%; height: 100%; min-width: 0; resize: none; padding: 12px 14px 60px; border: 0; outline: 0; background: #fff; color: #20293a; font: 13px/1.7 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; tab-size: 2; white-space: pre; }

.workspace-statusbar { display: flex; min-width: 0; align-items: center; gap: clamp(10px, 2vw, 24px); padding: 0 14px; overflow: hidden; border-top: 1px solid #e4e7ed; color: #667085; font-size: 11px; white-space: nowrap; }
.workspace-statusbar span { flex: 0 0 auto; }
.workspace-statusbar span:last-child { margin-left: auto; }
.workspace-statusbar .save-saving { color: #c27a00; }
.workspace-statusbar .save-saved { color: #16a34a; }
.workspace-statusbar .save-error { color: #dc2626; }

.workspace-divider { position: relative; z-index: 10; display: grid; width: 14px; place-items: center; cursor: col-resize; touch-action: none; isolation: isolate; }
.workspace-divider::before { position: absolute; z-index: -1; inset-block: 0; left: 50%; width: 1px; background: #dfe3eb; content: ""; transform: translateX(-50%); }
.workspace-divider span { position: relative; z-index: 1; display: grid; width: 24px; height: 42px; place-items: center; border: 1px solid #d9dee7; border-radius: 9px; background: #fff; color: #7a8494; box-shadow: 0 2px 8px rgba(15,23,42,.08); transition: border-color .15s, color .15s, box-shadow .15s; }
.workspace-divider:hover span,
.workspace-divider:focus-visible span,
.workspace-shell.is-resizing .workspace-divider span { border-color: #3f5bea; color: #2949df; box-shadow: 0 2px 12px rgba(63,91,234,.2); }
.workspace-divider:focus { outline: none; }
.workspace-shell.is-resizing { cursor: col-resize; user-select: none; }

.workspace-preview-heading { display: flex; align-items: center; justify-content: space-between; padding: 0 22px; border-bottom: 1px solid #dfe3eb; }
.workspace-preview-heading strong { font-size: 13px; }
.workspace-preview iframe { width: 100%; height: 100%; min-height: 0; border: 0; background: #fff; }
.workspace-statusbar.is-preview { justify-content: flex-end; }
.workspace-statusbar.is-preview span:last-child { margin-left: 0; }

.document-actions { display: flex; align-items: center; gap: 7px; }
.document-actions > button,
.document-export > button {
  display: inline-flex;
  min-height: 34px;
  padding: 0 11px;
  align-items: center;
  gap: 6px;
  border: 1px solid #d8dde6;
  border-radius: 6px;
  background: #fff;
  color: #344054;
  font-size: 12px;
  font-weight: 750;
  cursor: pointer;
}
.document-actions button:disabled { cursor: not-allowed; opacity: .5; }
.document-actions > button:hover,
.document-export > button:hover { border-color: #aeb7c6; background: #f8fafc; }
.document-actions .document-save-button { border-color: #3f5bea; background: #3f5bea; color: #fff; }
.document-actions .document-save-button:hover { border-color: #2949df; background: #2949df; }
.document-actions .document-save-button svg { width: 15px; height: 15px; }
.document-export { position: relative; }
.document-export-menu {
  position: absolute;
  top: calc(100% + 7px);
  right: 0;
  z-index: 60;
  display: grid;
  width: 238px;
  padding: 6px;
  border: 1px solid #dfe3eb;
  border-radius: 9px;
  background: #fff;
  box-shadow: 0 16px 36px rgba(15,23,42,.14);
}
.document-export-menu button { display: grid; grid-template-columns: 28px minmax(0,1fr); gap: 8px; padding: 10px; border: 0; border-radius: 6px; background: transparent; color: #344054; text-align: left; cursor: pointer; }
.document-export-menu button:hover { background: #f2f4f8; }
.document-export-menu button > span:first-child { padding-top: 2px; font-family: ui-monospace, monospace; }
.document-export-menu button > span:last-child { display: grid; gap: 3px; }
.document-export-menu strong { font-size: 12px; }
.document-export-menu small { color: #7a8495; font-size: 10px; font-weight: 500; }

.save-dialog-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgba(15, 23, 42, .42);
}
.save-dialog {
  width: min(100%, 520px);
  max-height: calc(100dvh - 40px);
  padding: 26px;
  border: 1px solid #e0e4eb;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 24px 64px rgba(15, 23, 42, .22);
}
.save-dialog.has-workspace-picker { width: min(100%, 680px); }
.save-dialog-heading { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 22px; }
.save-dialog-heading > button { display: grid; width: 32px; height: 32px; flex: 0 0 auto; padding: 0; place-items: center; border: 0; border-radius: 7px; background: transparent; color: #667085; font-size: 25px; line-height: 1; cursor: pointer; }
.save-dialog-heading > button:hover { background: #f1f3f7; color: #344054; }
.save-dialog h2 { margin: 0; color: #172033; font-size: 21px; letter-spacing: -.02em; }
.save-dialog > p { margin: 10px 0 20px; color: #667085; font-size: 13px; line-height: 1.6; }
.save-dialog fieldset { display: grid; gap: 10px; margin: 0; padding: 0; border: 0; }
.save-dialog label { display: flex; min-height: 44px; gap: 10px; align-items: center; padding: 0 13px; border: 1px solid #dfe3eb; border-radius: 8px; color: #344054; font-size: 13px; font-weight: 700; cursor: pointer; }
.save-dialog label:has(input:checked) { border-color: #3f5bea; background: #f5f7ff; color: #2949df; }
.save-dialog input { margin: 0; accent-color: #3f5bea; }
.save-dialog fieldset small { margin: -3px 4px 2px 28px; color: #c2410c; font-size: 11px; }
.save-dialog .save-dialog-select-label { display: block; min-height: 0; margin-bottom: 7px; padding: 0; border: 0; color: #475467; font-size: 13px; cursor: default; }
.save-dialog .save-dialog-select-label:hover { background: transparent; }
.save-dialog-select { width: 100%; height: 40px; margin-bottom: 16px; padding: 0 11px; border: 1px solid #d8dde6; border-radius: 7px; background: #fff; color: #344054; font-family: inherit; font-size: 13px; }
.save-dialog-select:focus { border-color: #637df2; outline: 2px solid #e5e9ff; }
.workspace-save-picker { min-height: 0; margin-bottom: 16px; }
.workspace-save-picker-panel { padding: 8px; border: 1px solid #dce1ea; border-radius: 9px; background: #fff; }
.workspace-save-picker-status { display: grid; min-height: 120px; margin-bottom: 16px; place-items: center; border: 1px solid #dce1ea; border-radius: 9px; color: #667085; font-size: 13px; }
.workspace-save-picker-status.is-error { align-content: center; gap: 10px; color: #9f341f; }
.workspace-save-picker-status button { min-height: 32px; padding: 0 12px; border: 1px solid #d8dde6; border-radius: 7px; background: #fff; color: #344054; font-family: inherit; font-size: 12px; font-weight: 750; cursor: pointer; }
.workspace-save-picker-search { display: grid !important; min-height: 38px !important; grid-template-columns: 20px minmax(0,1fr); gap: 6px !important; padding: 0 10px !important; border: 1px solid #dfe3eb !important; border-radius: 7px !important; color: #7b8494 !important; cursor: text !important; }
.workspace-save-picker-search input { width: 100%; min-width: 0; height: 36px; border: 0; outline: 0; background: transparent; color: #344054; font: inherit; }
.workspace-save-picker-options { max-height: min(340px, 48vh); margin-top: 7px; overflow-y: auto; overscroll-behavior: contain; }
.workspace-save-picker-options > button { position: relative; display: grid; width: 100%; min-height: 50px; grid-template-columns: 28px minmax(0,1fr) 22px; align-items: center; gap: 8px; padding: 6px 9px 6px calc(9px + var(--save-target-indent, 0px)); border: 0; border-radius: 7px; background: transparent; color: #344054; font-family: inherit; text-align: left; cursor: pointer; }
.workspace-save-picker-options > button.has-depth::before { position: absolute; top: 0; bottom: 0; left: calc(15px + var(--save-target-indent)); border-left: 1px solid #d5dbea; content: ""; transform: translateX(-18px); }
.workspace-save-picker-options > button.has-depth::after { position: absolute; top: 25px; left: calc(15px + var(--save-target-indent)); width: 11px; border-top: 1px solid #d5dbea; content: ""; transform: translateX(-18px); }
.workspace-save-picker-options > button:hover { background: #f3f5fa; }
.workspace-save-picker-options > button.is-selected { background: #edf2ff; color: #2949df; }
.workspace-save-picker-options > button:disabled { cursor: not-allowed; opacity: .5; }
.workspace-save-picker-options > button > span:nth-child(2) { display: grid; min-width: 0; gap: 2px; }
.workspace-save-picker-options strong, .workspace-save-picker-options small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.workspace-save-picker-options strong { font-size: 12px; }
.workspace-save-picker-options small { color: #7a8495; font-size: 10px; font-weight: 500; }
.workspace-save-picker-options > p { margin: 14px 10px; color: #8a94a4; font-size: 12px; text-align: center; }
.workspace-save-picker-new-icon, .workspace-save-picker-type { display: grid; width: 24px; height: 24px; place-items: center; border: 1px solid #cfd5e0; border-radius: 6px; color: #52657a; font: 800 8px ui-sans-serif, system-ui, sans-serif; }
.workspace-save-picker-new-icon { border-radius: 50%; color: #2949df; font-size: 17px; font-weight: 500; }
.workspace-save-picker-type svg { width: 19px; height: 19px; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; stroke-width: 1.4; }
.workspace-save-picker-type text { fill: currentColor; stroke: none; text-anchor: middle; font: 800 5px ui-sans-serif, system-ui, sans-serif; }
.workspace-save-picker-type.is-html { color: #c35a21; }
.workspace-save-picker-type.is-pdf { color: #c2414b; }
.workspace-save-picker-type.is-memo { color: #b7791f; }
.workspace-save-picker-check { display: grid; width: 20px; height: 20px; place-items: center; border-radius: 50%; background: #3f5bea; color: #fff; font-size: 11px; }
.save-dialog-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 22px; }
.save-dialog-actions button { min-height: 36px; padding: 0 14px; border: 1px solid #d8dde6; border-radius: 7px; background: #fff; color: #344054; font-family: inherit; font-size: 12px; font-weight: 750; cursor: pointer; }
.save-dialog-actions button.is-primary { border-color: #3f5bea; background: #3f5bea; color: #fff; }
.save-dialog-actions button:disabled { cursor: not-allowed; opacity: .55; }

.page-create-dialog { display: grid; width: min(100%, 560px); gap: 20px; padding: 26px; border-radius: 12px; background: #fff; box-shadow: 0 24px 70px rgba(15,23,42,.25); }
.page-type-cards { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 8px; margin: 0; padding: 0; border: 0; }
.page-type-cards legend { grid-column: 1 / -1; margin-bottom: 8px; color: #374151; font-size: 13px; font-weight: 800; }
.page-type-cards label { display: grid; min-width: 0; min-height: 82px; align-content: center; gap: 4px; padding: 10px; border: 1px solid #dfe3eb; border-radius: 9px; color: #344054; cursor: pointer; }
.page-type-cards label.is-selected { border-color: #526fe8; background: #f4f6ff; color: #2949df; box-shadow: 0 0 0 2px rgba(82,111,232,.1); }
.page-type-cards input { position: absolute; width: 1px; height: 1px; opacity: 0; }
.page-type-cards strong { font-size: 13px; }
.page-type-cards small { color: #667085; font-size: 11px; font-weight: 600; }
.page-create-field { display: grid; gap: 7px; color: #374151; font-size: 13px; font-weight: 800; }
.page-create-field input { min-height: 42px; padding: 8px 11px; border: 1px solid #d8dde6; border-radius: 7px; background: #fff; color: #1f2937; font: inherit; font-weight: 500; }
.page-create-field input:focus { border-color: #637df2; outline: 2px solid #e5e9ff; }
.page-create-field small { color: #667085; font-size: 11px; font-weight: 600; }
.page-create-dialog { max-height: calc(100dvh - 32px); overflow-y: auto; box-sizing: border-box; }
.page-create-modes { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 4px; border-radius: 8px; background: #f1f4f9; }
.page-create-modes button { min-height: 36px; border: 0; border-radius: 6px; background: transparent; color: #475467; font: inherit; font-size: 13px; cursor: pointer; }
.page-create-modes button[aria-pressed="true"] { background: #fff; color: #2949df; font-weight: 700; box-shadow: 0 1px 3px rgba(15,23,42,.12); }
.page-create-single:not([hidden]) { display: contents; }
.page-create-import { display: grid; gap: 14px; min-width: 0; }
.page-create-import-location { color: #667085; font-size: 12px; overflow-wrap: anywhere; }
.page-create-field .page-create-import-input { position: absolute; width: 1px; height: 1px; min-height: 0; padding: 0; border: 0; clip-path: inset(50%); }
.page-create-import-picker { display: flex; align-items: center; gap: 10px; min-height: 42px; padding: 0 11px; border: 1px solid #d8dde6; border-radius: 7px; cursor: pointer; }
.page-create-import-input:focus-visible + .page-create-import-picker { border-color: #637df2; outline: 2px solid #e5e9ff; }
.page-create-import-input:disabled + .page-create-import-picker { opacity: .5; cursor: default; }
.page-create-import-files { display: grid; gap: 4px; max-height: 180px; margin: 0; padding: 0; overflow-y: auto; list-style: none; }
.page-create-import-files li { display: grid; grid-template-columns: 22px minmax(0,1fr) auto; align-items: center; gap: 8px; padding: 5px 8px; border-radius: 6px; background: #f7f8fb; font-size: 13px; }
.page-create-import-files li span { overflow-wrap: anywhere; }
.page-create-import-files button { border: 0; background: transparent; color: #475467; font-size: 18px; cursor: pointer; }
.page-create-import [role="alert"] { margin: 0; color: #b42318; font-size: 13px; }
.workspace-page-select { display: flex; min-width: 0; align-items: center; }
.workspace-external-resource-note { margin: 0; padding: 7px 14px; border-bottom: 1px solid #eef0f4; background: #fffaf0; color: #9a6700; font-size: 11px; line-height: 1.45; }
.workspace-pdf-viewer { grid-column: 2 / -1; }
.workspace-pdf-viewer iframe { width: 100%; height: 100%; border: 0; }

@media (max-width: 1180px) {
  .workspace-shell { --workspace-sidebar-width: 200px; grid-template-columns: var(--workspace-sidebar-width) minmax(300px, var(--workspace-editor-size)) 14px minmax(390px, 1fr); }
}

@media (max-width: 920px) {
  .app-header { gap: 14px; padding: 0 16px; }
  .app-brand strong { font-size: 20px; }
  .workspace-shell {
    display: grid;
    grid-template-columns: 1fr;
    grid-template-rows: 48px minmax(0, 1fr);
    overflow: hidden;
  }
  .workspace-mobile-tabs {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 3px;
    padding: 5px 10px;
    border-bottom: 1px solid #dfe3eb;
    background: #f7f8fa;
  }
  .workspace-mobile-tabs.is-two-pane { grid-template-columns: repeat(2, 1fr); }
  .workspace-mobile-tabs button {
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: #667085;
    font-size: 12px;
    font-weight: 800;
  }
  .workspace-mobile-tabs button[aria-selected="true"] {
    background: #fff;
    color: #2949df;
    box-shadow: 0 1px 4px rgba(15,23,42,.1);
  }
  .workspace-sidebar,
  .workspace-editor,
  .workspace-preview,
  .workspace-divider { display: none; }
  .workspace-shell.mobile-pane-pages .workspace-sidebar,
  .workspace-shell.mobile-pane-editor .workspace-editor,
  .workspace-shell.mobile-pane-preview .workspace-preview { display: grid; }
  .workspace-shell.mobile-pane-pages .workspace-sidebar { display: flex; }
  .workspace-sidebar { min-height: 0; border-right: 0; border-bottom: 0; overflow: hidden; }
  .workspace-sidebar-footer { display: none; }
  .workspace-guest-card { margin-bottom: 14px; }
  .workspace-editor,
  .workspace-preview { height: auto; min-height: 0; }
  .workspace-editor.is-memo-editor { grid-column: 1; }
  .workspace-pdf-viewer { grid-column: 1; }
  .workspace-editor-heading,
  .workspace-preview-heading { padding-inline: 12px; }
  .workspace-document-state { gap: 4px; }
  .workspace-document-title { max-width: 96px; overflow: hidden; text-overflow: ellipsis; }
  .workspace-preview-heading .document-actions { gap: 4px; }
  .workspace-preview-heading .document-actions > button,
  .workspace-preview-heading .document-export > button { width: 34px; min-height: 34px; padding: 0; justify-content: center; }
  .workspace-preview-heading .document-actions > button > span:last-child,
  .workspace-preview-heading .document-export > button > span:last-child { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); }
}

@media (max-width: 680px) {
  .app-frame { grid-template-rows: 60px minmax(0,1fr); }
  .app-header { gap: 8px; padding: 0 12px; }
  .app-brand strong { font-size: 18px; }
  .app-top-nav { gap: 2px; }
  .app-top-nav a { padding-inline: 7px; font-size: 12px; }
  .app-login-link { height: 34px; padding: 0 10px; font-size: 11px; }
  .app-user-name { max-width: 74px; font-size: 11px; }
  .app-account-menu-trigger { height: 34px; padding: 0 8px 0 5px; }
  .app-account-avatar { width: 24px; height: 24px; }
  .account-deletion-dialog, .account-management-dialog { padding: 22px; }
  .route-page { padding: 20px; }
  .auth-card, .not-found-card { padding: 26px 22px; }
  .page-create-dialog { padding: 22px; }
  .page-type-cards { grid-template-columns: 1fr; }
  .page-type-cards label { min-height: 64px; }
  .save-dialog-backdrop { padding: 12px; }
  .save-dialog { padding: 22px; }
  .save-dialog.has-workspace-picker { display: flex; width: 100%; height: calc(100dvh - 24px); max-height: none; flex-direction: column; overflow-y: auto; }
  .save-dialog.has-workspace-picker .workspace-save-picker { display: flex; min-height: 0; flex: 1 1 auto; flex-direction: column; }
  .save-dialog.has-workspace-picker .workspace-save-picker-panel { display: flex; min-height: 0; flex: 1 1 auto; flex-direction: column; }
  .save-dialog.has-workspace-picker .workspace-save-picker-options { max-height: none; flex: 1 1 auto; }
  .save-dialog.has-workspace-picker .save-dialog-actions { position: sticky; z-index: 2; bottom: -22px; margin: auto -22px -22px; padding: 14px 22px 22px; border-top: 1px solid #e4e7ed; background: #fff; }
}
`;
