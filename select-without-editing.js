// Jira's rich text fields, such as the description, enter edit mode on the
// first click of a double-click, so selecting a word to copy opens the editor.
// Hold plain clicks on field text until the double-click window passes, drop
// them when a second click follows, and replay the rest so a single click
// still edits.
{
    const FIELD_SELECTOR = '[data-testid^="issue.views.field.rich-text."]';
    const INTERACTIVE_SELECTOR = [
        "a",
        "button",
        "input",
        "label",
        "select",
        "summary",
        "textarea",
        '[contenteditable="true"]',
        '[role="button"]',
        '[role="checkbox"]',
        '[role="link"]',
    ].join(",");

    // Browsers read the double-click interval from the OS and do not expose
    // it. 500 ms is the Windows and macOS default.
    const DOUBLE_CLICK_MS = 500;

    let pendingClick;

    window.addEventListener(
        "click",
        (event) => {
            // Replayed clicks are untrusted and must reach Jira
            if (!event.isTrusted) return;
            // Any later click, including one elsewhere, cancels a held edit
            clearTimeout(pendingClick);
            pendingClick = undefined;

            const { target } = event;
            if (!(target instanceof Element)) return;
            if (!target.closest(FIELD_SELECTOR)) return;
            if (target.closest(INTERACTIVE_SELECTOR)) return;

            event.stopPropagation();
            if (event.detail > 1) return;

            const replay = new MouseEvent(event.type, event);
            pendingClick = setTimeout(() => {
                pendingClick = undefined;
                if (!target.isConnected) return;
                // A shift-click or a drag started meanwhile is a selection
                if (!document.getSelection()?.isCollapsed) return;
                target.dispatchEvent(replay);
            }, DOUBLE_CLICK_MS);
        },
        true,
    );
}
