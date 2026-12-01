// Jira's issue view renders the description collapsed behind a "Show full
// description" button. Click it whenever it appears, including after SPA
// navigation and in issue modals or side panels.
const EXPAND_LABELS = new Set(["show full description"]);

// Jira server-renders the issue view, so the button can exist before React
// hydrates it, and a click before then does nothing. Keep clicking until the
// label changes, at most once per RETRY_MS and for up to GIVE_UP_MS
const RETRY_MS = 250;
const GIVE_UP_MS = 15_000;

// First and latest click time per button
const clicks = new WeakMap();
// Buttons that expanded after a click, so a later "Hide full description" by
// the user sticks until Jira renders a fresh button
const expandedButtons = new WeakSet();

let retryTimer;

function expandDescriptions() {
    let pending = false;
    const now = performance.now();
    for (const button of document.querySelectorAll('button, [role="button"]')) {
        if (expandedButtons.has(button)) continue;
        const record = clicks.get(button);
        const label = button.textContent?.trim().toLowerCase();
        if (!label || !EXPAND_LABELS.has(label)) {
            if (record) expandedButtons.add(button);
            continue;
        }
        if (record && now - record.firstAt > GIVE_UP_MS) continue;
        pending = true;
        if (record && now - record.lastAt < RETRY_MS) continue;
        clicks.set(button, { firstAt: record?.firstAt ?? now, lastAt: now });
        button.click();
    }
    if (pending && retryTimer === undefined) {
        retryTimer = setTimeout(() => {
            retryTimer = undefined;
            scheduleExpand();
        }, RETRY_MS);
    }
}

let scheduled = false;

// Batch Jira's frequent DOM mutations into one scan per frame
function scheduleExpand() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
        scheduled = false;
        expandDescriptions();
    });
}

new MutationObserver(scheduleExpand).observe(document.body, {
    childList: true,
    subtree: true,
});
expandDescriptions();
