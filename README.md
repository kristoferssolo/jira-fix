# Quiet Jira

Firefox and Chrome extension with quality-of-life fixes for Jira Cloud.

## Fixes

- Auto-expands issue descriptions by clicking "Show full description".
- Double- and triple-clicking text in the description and other rich text
  fields selects it instead of opening the editor. A single click still edits,
  after a 500 ms delay. This assumes the default OS double-click speed; with a
  slower setting, a slow double-click can still open the editor.

## Install

**Chrome:** install from the
[Chrome Web Store](https://chromewebstore.google.com/detail/ogagdbinlldipoeilhbfdjdohlaafnkm).
It updates itself.

**Firefox:** download `quiet-jira-firefox-<version>.xpi` from the
[latest release](https://github.com/kristoferssolo/quiet-jira/releases/latest),
drag it onto a Firefox window, and click "Add". To update, drag the newer
`.xpi` in.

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

## License

Licensed under either of [Apache License, Version 2.0](LICENSE-APACHE) or
[MIT license](LICENSE-MIT) at your option.
