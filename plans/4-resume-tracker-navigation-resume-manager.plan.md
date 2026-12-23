---
name: "Resume Tracker navigation and Resume manager"
overview: "Move application details into a right shadcn Drawer as the first shippable milestone."
todos:
  - id: "7c4e2a91-3b58-4d16-9f70-1a8c5e2d4b63"
    content: "[Phase 1] T1: Right details Drawer"
    status: pending
  - id: "8d5f3b02-4c69-4e27-a081-2b9d6f3e5c74"
    content: "[Phase 2] T2: Left navigation menu"
    status: completed
  - id: "9e6a4c13-5d70-4f38-b192-3c0e7a4f6d85"
    content: "[Phase 3] T3: Resume storage and text extraction"
    status: completed
  - id: "a07b5d24-6e81-4049-82a3-4d1f8b5a7e96"
    content: "[Phase 3] T4: Resume manager page"
    status: completed
  - id: "b18c6e35-7f92-415a-93b4-5e2a9c6b8f07"
    content: "[Phase 3] T5: Resume select uses stored resumes"
    status: completed
isProject: true
---

# Resume Tracker navigation and Resume manager — Plan

> **Cursor Plan Mode:** This file uses YAML frontmatter for interactive todos (checkboxes). Open in Plan Mode → review todos → **Build**, or select todos → **Send to New Agent**. There are no phase radio buttons; use the per-phase plan files below to Build one phase at a time.

## Source

