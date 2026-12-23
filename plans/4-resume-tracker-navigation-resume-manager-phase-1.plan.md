---
name: "Resume Tracker navigation — Phase 1: Right details Drawer"
overview: "Move application details into a right shadcn Drawer over the table."
todos:
  - id: "7c4e2a91-3b58-4d16-9f70-1a8c5e2d4b63"
    content: "T1: Right details Drawer"
    status: pending
isProject: false
---

# Resume Tracker navigation — Phase 1

**Spec:** [`specs/4-resume-tracker-navigation-resume-manager.spec.md`](../specs/4-resume-tracker-navigation-resume-manager.spec.md)  
Full context: [`plans/4-resume-tracker-navigation-resume-manager.plan.md`](4-resume-tracker-navigation-resume-manager.plan.md)

**Branch:** `feat/rtnrm-1-right-drawer` (base: `main`)  
**Spec tasks:** T1  
**Shippable:** Yes — details open from the right before the left menu exists.

**Phase boundary:** UI primitives and tracker details Drawer only. Add shadcn `Drawer` with the existing `radix-nova` style. Rebuild `DetailDrawer` as a right overlay. Remove the left details column. Do not add the left menu, Resume manager, or resume storage.

**Migration (this phase):** Not required

## Execution order

#### Session: T1 — Right details Drawer

**Todo id:** `7c4e2a91-3b58-4d16-9f70-1a8c5e2d4b63`  
**Depends on:** —  
**Focus:** Add shadcn `Drawer`. Open details from the right. Keep stack, contact, rating, match level, timeline, notes, Close, overlay dismiss, and rejection-dialog Escape coordination. Remove `.layout-with-drawer` and the left `.drawer` column.

**Verify:** `cd extension && npm test && npm run build`. Manual: Drawer slides in from the right; details fields still save; Close, Escape, and overlay dismiss it; Rejected leaves details open; left column is gone.

**Done when:** [ ] Verify passes; [ ] todo status → `completed`; [ ] commit on `feat/rtnrm-1-right-drawer`

## Automated tests

```bash
cd extension && npm test && npm run build
```

- [ ] Existing suite still passes, including `button[aria-label="Open details"]`
- [ ] `RejectionDialog.test.tsx` still covers cancel and confirm
- [ ] Polyfill jsdom only if the Drawer primitive throws

## Manual tests

Load the extension as in `extension/README.md`.

1. Open details from a row. The Drawer slides in from the right. The left column is gone.
2. Edit stack, contact, rating, match level, and a note. Reload and confirm they persist.
3. Close with Close, Escape, and the overlay.
4. Rejected → Cancel leaves details open. Confirm with and without a reason. Escape closes the dialog only.
5. Add, inline edit, sort, and delete still work. Popup unchanged.

**Regression scope:** Current tracker behavior on `main`, except details now open from the right.

## Phase milestone

- [ ] T1 complete
- [ ] YAML todos in this file and the master plan are `completed`
- [ ] Automated tests pass
- [ ] Manual tests pass
- [ ] PR from `feat/rtnrm-1-right-drawer` → `main` reviewed and merged
