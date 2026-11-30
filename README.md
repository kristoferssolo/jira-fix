# jira-fix

Firefox and Chrome extension with quality-of-life fixes for Jira Cloud.

## Fixes

- Auto-expands issue descriptions by clicking "Show full description".
- Double- and triple-clicking text in the description and other rich text
  fields selects it instead of opening the editor. A single click still edits,
  after a 500 ms delay. This assumes the default OS double-click speed; with a
  slower setting, a slow double-click can still open the editor.

## Install

Download the file for your browser from the
[latest release](https://github.com/kristoferssolo/jira-fix/releases/latest).

**Firefox:** drag `jira-fix-firefox-<version>.xpi` onto a Firefox window and
click "Add".

**Chrome:** unzip `jira-fix-chrome-<version>.zip` somewhere permanent. Open
`chrome://extensions`, turn on "Developer mode", click "Load unpacked", and
pick the unzipped folder.

Updates are manual. Firefox: drag the newer `.xpi` in. Chrome: unzip the
newer release over the same folder and click the reload icon on the
extension's card.

Upgrading Firefox from v0.1.0: remove the old add-on in `about:addons` first.
Later versions use a new add-on ID, so the new `.xpi` installs alongside it
instead of replacing it.

## Development

`mise run fmt` formats with oxfmt. `mise run lint` runs oxlint and
`web-ext lint`. `mise run build` lints and writes both builds to
`web-ext-artifacts/`. `mise run check` runs the format check and lint.
Aliases: `f` fmt, `fc` fmt:check, `l` lint, `c` check, `b` build, `bf`
build:firefox, `bc` build:chrome, for example `mise run b`.

To release, bump `version` in `manifest.json`, commit, and push a matching
`v<version>` tag. CI signs the Firefox build through AMO and attaches both
builds to a GitHub release with notes from git-cliff. `mise run changelog`
regenerates `CHANGELOG.md`; pass `--tag v<version>` to name unreleased
changes.

Signing needs the `AMO_JWT_ISSUER` and `AMO_JWT_SECRET` repository secrets,
from <https://addons.mozilla.org/developers/addon/api/key/>.
