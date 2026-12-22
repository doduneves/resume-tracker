# Resume Tracker — Navigation and Resume Manager

**Status:** Planned  
**Depends on:** `specs/3-resume-tracker-shadcn.spec.md`  
**Related:** `specs/deprecated/resume-tracker-capture.spec.md` (deprecated)

## Why

The tracker page has one view, the applications table, and its Resume column only offers the fixed choices EN and PT-BR. Resume PDFs need a place to be uploaded, and each uploaded PDF needs to be available in that Resume column. A left menu prepares the page for Resume manager and for a later Job finder.

## What

Add a collapsible left menu on the tracker page with Resume tracker, Job finder, and Resume manager. Resume tracker remains the default view. Job finder is a disabled menu item that cannot be clicked. Resume manager is an upload page for PDF files. It allows any number of PDFs, stores each PDF and its extracted text in the extension's IndexedDB, and lists those resumes in the Resume select on the tracker. EN and PT-BR remain available for existing application rows. Done when uploaded PDFs persist across reloads, their extracted text is stored in the extension, and the Resume select can save each uploaded resume on an application.

## Context

**Relevant files:**

- `extension/src/tracker/App.tsx` — tracker page shell, header, table, and left detail drawer
- `extension/src/tracker/styles.css` — `.layout`, `.layout-with-drawer`, and `.drawer`; the drawer is a left column
- `extension/src/tracker/components/ApplicationsTable.tsx` — Resume select with None, EN, and PT-BR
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
| UI | `extension/src/tracker/` | Menu, tracker table, and Resume manager | Hooks, Service, UI primitives |

**Dependency rules:**

- UI must not call Repository directly
- UI primitives must not import tracker, hooks, service, or domain
- Domain must not import React
- PDF text extraction stays in the extension and runs locally

**Patterns to follow:**

- Layering from `specs/1-resume-tracker-phase-1.spec.md`
- Tracker icons from `lucide-react`, as required by `specs/3-resume-tracker-shadcn.spec.md`
- Drawer remains a left column
- English UI copy
- Tests use Vitest

**Key decisions already made:**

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

## Constraints

**Must:**

- Show the left menu on the tracker page, collapsed to icons by default
- Give each icon-only menu item an accessible name and a tooltip: "Resume tracker", "Job finder", and "Resume manager"
- Expand the menu with `>>` to show labels, and show `<<` while it is expanded
- Mark the current menu item
- Open Resume tracker by default
- Show Job finder with a disabled color, `aria-disabled="true"`, and no action on click or keyboard activation
- Keep the details drawer as a left column, placed between the menu and the table when details are open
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

- Make Job finder open a page or change the current section
- Write extracted resume text to `agent-skills` or another folder outside the extension
- Send resume files or extracted text to a remote service
- Build the backend, the in-app agent, or Job finder search
- Remove EN or PT-BR from the Resume select
- Move the details drawer to the right
- Change the popup

**Out of scope:**

- Job finder results and job search
- In-app agent that summarizes career experience
- Small backend and hosted model API
- Applying stored PDFs to file inputs on job sites, and saving applications from job sites, as described in the deprecated `specs/deprecated/resume-tracker-capture.spec.md`
- Optical character recognition for scanned PDFs
- Renaming plans

## Tasks

### T1: Left navigation menu

**Layers:** UI (~)

**Do:** Add a left menu to the tracker page with Resume tracker, Job finder, and Resume manager. Use Lucide icons. Start collapsed with icons only. Add the `>>` / `<<` expand control. Show Resume tracker on first load. Switch the main area between Resume tracker and Resume manager. Render Job finder with a disabled color and `aria-disabled="true"`. Clicking Job finder, or activating it from the keyboard, does not change the section. Place an open details drawer to the right of the menu.

**Files:** `extension/src/tracker/App.tsx`, `extension/src/tracker/components/SideMenu.tsx`, `extension/src/tracker/styles.css` or tracker Tailwind classes

**Verify:** `cd extension && npm test && npm run build`. Manual: the menu starts as icons; `>>` shows the labels; Resume tracker shows the table; Job finder looks disabled and clicking it leaves the current section unchanged; Resume manager opens its page; opening application details keeps the drawer on the left of the table and to the right of the menu.

### T2: Resume storage and text extraction

**Layers:** Domain (~), Repository (~), Service (+)

**Do:** Change `ResumeId` to a string so generated IDs are valid. Implement resume persistence in the existing `resumes` store: ID, display name, filename, PDF blob, extracted text, extraction status, upload time, and update time. Keep `en` and `pt-br` as the IDs of the built-in EN and PT-BR entries. Extract embedded text from each uploaded PDF inside the extension and save it with that resume. Record when extraction finds no text or fails.

**Files:** `extension/src/domain/resume.ts`, `extension/src/storage/repositories/resume.repository.ts`, `extension/src/application/services/resume.service.ts`, `extension/src/storage/db.ts`, related tests

**Verify:** `cd extension && npm test`. Upload a text-based PDF in a test, reload the repository, and confirm the blob and extracted text remain. A PDF without text is stored with a status that says no text was found.

### T3: Resume manager page

**Layers:** UI (+), Hooks (+)

**Do:** Build Resume manager as the upload page opened from its menu item. List EN, PT-BR, and additional resumes. Allow uploading a PDF for EN, uploading a PDF for PT-BR, and uploading additional PDFs. Uploading again for EN or PT-BR replaces that entry's file and extracted text. Default an additional resume's display name to its filename without `.pdf`. Show each resume's filename and whether text extraction succeeded.

**Files:** `extension/src/tracker/components/ResumeManager.tsx`, `extension/src/tracker/hooks/useResumes.ts`, `extension/src/tracker/App.tsx`

**Verify:** `cd extension && npm test && npm run build`. Manual: upload EN, PT-BR, and two extra PDFs; reload the extension and confirm all remain; upload a new EN PDF and confirm it replaces the previous EN file; a non-PDF file is rejected.

### T4: Resume select uses stored resumes

**Layers:** Service (~), UI (~)

**Do:** Fill the tracker Resume select with None, EN, PT-BR, and the additional stored resumes. Update `normalizeResumeId` so IDs of stored additional resumes are saved. Continue accepting `en`, `pt-br`, and null.

**Files:** `extension/src/tracker/components/ApplicationsTable.tsx`, `extension/src/application/services/application.service.ts`, `extension/src/tracker/components/ApplicationsTable.test.tsx`, `extension/src/application/services/application.service.test.ts`

**Verify:** `cd extension && npm test && npm run build`. Manual: an existing row set to EN or PT-BR keeps that label; choose an additional uploaded resume on a row, reload, and confirm the choice remains.

## Done

- [ ] Left menu shows Resume tracker, Job finder, and Resume manager as icons, and expands to show labels
- [ ] Resume tracker is the default view
- [ ] Job finder appears disabled, uses a disabled color, and cannot be selected
- [ ] Details drawer stays a left column beside the menu
- [ ] Resume manager stores any number of PDFs and their extracted text in the extension
- [ ] EN and PT-BR remain in the Resume select
- [ ] Additional uploaded resumes appear in the Resume select and persist on application rows
- [ ] No extracted text is written outside the extension
- [ ] `cd extension && npm test && npm run build` pass
