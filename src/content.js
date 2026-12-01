// Jira's issue view renders the description collapsed behind a "Show full
// description" button. Click it whenever it appears, including after SPA
// navigation and in issue modals or side panels.
const EXPAND_LABELS = new Set(["show full description"]);

// Jira server-renders the issue view, so the button can exist before React
// hydrates it, and a click before then does nothing. Keep clicking until the
// label changes, at most once per RETRY_MS. The cap counts clicks rather than
// time because hidden tabs pause animation frames, and with them all scans
const RETRY_MS = 250;
const MAX_CLICKS = 60;

const BUTTON_SELECTOR = 'button, [role="button"]';

// Click count and latest click time per button
const clicks = new WeakMap();
// Buttons that expanded after a click or that the user clicked, so a later
// "Hide full description" by the user sticks until Jira renders a fresh button
const settledButtons = new WeakSet();

let retryTimer;

function isExpandButton(button) {
    return EXPAND_LABELS.has(button.textContent?.trim().toLowerCase());
}

function expandDescriptions() {
    let pending = false;
    const now = performance.now();
    for (const button of document.querySelectorAll(BUTTON_SELECTOR)) {
        if (settledButtons.has(button)) continue;
        const record = clicks.get(button);
        if (!isExpandButton(button)) {
            if (record) settledButtons.add(button);
            continue;
        }
        if (record && record.count >= MAX_CLICKS) continue;
        pending = true;
        if (record && now - record.lastAt < RETRY_MS) continue;
        clicks.set(button, { count: (record?.count ?? 0) + 1, lastAt: now });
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

// A user's collapse settles the button at once, so a retry before the next
// scan cannot undo it. An expand click does not, because Jira ignores it
// until hydration and the retries must continue
window.addEventListener(
    "click",
    (event) => {
        if (!event.isTrusted || !(event.target instanceof Element)) return;
        const button = event.target.closest(BUTTON_SELECTOR);
        if (button && !isExpandButton(button)) settledButtons.add(button);
    },
    true,
);

new MutationObserver(scheduleExpand).observe(document.body, {
    childList: true,
    subtree: true,
});
expandDescriptions();
