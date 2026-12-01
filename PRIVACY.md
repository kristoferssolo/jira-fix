# Privacy policy

Quiet Jira collects no data. It doesn't store, send, or share anything, and
makes no network requests of its own.

Its content scripts run on pages under `*.atlassian.net`, except Confluence
pages under `/wiki/`. They look for two pieces of Jira's interface: they click
buttons labelled "Show full description", and they handle double- and
triple-clicks in Jira's editable rich text issue fields. Pages without those
elements are left alone.
