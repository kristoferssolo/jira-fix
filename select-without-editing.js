// Jira's rich text fields, such as the description, enter edit mode on the
// first click of a double-click, so selecting a word to copy opens the editor.
// Hold plain clicks on field text until the double-click window passes, drop
// them when a second click follows, and replay the rest so a single click
// still edits.
{
    // Jira's click-to-edit rich text fields, such as the description. Several
    // markers from Jira's bundle, so one renamed test ID does not break the
    // match. Read-only rich text, such as comments, has none of them
    const FIELD_SELECTOR = [
        '[data-testid^="issue.views.field.rich-text."]',
        '[data-component-selector="jira-issue-view-rich-text-inline-edit-view-container"]',
        '[data-testid="issue-field-inline-edit-read-view-container.ui.container"]',
    ].join(",");
    // The rendered text inside a field
    const CONTENT_SELECTOR = ".ak-renderer-document";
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
            const content = target.closest(CONTENT_SELECTOR);
            if (!content?.closest(FIELD_SELECTOR)) return;
            // Only controls inside the text count. Jira wraps the whole read
            // view in its own edit trigger, which can itself have a button role
            const control = target.closest(INTERACTIVE_SELECTOR);
            if (control && content.contains(control)) return;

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
