# jira-fix

Firefox and Chrome extension with quality-of-life fixes for Jira Cloud.

## Fixes

- Auto-expands issue descriptions by clicking "Show full description".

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

## Development

| `mise run`      | Alias | Does                                           |
| --------------- | ----- | ---------------------------------------------- |
| `fmt`           | `f`   | Format with oxfmt                              |
| `fmt:check`     | `fc`  | Check formatting                               |
| `lint`          | `l`   | oxlint and `web-ext lint`                      |
| `check`         | `c`   | `fmt:check` and `lint`                         |
| `build`         | `b`   | Both builds into `web-ext-artifacts/`          |
| `build:firefox` | `bf`  | Unsigned `.xpi`                                |
| `build:chrome`  | `bc`  | `.zip`                                         |
| `changelog`     |       | Regenerate `CHANGELOG.md` (`--tag v<version>`) |

Release: bump `version` in `manifest.json`, commit, push tag `v<version>`. CI
signs the Firefox build and publishes both to a GitHub release. Signing needs
the `AMO_JWT_ISSUER` and `AMO_JWT_SECRET` secrets from
[AMO API keys](https://addons.mozilla.org/developers/addon/api/key/).
