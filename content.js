// Jira's issue view renders the description collapsed behind a "Show full
// description" button. Click it whenever it appears, including after SPA
// navigation and in issue modals or side panels.
const EXPAND_LABELS = new Set(["show full description"]);

// Each button is clicked once, so a later "Show less" by the user sticks
// until Jira renders a fresh button
const clickedButtons = new WeakSet();

function expandDescriptions() {
    for (const button of document.querySelectorAll('button, [role="button"]')) {
        if (clickedButtons.has(button)) continue;
        const label = button.textContent?.trim().toLowerCase();
        if (!label || !EXPAND_LABELS.has(label)) continue;
        clickedButtons.add(button);
        button.click();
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
