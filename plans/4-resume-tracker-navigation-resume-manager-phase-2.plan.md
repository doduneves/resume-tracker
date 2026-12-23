---
name: "Resume Tracker navigation — Phase 2: Left navigation menu"
overview: "Add the collapsible left menu while details stay in the right Drawer."
todos:
  - id: "8d5f3b02-4c69-4e27-a081-2b9d6f3e5c74"
    content: "T2: Left navigation menu"
    status: completed
isProject: false
---

# Resume Tracker navigation — Phase 2

**Spec:** [`specs/4-resume-tracker-navigation-resume-manager.spec.md`](../specs/4-resume-tracker-navigation-resume-manager.spec.md)  
Full context: [`plans/4-resume-tracker-navigation-resume-manager.plan.md`](4-resume-tracker-navigation-resume-manager.plan.md)

**Branch:** `feat/rtnrm-2-left-menu` (base: `main` after Phase 1 merge)  
**Spec tasks:** T2  
**Shippable:** Yes — navigation works. PDF upload lands in Phase 3.

**Phase boundary:** Left menu, section switch, and disabled Job finder. A Resume manager section shell is allowed so the menu item can open a page. Do not implement PDF storage, extraction, or Resume select changes. Keep the details Drawer on the right.

**Migration (this phase):** Not required

## Execution order

#### Session: T2 — Left navigation menu

**Todo id:** `8d5f3b02-4c69-4e27-a081-2b9d6f3e5c74`  
**Depends on:** T1  
**Focus:** Icon menu with Resume tracker, Job finder, Resume manager, and `>>` / `<<`. Default to Resume tracker. Job finder is disabled and does nothing. Details Drawer stays on the right.

**Verify:** `cd extension && npm test && npm run build`. Manual: menu starts as icons; `>>` shows labels; Resume tracker shows the table; Job finder looks disabled and does not change section; Resume manager opens its page; details Drawer is on the right.

**Done when:** [ ] Verify passes; [ ] todo status → `completed`; [ ] commit on `feat/rtnrm-2-left-menu`

## Automated tests

```bash
cd extension && npm test && npm run build
```

- [ ] Existing tracker tests still pass
- [ ] Job finder uses `aria-disabled="true"` and does not change the section

## Manual tests

Load the extension as in `extension/README.md`.

1. Left menu starts as icons with tooltips and accessible names.
2. `>>` expands labels and becomes `<<`. The current item is marked.
3. Resume tracker is the default and shows the table.
4. Job finder looks disabled. Click and keyboard activation leave the section unchanged.
5. Resume manager opens its section.
6. Open details. The Drawer is on the right. The menu stays on the left.

**Regression scope:** Phase 1 Drawer behavior must still pass.

## Phase milestone

- [ ] T2 complete
- [ ] YAML todos in this file and the master plan are `completed`
- [ ] Automated tests pass
- [ ] Manual tests pass
- [ ] Phase 1 regression checks pass
- [ ] PR from `feat/rtnrm-2-left-menu` → `main` reviewed and merged
