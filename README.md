# jira-fix

Firefox extension with quality-of-life fixes for Jira Cloud.

## Fixes

- Auto-expands issue descriptions by clicking "Show full description".

## Install

Temporary (removed on restart): `about:debugging#/runtime/this-firefox`,
"Load Temporary Add-on...", pick `manifest.json`.

Permanent: `mise run build` writes `web-ext-artifacts/jira-fix-<version>.xpi`.
Set `xpinstall.signatures.required` to `false` in `about:config`, then use
`about:addons`, gear icon, "Install Add-on From File...". Bump `version` in
`manifest.json` before rebuilding an update.

Browsers that enforce signing need `mise run sign` instead, with AMO API keys
in `WEB_EXT_API_KEY` and `WEB_EXT_API_SECRET`.
