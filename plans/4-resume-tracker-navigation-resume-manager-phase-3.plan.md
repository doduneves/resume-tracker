---
name: "Resume Tracker navigation — Phase 3: Resume manager and select"
overview: "Store uploaded resume PDFs and offer them in the tracker Resume select."
todos:
  - id: "9e6a4c13-5d70-4f38-b192-3c0e7a4f6d85"
    content: "T3: Resume storage and text extraction"
    status: completed
  - id: "a07b5d24-6e81-4049-82a3-4d1f8b5a7e96"
    content: "T4: Resume manager page"
    status: completed
  - id: "b18c6e35-7f92-415a-93b4-5e2a9c6b8f07"
    content: "T5: Resume select uses stored resumes"
    status: completed
isProject: false
---

# Resume Tracker navigation — Phase 3

**Spec:** [`specs/4-resume-tracker-navigation-resume-manager.spec.md`](../specs/4-resume-tracker-navigation-resume-manager.spec.md)  
Full context: [`plans/4-resume-tracker-navigation-resume-manager.plan.md`](4-resume-tracker-navigation-resume-manager.plan.md)

**Branch:** `feat/rtnrm-3-resume-manager` (base: `main` after Phase 2 merge)  
**Spec tasks:** T3–T5  
**Shippable:** Yes — uploads persist and the Resume select can save stored resumes.

**Phase boundary:** Resume domain, repository, extraction service, Resume manager upload page, and Resume select. Keep `en` and `pt-br`. Do not write extracted text outside the extension. Do not build Job finder, the backend, or the in-app agent.

**Migration (this phase):** Required — `ResumeId` becomes a string and resume records gain blob, extracted text, and status fields. Keep application rows that already store `en` or `pt-br`. No one-off scripts.

## Execution order

#### Session: T3 — Resume storage and text extraction

**Todo id:** `9e6a4c13-5d70-4f38-b192-3c0e7a4f6d85`  
**Depends on:** T2  
**Focus:** String `ResumeId`; persist resumes in the existing `resumes` store; extract embedded PDF text locally; record empty or failed extraction.

**Verify:** `cd extension && npm test`. Text-based PDF blob and extracted text survive reload. A PDF without text stores a no-text status.

**Done when:** [ ] Verify passes; [ ] todo status → `completed`; [ ] commit on `feat/rtnrm-3-resume-manager`

#### Session: T4 — Resume manager page

**Todo id:** `a07b5d24-6e81-4049-82a3-4d1f8b5a7e96`  
**Depends on:** T3  
**Focus:** Upload EN, PT-BR, and additional PDFs. Re-upload replaces EN or PT-BR. Additional names default to the filename without `.pdf`. Reject non-PDF files.

**Verify:** `cd extension && npm test && npm run build`. Manual: uploads persist after reload; new EN PDF replaces the previous EN file; non-PDF is rejected.

**Done when:** [ ] Verify passes; [ ] todo status → `completed`; [ ] commit on `feat/rtnrm-3-resume-manager`

#### Session: T5 — Resume select uses stored resumes

**Todo id:** `b18c6e35-7f92-415a-93b4-5e2a9c6b8f07`  
**Depends on:** T3, T4  
**Focus:** Resume select lists None, EN, PT-BR, and additional stored resumes. Save generated IDs. Keep `en`, `pt-br`, and null.

**Verify:** `cd extension && npm test && npm run build`. Manual: existing EN or PT-BR rows keep those labels; an additional uploaded resume stays selected after reload.

**Done when:** [ ] Verify passes; [ ] todo status → `completed`; [ ] commit on `feat/rtnrm-3-resume-manager`

## Automated tests

```bash
cd extension && npm test && npm run build
```

- [ ] Resume repository round-trip keeps blob and extracted text
- [ ] PDF with no text stores a no-text status
- [ ] `normalizeResumeId` accepts stored additional IDs, `en`, `pt-br`, and null

## Manual tests

Load the extension as in `extension/README.md`.

1. Open Resume manager and upload EN, PT-BR, and two extra PDFs. Reload and confirm all remain.
2. Upload a new EN PDF and confirm it replaces the previous EN file.
3. A non-PDF file is rejected.
4. Existing EN or PT-BR rows keep those labels.
5. Choose an additional uploaded resume, reload, and confirm the choice remains.
6. Details still open in the right Drawer. The left menu still works.

**Regression scope:** Phase 1 Drawer and Phase 2 menu behavior must still pass.

## Phase milestone

- [ ] T3–T5 complete
- [ ] YAML todos in this file and the master plan are `completed`
- [ ] Migration verified: existing EN / PT-BR rows still load; new resume records persist
- [ ] Automated tests pass
- [ ] Manual tests pass
- [ ] Phase 1 and Phase 2 regression checks pass
- [ ] PR from `feat/rtnrm-3-resume-manager` → `main` reviewed and merged
