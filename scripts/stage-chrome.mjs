// Stages a Chrome copy of the extension from the source directory into the
// stage directory. Chrome flags Firefox's browser_specific_settings key as an
// unrecognized manifest key, so the staged manifest drops it. Only content
// script and icon files are copied; extend this if the manifest gains other
// file references such as a background script.
import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [sourceDir, stageDir] = process.argv.slice(2);
if (!sourceDir || !stageDir) {
    console.error("usage: node scripts/stage-chrome.mjs <source-dir> <stage-dir>");
    process.exit(1);
}

const manifest = JSON.parse(readFileSync(join(sourceDir, "manifest.json"), "utf8"));
delete manifest.browser_specific_settings;

const files = new Set([
    ...(manifest.content_scripts ?? []).flatMap((script) => [
        ...(script.js ?? []),
        ...(script.css ?? []),
    ]),
    ...Object.values(manifest.icons ?? {}),
]);

rmSync(stageDir, { recursive: true, force: true });
for (const file of files) cpSync(join(sourceDir, file), join(stageDir, file));
writeFileSync(join(stageDir, "manifest.json"), `${JSON.stringify(manifest, null, 4)}\n`);