- Spec: `specs/4-resume-tracker-navigation-resume-manager.spec.md`
- Master plan: `plans/4-resume-tracker-navigation-resume-manager.plan.md` (this file)
- Phase plans: `plans/4-resume-tracker-navigation-resume-manager-phase-1.plan.md`, `plans/4-resume-tracker-navigation-resume-manager-phase-2.plan.md`, `plans/4-resume-tracker-navigation-resume-manager-phase-3.plan.md`
- Depends on: `specs/3-resume-tracker-shadcn.spec.md`
- Drawer visual reference: [shadcn Drawer](https://ui.shadcn.com/docs/components/base/drawer)
- Capture stays deprecated: `specs/deprecated/resume-tracker-capture.spec.md`

## Goal

Open application details in a right shadcn Drawer first, then add the left menu, Resume manager PDF upload, and Resume select entries for stored resumes.

## Cursor Plan Mode files

| File | Use when |
|---|---|
| `plans/4-resume-tracker-navigation-resume-manager.plan.md` | Full overview; all phases; track overall progress |
| `plans/4-resume-tracker-navigation-resume-manager-phase-1.plan.md` | Build or review **Phase 1 only** on its branch |
| `plans/4-resume-tracker-navigation-resume-manager-phase-2.plan.md` | Build or review **Phase 2 only** on its branch |
| `plans/4-resume-tracker-navigation-resume-manager-phase-3.plan.md` | Build or review **Phase 3 only** on its branch |

Per-phase files have their own YAML `todos` (that phase's tasks only). Todos are **checkboxes**, not radio buttons — to work on a single phase, open that phase's `.plan.md` in Plan Mode.

## Branch strategy

Every phase on the plan will be a unique branch.

Branch name will follow the name standards: `{category-prefix}/{plan-abreviation}-{phase-number}-{short-desc-of-phase}`

The category-prefix are feat/, fix/, hotfix/, release/ and chore/

**Plan abbreviation:** `rtnrm` (from kebab-name `4-resume-tracker-navigation-resume-manager`, initials of `resume-tracker-navigation-resume-manager`)

| Phase | Branch | Base branch | Spec tasks | Plan file |
|---|---|---|---|---|
| 1 — Right details Drawer | `feat/rtnrm-1-right-drawer` | `main` | T1 | `plans/4-resume-tracker-navigation-resume-manager-phase-1.plan.md` |
| 2 — Left navigation menu | `feat/rtnrm-2-left-menu` | `main` (after phase 1 merge) | T2 | `plans/4-resume-tracker-navigation-resume-manager-phase-2.plan.md` |
| 3 — Resume manager and select | `feat/rtnrm-3-resume-manager` | `main` (after phase 2 merge) | T3–T5 | `plans/4-resume-tracker-navigation-resume-manager-phase-3.plan.md` |

**Phase independence rules:**

- Each phase owns a bounded set of layers and files (see **Phase boundary** per phase).
- Later phases depend only on **stable contracts** from earlier phases (public types, service methods, message shapes)—not internal implementation details.
- A fix in phase N should change only files owned by phase N (or shared contracts defined up to phase N). It must not require edits to files introduced in phase N+1 or later.
- If testing phase 3 reveals a bug in phase 1: fix on `feat/rtnrm-1-right-drawer` (or a patch branch off it), merge to `main`, then rebase later unique branches onto updated `main`. Later-phase-only code stays untouched.

## Prerequisites

- [ ] Spec exists at `specs/4-resume-tracker-navigation-resume-manager.spec.md`
- [ ] Node.js available for Vite and TypeScript in `extension/`
- [ ] Chrome available to load the unpacked extension (`extension/README.md`)
- [ ] Current tracker UI is on `main` (inline edit, left details column, stages, timeline, combobox, shadcn Button and Dialog)
- [ ] Spec 3 remaining field and layout tasks do not block Phase 1 Drawer work; keep existing tracker behavior from the spec

## Feature flags

**Use feature flag:** No

- Feature ships without an environment flag; all phases are testable with default config.

## Data migration

**Migration required:** Yes

| Item | Value |
|---|---|
| What changes | `ResumeId` becomes a string. Resume records in the existing `resumes` store gain display name, PDF blob, extracted text, extraction status, upload time, and update time. Application `resumeId` values `en`, `pt-br`, and null stay valid. |
| Introduced in phase | Phase 3 — spec task T3 |
| Existing data affected | Yes for application rows that already store `en` or `pt-br`. The `resumes` store already exists at IndexedDB version 2; `ResumeRepository` is unimplemented, so stored PDF records are not expected. |
| Migration approach | Keep IndexedDB version 2 unless the stored resume shape requires a bump. Persist new resume records in the existing `resumes` store. Do not rewrite application rows. Keep `en` and `pt-br` as built-in resume IDs. |
| One-off scripts required | No |

**Verification after migration:**

- [ ] Existing application rows with Resume EN or PT-BR still show those labels after reload
- [ ] A newly uploaded PDF, its blob, and extracted text remain after reload
- [ ] A PDF with no extractable text is stored with a status that says no text was found
- [ ] Fresh installs can upload resumes and save them on application rows
- [ ] If a version bump is required and fails, existing application rows still load

Per phase: Phase 1 and Phase 2 do not change persisted data. Phase 3 records **Migration (this phase)** as Required.

## Phase 1 — Right details Drawer

**Outcome:** Opening a row’s details shows a shadcn Drawer from the right over the table. Stack, contact, rating, match level, timeline, notes, Close, and Escape still work. The left details column is gone.

**Branch:** `feat/rtnrm-1-right-drawer`  
**Spec tasks:** T1  
**Plan file:** `plans/4-resume-tracker-navigation-resume-manager-phase-1.plan.md`  
**Shippable:** Yes — details move to the right before the left menu exists, and current tracker editing still works.

**Phase boundary:**

- **Layers touched:** UI primitives (+), UI (~)
- **Files owned by this phase:** `extension/package.json`, `extension/src/components/ui/drawer.tsx`, `extension/src/tracker/components/DetailDrawer.tsx`, `extension/src/tracker/App.tsx`, `extension/src/tracker/styles.css`, `extension/src/test/setup.ts` only if the Drawer primitive needs a jsdom polyfill
- **Contract for later phases:** Details open from “Open details” in a right shadcn Drawer with `aria-label="Application details"`. Close, Escape, and overlay dismiss it. Escape does not close details while the rejection dialog is open. The table uses the full page width. No left details column.

**Migration (this phase):** Not required

### Todo IDs (sync with frontmatter)

| Todo ID | Spec task | Status |
|---|---|---|
| `7c4e2a91-3b58-4d16-9f70-1a8c5e2d4b63` | T1 | pending |

Update `status` in YAML frontmatter (`pending` | `in-progress` | `completed` | `error`) as work progresses. Cursor Plan Mode reads frontmatter, not markdown checkboxes below.

### Execution order

#### Session: T1 — Right details Drawer

**Todo id:** `7c4e2a91-3b58-4d16-9f70-1a8c5e2d4b63`  
**Spec ref:** T1  
**Layers:** UI primitives (+), UI (~)  
**Depends on:** —  
**Focus:**

- Add shadcn `Drawer` in `extension/` with the existing `radix-nova` style
- Rebuild `DetailDrawer` so details open from the right, matching the shadcn Drawer Position demo
- Keep current details content and close behavior, including rejection-dialog Escape coordination
- Remove `.layout-with-drawer` and the left `.drawer` column

**Verify (from spec):** `cd extension && npm test && npm run build`. Manual: open details from a row and confirm the Drawer slides in from the right over the table; edit stack, contact, rating, match level, and a note; Close, Escape, and the overlay dismiss it; choose Rejected and confirm the rejection dialog leaves details open; the left column is gone.

**Done when:** [ ] Verify passes; [ ] changes limited to phase boundary; [ ] todo status → `completed`; [ ] safe to commit on `feat/rtnrm-1-right-drawer`

### Automated tests

Commands to run before opening a PR for this phase:

```bash
cd extension && npm test && npm run build
```

**Coverage for this phase:**

- [ ] Existing suite still passes, including `ApplicationsTable.test.tsx` queries for `button[aria-label="Open details"]`
- [ ] `RejectionDialog.test.tsx` still covers cancel and confirm
- [ ] If Drawer portals under jsdom, add or extend a test that finds `Application details` on `document.body`
- [ ] Polyfill jsdom in `extension/src/test/setup.ts` only if the Drawer primitive throws

### Manual tests

Step-by-step checks on the phase branch before merge:

1. Build and load the extension as in `extension/README.md`. Open the tracker.
2. Open details from a row. The Drawer slides in from the right over the table. The left details column is gone.
3. Edit stack, contact, rating, match level, and add a note. Reload and confirm they persist.
4. Close with Close, Escape, and the overlay.
5. Choose Rejected. Cancel leaves details open and status unchanged. Confirm with and without a reason. Escape closes the dialog only.
6. Add a row, inline-edit, sort, and delete still work. Popup unchanged.

**Regression scope for this phase:** Current tracker behavior on `main`, except details now open from the right.

### Phase milestone

- [ ] All spec tasks for this phase complete (T1)
- [ ] All phase todos in YAML frontmatter are `completed`
- [ ] Migration for this phase verified (if **Migration (this phase)** is Required)
- [ ] Feature flag behavior verified (if **Use feature flag** is Yes and this phase is gated)
- [ ] Automated tests pass (see above)
- [ ] Manual tests pass (see above)
- [ ] PR from `feat/rtnrm-1-right-drawer` → `main` reviewed and merged

---

## Phase 2 — Left navigation menu

**Outcome:** The tracker page has a collapsible left menu with Resume tracker, Job finder, and Resume manager. Resume tracker is the default view. Job finder is disabled. Details still open in the right Drawer.

**Branch:** `feat/rtnrm-2-left-menu`  
**Spec tasks:** T2  
**Plan file:** `plans/4-resume-tracker-navigation-resume-manager-phase-2.plan.md`  
**Shippable:** Yes — navigation is usable. Resume manager can open its section; PDF upload lands in Phase 3.

**Phase boundary:**

- **Layers touched:** UI (~)
- **Files owned by this phase:** `extension/src/tracker/App.tsx`, `extension/src/tracker/components/SideMenu.tsx`, `extension/src/tracker/styles.css` or tracker Tailwind classes. A Resume manager section shell is allowed so the menu item can open a page; upload UI stays in Phase 3.
- **Contract for later phases:** Current section is Resume tracker or Resume manager. Job finder is visible, disabled, and not selectable. Details Drawer stays on the right, opposite the menu. Phase 3 mounts upload UI in the Resume manager section.

**Migration (this phase):** Not required

### Todo IDs (sync with frontmatter)

| Todo ID | Spec task | Status |
|---|---|---|
| `8d5f3b02-4c69-4e27-a081-2b9d6f3e5c74` | T2 | completed |

### Execution order

#### Session: T2 — Left navigation menu

**Todo id:** `8d5f3b02-4c69-4e27-a081-2b9d6f3e5c74`  
**Spec ref:** T2  
**Layers:** UI (~)  
**Depends on:** T1  
**Focus:**

- Add a left icon menu with Resume tracker, Job finder, Resume manager, and `>>` / `<<`
- Default to Resume tracker; Job finder is disabled and does nothing
- Keep the details Drawer on the right

**Verify (from spec):** `cd extension && npm test && npm run build`. Manual: the menu starts as icons; `>>` shows the labels; Resume tracker shows the table; Job finder looks disabled and clicking it leaves the current section unchanged; Resume manager opens its page; opening application details shows the Drawer on the right, with the menu still on the left.

**Done when:** [ ] Verify passes; [ ] changes limited to phase boundary; [ ] todo status → `completed`; [ ] safe to commit on `feat/rtnrm-2-left-menu`

### Automated tests

```bash
cd extension && npm test && npm run build
```

**Coverage for this phase:**

- [ ] Existing tracker tests still pass
- [ ] Add a test that Job finder has `aria-disabled="true"` and that activating it does not change the section, if the menu is covered by Vitest

### Manual tests

1. Load the tracker. The left menu starts as icons with tooltips and accessible names.
2. `>>` expands labels and becomes `<<`. The current item is marked.
3. Resume tracker is the default and shows the table.
4. Job finder looks disabled. Click and keyboard activation leave the current section unchanged.
5. Resume manager opens its section.
6. Open details. The Drawer is on the right. The menu stays on the left.

**Regression scope for this phase:** Phase 1 Drawer behavior must still pass.

### Phase milestone

- [ ] All spec tasks for this phase complete (T2)
- [ ] All phase todos in YAML frontmatter are `completed`
- [ ] Migration for this phase verified (if **Migration (this phase)** is Required)
- [ ] Feature flag behavior verified (if **Use feature flag** is Yes and this phase is gated)
- [ ] Automated tests pass
- [ ] Manual tests pass
- [ ] Phase 1 regression checks pass
- [ ] PR from `feat/rtnrm-2-left-menu` → `main` reviewed and merged

---

## Phase 3 — Resume manager and select

**Outcome:** Resume manager stores any number of PDFs and extracted text in the extension. The tracker Resume select lists None, EN, PT-BR, and uploaded resumes. Existing EN and PT-BR rows keep those labels.

**Branch:** `feat/rtnrm-3-resume-manager`  
**Spec tasks:** T3, T4, T5  
**Plan file:** `plans/4-resume-tracker-navigation-resume-manager-phase-3.plan.md`  
**Shippable:** Yes — this is the spec Done state for uploads and the Resume select.

**Phase boundary:**

- **Layers touched:** Domain (~), Repository (~), Service (+) and (~), Hooks (+), UI (+) and (~)
- **Files owned by this phase:** `extension/src/domain/resume.ts`, `extension/src/storage/repositories/resume.repository.ts`, `extension/src/application/services/resume.service.ts`, `extension/src/storage/db.ts`, `extension/src/tracker/components/ResumeManager.tsx`, `extension/src/tracker/hooks/useResumes.ts`, `extension/src/tracker/App.tsx`, `extension/src/tracker/components/ApplicationsTable.tsx`, `extension/src/application/services/application.service.ts`, related tests
- **Contract for later phases:** Stored resumes have string IDs. `en` and `pt-br` remain built-in IDs. Extracted text stays in the extension. Resume select can save stored resume IDs on application rows.

**Migration (this phase):** Required — resume record shape and `ResumeId` change in T3; see **Data migration**. Keep application `en` / `pt-br` values.

### Todo IDs (sync with frontmatter)

| Todo ID | Spec task | Status |
|---|---|---|
| `9e6a4c13-5d70-4f38-b192-3c0e7a4f6d85` | T3 | completed |
| `a07b5d24-6e81-4049-82a3-4d1f8b5a7e96` | T4 | completed |
| `b18c6e35-7f92-415a-93b4-5e2a9c6b8f07` | T5 | completed |

### Execution order

#### Session: T3 — Resume storage and text extraction

**Todo id:** `9e6a4c13-5d70-4f38-b192-3c0e7a4f6d85`  
**Spec ref:** T3  
**Layers:** Domain (~), Repository (~), Service (+)  
**Depends on:** T2  
**Focus:**

- Change `ResumeId` to a string; keep `en` and `pt-br`
- Persist resume records in the existing `resumes` store
- Extract embedded PDF text locally and record empty or failed extraction

**Verify (from spec):** `cd extension && npm test`. Upload a text-based PDF in a test, reload the repository, and confirm the blob and extracted text remain. A PDF without text is stored with a status that says no text was found.

**Done when:** [ ] Verify passes; [ ] changes limited to phase boundary; [ ] todo status → `completed`; [ ] safe to commit on `feat/rtnrm-3-resume-manager`

#### Session: T4 — Resume manager page

**Todo id:** `a07b5d24-6e81-4049-82a3-4d1f8b5a7e96`  
**Spec ref:** T4  
**Layers:** UI (+), Hooks (+)  
**Depends on:** T3  
**Focus:**

- Build the Resume manager upload page for EN, PT-BR, and additional PDFs
- Replace EN or PT-BR files on re-upload
- Default additional display names to the filename without `.pdf`
- Reject non-PDF files

**Verify (from spec):** `cd extension && npm test && npm run build`. Manual: upload EN, PT-BR, and two extra PDFs; reload the extension and confirm all remain; upload a new EN PDF and confirm it replaces the previous EN file; a non-PDF file is rejected.

**Done when:** [ ] Verify passes; [ ] changes limited to phase boundary; [ ] todo status → `completed`; [ ] safe to commit on `feat/rtnrm-3-resume-manager`

#### Session: T5 — Resume select uses stored resumes

**Todo id:** `b18c6e35-7f92-415a-93b4-5e2a9c6b8f07`  
**Spec ref:** T5  
**Layers:** Service (~), UI (~)  
**Depends on:** T3, T4  
**Focus:**

- Fill the Resume select with None, EN, PT-BR, and additional stored resumes
- Save generated resume IDs; keep accepting `en`, `pt-br`, and null

**Verify (from spec):** `cd extension && npm test && npm run build`. Manual: an existing row set to EN or PT-BR keeps that label; choose an additional uploaded resume on a row, reload, and confirm the choice remains.

**Done when:** [ ] Verify passes; [ ] changes limited to phase boundary; [ ] todo status → `completed`; [ ] safe to commit on `feat/rtnrm-3-resume-manager`

### Automated tests

```bash
cd extension && npm test && npm run build
```

**Coverage for this phase:**

- [ ] Resume repository round-trip: blob and extracted text survive reload
- [ ] PDF with no text stores a no-text status
- [ ] `normalizeResumeId` accepts stored additional IDs, `en`, `pt-br`, and null
- [ ] `ApplicationsTable.test.tsx` still covers Resume select behavior needed by the spec
- [ ] UI must not call Repository directly

### Manual tests

1. Open Resume manager from the left menu.
2. Upload EN, PT-BR, and two extra PDFs. Reload and confirm all remain, with filename and extraction status.
3. Upload a new EN PDF and confirm it replaces the previous EN file.
4. A non-PDF file is rejected.
5. On Resume tracker, an existing EN or PT-BR row keeps that label.
6. Choose an additional uploaded resume on a row, reload, and confirm the choice remains.
7. Details still open in the right Drawer. The left menu still works. Extracted text is not written outside the extension.

**Regression scope for this phase:** Phase 1 Drawer and Phase 2 menu behavior must still pass.

### Phase milestone

- [ ] All spec tasks for this phase complete (T3–T5)
- [ ] All phase todos in YAML frontmatter are `completed`
- [ ] Migration for this phase verified (if **Migration (this phase)** is Required)
- [ ] Feature flag behavior verified (if **Use feature flag** is Yes and this phase is gated)
- [ ] Automated tests pass
- [ ] Manual tests pass
- [ ] Phase 1 and Phase 2 regression checks pass
- [ ] PR from `feat/rtnrm-3-resume-manager` → `main` reviewed and merged

---

## Dependencies

| Task / Phase | Blocked by | Notes |
|---|---|---|
| Phase 2 | Phase 1 merge | Menu sits opposite the right Drawer contract from T1 |
| Phase 3 | Phase 2 merge | Resume manager opens from the Phase 2 menu section |
| T2 | T1 | Details must already open from the right |
| T3 | T2 | Storage can land after navigation; no UI dependency beyond the phase branch |
| T4 | T3 | Upload page needs resume persistence and extraction |
| T5 | T3, T4 | Select lists stored resumes after they can be uploaded |

## Risks and notes

- Spec 3 still has pending field and layout tasks. Phase 1 must keep current tracker behavior even if leftover `styles.css` rules remain.
- Add Drawer with the project’s `radix-nova` style. Do not switch the tracker to Base UI.
- Vaul or Drawer portals may need the same jsdom handling used by the rejection dialog.
- T2 says Resume manager opens its page, while T4 builds upload. Phase 2 may ship a Resume manager section shell; Phase 3 owns upload.
- PDF text extraction has no library in the repo yet. Keep extraction local to the extension.
- `ResumeRepository` currently throws. Phase 3 implements it against the existing `resumes` store.
- Cursor Plan Mode todo sync: update YAML `todos[].status` in both master and phase plan files when a task completes; keep todo `id` values stable when regenerating this plan
- Cursor Plan Mode YAML corruption bug: validate frontmatter after edits

## Progress

Track via YAML frontmatter `todos[].status` (source of truth for Plan Mode). Summary:

| Phase | Plan file | Tasks | Done |
|---|---|---|---|
| 1 — Right details Drawer | `plans/4-resume-tracker-navigation-resume-manager-phase-1.plan.md` | T1 | 0 / 1 |
| 2 — Left navigation menu | `plans/4-resume-tracker-navigation-resume-manager-phase-2.plan.md` | T2 | 1 / 1 |
| 3 — Resume manager and select | `plans/4-resume-tracker-navigation-resume-manager-phase-3.plan.md` | T3–T5 | 3 / 3 |
