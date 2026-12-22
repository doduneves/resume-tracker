# Resume Tracker — Navigation and Resume Manager

**Status:** Planned  
**Depends on:** `specs/3-resume-tracker-shadcn.spec.md`  
**Related:** `specs/deprecated/resume-tracker-capture.spec.md` (deprecated)

## Why

The tracker page has one view, the applications table, and its Resume column only offers the fixed choices EN and PT-BR. Resume PDFs need a place to be uploaded, and each uploaded PDF needs to be available in that Resume column. A left menu prepares the page for Resume manager and for a later Job finder. Application details currently open as a left column, which would sit on the same side as that menu. Details need to open from the right, using the shadcn Drawer.

## What

Move application details from the left column into a shadcn Drawer that opens from the right, matching the Drawer demo. Then add a collapsible left menu on the tracker page with Resume tracker, Job finder, and Resume manager. Resume tracker remains the default view. Job finder is a disabled menu item that cannot be clicked. Resume manager is an upload page for PDF files. It allows any number of PDFs, stores each PDF and its extracted text in the extension's IndexedDB, and lists those resumes in the Resume select on the tracker. EN and PT-BR remain available for existing application rows. Done when details open in a right Drawer, uploaded PDFs persist across reloads, their extracted text is stored in the extension, and the Resume select can save each uploaded resume on an application.

Phase 1 is the right Drawer. Later phases add the left menu, Resume manager, and the Resume select.

## Context

**Relevant files:**

- `extension/src/tracker/App.tsx` — tracker page shell, header, table, and left detail drawer
- `extension/src/tracker/components/DetailDrawer.tsx` — application details: stack, contact, rating, match level, timeline, and notes
- `extension/src/tracker/styles.css` — `.layout`, `.layout-with-drawer`, and `.drawer`; the drawer is a left column
- `extension/src/tracker/components/ApplicationsTable.tsx` — Resume select with None, EN, and PT-BR; row action “Open details”
- `extension/src/components/ui/` — existing shadcn primitives (`Button`, `Dialog`, `Label`, `Textarea`)
- `extension/components.json` — shadcn style is `radix-nova`
- `extension/src/domain/resume.ts` — `ResumeId` is `"en" | "pt-br"`
- `extension/src/domain/application.ts` — application `resumeId`
- `extension/src/application/services/application.service.ts` — `normalizeResumeId` keeps only `en`, `pt-br`, or null
- `extension/src/storage/db.ts` — IndexedDB version 2; `resumes` store already exists
- `extension/src/storage/repositories/resume.repository.ts` — resume storage stub that throws "not implemented"
- `extension/src/tracker/main.tsx` — tracker entry
- `extension/src/popup/App.tsx` — popup that opens the tracker
- `extension/package.json` — includes `lucide-react`
- `specs/deprecated/resume-tracker-capture.spec.md` — deprecated plan for a popup library limited to EN and PT-BR PDFs, plus file injection on job sites

**Architecture:**

| Layer | Location | Responsibility | Depends on |
|---|---|---|---|
| Domain | `extension/src/domain/` | Resume and application types | — |
| Infrastructure | `extension/src/storage/` | IndexedDB | Domain |
| Repository | `extension/src/storage/repositories/` | Persistence of applications and resumes | Infrastructure, Domain |
| Service | `extension/src/application/services/` | Resume upload rules, text extraction orchestration, application rules | Repository, Domain |
| Hooks | `extension/src/tracker/hooks/` | React state | Service |
| UI primitives | `extension/src/components/ui/` | shadcn components | — |
| UI | `extension/src/tracker/` | Menu, tracker table, details Drawer, and Resume manager | Hooks, Service, UI primitives |

**Dependency rules:**

- UI must not call Repository directly
- UI primitives must not import tracker, hooks, service, or domain
- Domain must not import React
- PDF text extraction stays in the extension and runs locally

**Patterns to follow:**

