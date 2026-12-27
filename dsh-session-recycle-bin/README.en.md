# Session Recycle Bin

A recycle bin for DeepSeek Harness (DSH) sessions, with batch selection.

- Deleting a session moves its directory into a bin; it can be restored in place at any time.
- Turn on **Batch** in the sidebar footer: every selectable session row gets a checkbox.
  Tick them one by one, **press and drag** across rows to paint a run, or click a **group chip**
  to select a whole workspace's selectable sessions — then move them to the bin in one go.

This package merges two earlier plugins into one self-contained bundle:
the recycle bin from `dsh-session-purge` 0.5.11 (MIT, by Verdana Mu) and the batch layer from
`dsh-session-purge-batch` 0.2.0. It targets DSH **0.3.0 / 0.4.0**
(`engines.dsh: >=0.3.0-rc.4 <0.5.0-0`), verified on 0.3.0-rc.5 and 0.4.0-rc.1.
It no longer depends on `dsh-session-purge` updates; do **not** install the old two plugins
alongside this one.

## Usage

- **Recycle bin**: session row menu `⋯` → "Move to bin"; or the trash icon beside the
  sidebar "Workspaces" heading. Settings → Recycle bin holds retention (default 30 days),
  auto-clean, entry placement (icon / menu) and sweep controls.
- **Batch**: click "Batch" at the sidebar foot → tick, drag, or pick a group chip →
  "Move to bin (n)" → confirm. Progress has a Stop button; `Esc` exits.
- Only rows whose checkbox is actually rendered can be selected: running sessions, rows with
  a pending interaction or an unviewed completion, archived rows and subagent rows are out.

Full details (in Chinese): [README.md](./README.md).

## License

MIT. The recycle-bin half is forked from dsh-session-purge 0.5.11, Copyright (c) 2026
Verdana Mu — see [LICENSE.upstream](./LICENSE.upstream).