- Layering from `specs/1-resume-tracker-phase-1.spec.md`
- Tracker icons from `lucide-react`, as required by `specs/3-resume-tracker-shadcn.spec.md`
- Application details use the shadcn Drawer, opened from the right
- Visual reference: [shadcn Drawer](https://ui.shadcn.com/docs/components/base/drawer), Position demo, right side
- Add Drawer with the project's existing shadcn style in `extension/components.json` (`radix-nova`)
- English UI copy
- Tests use Vitest

**Key decisions already made:**

- Phase 1 moves application details to a right shadcn Drawer so they are not on the same side as the later left menu
- The Drawer is an overlay from the right, with the demo’s overlay, header, and close behavior
- The row action “Open details” still opens the selected application
- Details keep stack, contact, rating, match level, timeline, add note, and Close
- Escape still closes details, except while the rejection dialog is open
- Left menu items: Resume tracker, Job finder, Resume manager, and a `>>` control to expand the menu
- The menu shows icons only by default
- Resume tracker is the initial and default view
- Job finder is an item on the menu that is not clickable and uses a disabled color
- Resume manager is an upload page where a PDF file can be added
- Any number of PDFs is allowed
- Uploaded PDFs are the resumes offered by the Resume select on Resume tracker
- Existing EN and PT-BR choices stay available for existing resume tracker instances
- Extracted PDF text is saved in the extension
- Extracted text is not saved in `agent-skills`
- A future in-app agent and Job finder will use a small backend that handles the hosted model API
- The backend and the agent are not built in this spec
- This spec replaces the left-column drawer layout from `specs/2-resume-tracker-improvements.spec.md` and `specs/3-resume-tracker-shadcn.spec.md`

## Constraints

**Must:**

- Open application details in a shadcn Drawer from the right
- Keep the details Drawer on the right after the left menu is added
- Keep existing details content and behavior: stack, contact, rating, match level, timeline, notes, Close, selected row, and Escape
- Coordinate Escape: while the rejection dialog is open, the details Drawer stays open
- Show the left menu on the tracker page, collapsed to icons by default
- Give each icon-only menu item an accessible name and a tooltip: "Resume tracker", "Job finder", and "Resume manager"
- Expand the menu with `>>` to show labels, and show `<<` while it is expanded
- Mark the current menu item
- Open Resume tracker by default
- Show Job finder with a disabled color, `aria-disabled="true"`, and no action on click or keyboard activation
- Keep EN with ID `en` and PT-BR with ID `pt-br` in the Resume select, including when those entries have no uploaded PDF
- Allow additional uploaded PDFs, each with a generated ID and a display name
- Store each PDF blob and its extracted text in IndexedDB in the extension
- Show the stored resumes, including additional uploads, in the Resume select
- Preserve application rows that already store `resumeId` `en` or `pt-br`
- Accept PDF files only
- Record when a PDF has no extractable text
- Keep existing tracker behavior: add row, inline edit, sort, drawer, stages, timeline, notes, rejection, row colors, and job-title combobox
- `cd extension && npm test && npm run build` pass

**Must not:**

- Keep application details as a left column
- Place the details Drawer on the same side as the left menu
- Make Job finder open a page or change the current section
- Write extracted resume text to `agent-skills` or another folder outside the extension
- Send resume files or extracted text to a remote service
- Build the backend, the in-app agent, or Job finder search
- Remove EN or PT-BR from the Resume select
- Change the popup
- Switch the tracker UI kit from the existing Radix shadcn style to Base UI

**Out of scope:**

- Job finder results and job search
- In-app agent that summarizes career experience
- Small backend and hosted model API
- Applying stored PDFs to file inputs on job sites, and saving applications from job sites, as described in the deprecated `specs/deprecated/resume-tracker-capture.spec.md`
- Optical character recognition for scanned PDFs
- Renaming plans

## Tasks

### T1: Right details Drawer

**Phase:** 1

**Layers:** UI primitives (+), UI (~)

**Do:** Add the shadcn `Drawer` in `extension/` with `npx shadcn@latest add drawer`, using the existing `radix-nova` style. Rebuild `DetailDrawer` on that Drawer so application details open from the right, matching the shadcn Drawer Position demo. Keep the current details content: status, company, job title, stack, contact, rating, match level, timeline, add note, and Close. Open it from the row action “Open details”. Close it with Close, Escape, and the overlay. Keep Escape from closing details while the rejection dialog is open. Remove the left-column layout (`.layout-with-drawer` and the left `.drawer` column) so the table uses the full page width when details are closed or open. Keep `aria-label="Application details"` and `aria-label="Open details"`.

**Files:** `extension/package.json`, `extension/src/components/ui/drawer.tsx`, `extension/src/tracker/components/DetailDrawer.tsx`, `extension/src/tracker/App.tsx`, `extension/src/tracker/styles.css`

**Verify:** `cd extension && npm test && npm run build`. Manual: open details from a row and confirm the Drawer slides in from the right over the table; edit stack, contact, rating, match level, and a note; Close, Escape, and the overlay dismiss it; choose Rejected and confirm the rejection dialog leaves details open; the left column is gone.

### T2: Left navigation menu

**Layers:** UI (~)

**Do:** Add a left menu to the tracker page with Resume tracker, Job finder, and Resume manager. Use Lucide icons. Start collapsed with icons only. Add the `>>` / `<<` expand control. Show Resume tracker on first load. Switch the main area between Resume tracker and Resume manager. Render Job finder with a disabled color and `aria-disabled="true"`. Clicking Job finder, or activating it from the keyboard, does not change the section. Keep the details Drawer on the right, opposite the menu.

**Files:** `extension/src/tracker/App.tsx`, `extension/src/tracker/components/SideMenu.tsx`, `extension/src/tracker/styles.css` or tracker Tailwind classes

**Verify:** `cd extension && npm test && npm run build`. Manual: the menu starts as icons; `>>` shows the labels; Resume tracker shows the table; Job finder looks disabled and clicking it leaves the current section unchanged; Resume manager opens its page; opening application details shows the Drawer on the right, with the menu still on the left.

### T3: Resume storage and text extraction

**Layers:** Domain (~), Repository (~), Service (+)

**Do:** Change `ResumeId` to a string so generated IDs are valid. Implement resume persistence in the existing `resumes` store: ID, display name, filename, PDF blob, extracted text, extraction status, upload time, and update time. Keep `en` and `pt-br` as the IDs of the built-in EN and PT-BR entries. Extract embedded text from each uploaded PDF inside the extension and save it with that resume. Record when extraction finds no text or fails.

**Files:** `extension/src/domain/resume.ts`, `extension/src/storage/repositories/resume.repository.ts`, `extension/src/application/services/resume.service.ts`, `extension/src/storage/db.ts`, related tests

**Verify:** `cd extension && npm test`. Upload a text-based PDF in a test, reload the repository, and confirm the blob and extracted text remain. A PDF without text is stored with a status that says no text was found.

### T4: Resume manager page

**Layers:** UI (+), Hooks (+)

**Do:** Build Resume manager as the upload page opened from its menu item. List EN, PT-BR, and additional resumes. Allow uploading a PDF for EN, uploading a PDF for PT-BR, and uploading additional PDFs. Uploading again for EN or PT-BR replaces that entry's file and extracted text. Default an additional resume's display name to its filename without `.pdf`. Show each resume's filename and whether text extraction succeeded.

**Files:** `extension/src/tracker/components/ResumeManager.tsx`, `extension/src/tracker/hooks/useResumes.ts`, `extension/src/tracker/App.tsx`

**Verify:** `cd extension && npm test && npm run build`. Manual: upload EN, PT-BR, and two extra PDFs; reload the extension and confirm all remain; upload a new EN PDF and confirm it replaces the previous EN file; a non-PDF file is rejected.

### T5: Resume select uses stored resumes

**Layers:** Service (~), UI (~)

**Do:** Fill the tracker Resume select with None, EN, PT-BR, and the additional stored resumes. Update `normalizeResumeId` so IDs of stored additional resumes are saved. Continue accepting `en`, `pt-br`, and null.

**Files:** `extension/src/tracker/components/ApplicationsTable.tsx`, `extension/src/application/services/application.service.ts`, `extension/src/tracker/components/ApplicationsTable.test.tsx`, `extension/src/application/services/application.service.test.ts`

**Verify:** `cd extension && npm test && npm run build`. Manual: an existing row set to EN or PT-BR keeps that label; choose an additional uploaded resume on a row, reload, and confirm the choice remains.

## Done

- [ ] Application details open in a shadcn Drawer from the right
- [ ] Left menu shows Resume tracker, Job finder, and Resume manager as icons, and expands to show labels
- [ ] Resume tracker is the default view
- [ ] Job finder appears disabled, uses a disabled color, and cannot be selected
- [ ] Details Drawer stays on the right, opposite the left menu
- [ ] Resume manager stores any number of PDFs and their extracted text in the extension
- [ ] EN and PT-BR remain in the Resume select
- [ ] Additional uploaded resumes appear in the Resume select and persist on application rows
- [ ] No extracted text is written outside the extension
- [ ] `cd extension && npm test && npm run build` pass
