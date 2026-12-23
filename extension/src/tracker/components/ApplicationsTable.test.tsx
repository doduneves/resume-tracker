import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Application } from "../../domain/application";
import { DEFAULT_STAGES, TERMINAL_STATUSES } from "../../domain/status";
import { VocabularyServiceProvider } from "../hooks/VocabularyServiceContext";
import { ApplicationsTable } from "./ApplicationsTable";

describe("ApplicationsTable", () => {
  let root: Root;
  let container: HTMLDivElement;

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it("renders spec column order, default sort, and status row colors", async () => {
    const view = await renderTable({
      applications: [
        sample({ id: "applied", status: "Applied" }),
        sample({ id: "offer", status: "Offer" }),
        sample({ id: "rejected", status: "Rejected" }),
      ],
    });
    container = view.container;
    root = view.root;

    const headers = [...container.querySelectorAll("th")].map(
      (header) => header.textContent,
    );
    expect(headers).toEqual([
      "Company",
      "Job Title",
      "Status",
      "Stages",
      "Job URL",
      "Resume",
      "Next step",
      "Last Updated",
      "Salary",
      "Actions",
    ]);

    const lastUpdated = container.querySelector('th[aria-sort="descending"]');
    expect(lastUpdated?.textContent).toContain("Last Updated");
    expect(lastUpdated?.querySelector("svg.lucide-arrow-down")).not.toBeNull();
    expect(
      container.querySelector('button[aria-label="Open details"] svg.lucide-external-link'),
    ).not.toBeNull();
    expect(
      container.querySelector('button[aria-label="Delete"] svg.lucide-trash-2'),
    ).not.toBeNull();
    expect(
      container.querySelector('button[aria-label^="Remove "] svg.lucide-x'),
    ).not.toBeNull();

    expect(container.querySelector("tr.row-applied")).not.toBeNull();
    expect(container.querySelector("tr.row-in-progress")).not.toBeNull();
    expect(container.querySelector("tr.row-rejected")).not.toBeNull();
    expect(
      container.querySelector('button[aria-label="Open details"]'),
    ).not.toBeNull();
    expect(
      container.querySelector('button[aria-label="Delete"]'),
    ).not.toBeNull();

    expect(container.querySelector('[aria-label="Add stage"]')).not.toBeNull();
    expect(
      container.querySelector('input[aria-label="Next step"][type="date"]'),
    ).not.toBeNull();
    expect(
      container.querySelector('input[aria-label="Last Updated"][type="date"]'),
    ).not.toBeNull();
  });

  it("lists terminals plus that row’s stages and saves status through updateStatus", async () => {
    const update = vi.fn();
    const updateStatus = vi.fn();
    const onRejectRequest = vi.fn();
    const view = await renderTable({
      applications: [
        sample({
          id: "row-1",
          status: "Applied",
          stages: ["Onsite"],
        }),
      ],
      update,
      updateStatus,
      onRejectRequest,
    });
    container = view.container;
    root = view.root;

    const statusSelect = container.querySelector(
      'select[aria-label="Status"]',
    ) as HTMLSelectElement;
    expect([...statusSelect.options].map((option) => option.value)).toEqual([
      ...TERMINAL_STATUSES,
      "Onsite",
    ]);

    act(() => {
      statusSelect.value = "Offer";
      statusSelect.dispatchEvent(new Event("change", { bubbles: true }));
    });

    expect(updateStatus).toHaveBeenCalledWith("row-1", "Offer");
    expect(update).not.toHaveBeenCalled();
    expect(onRejectRequest).not.toHaveBeenCalled();
  });

  it("opens the rejection flow instead of updateStatus when Rejected is chosen", async () => {
    const updateStatus = vi.fn();
    const onRejectRequest = vi.fn();
    const view = await renderTable({
      applications: [sample({ id: "row-1", status: "Applied" })],
      updateStatus,
      onRejectRequest,
    });
    container = view.container;
    root = view.root;

    const statusSelect = container.querySelector(
      'select[aria-label="Status"]',
    ) as HTMLSelectElement;

    act(() => {
      statusSelect.value = "Rejected";
      statusSelect.dispatchEvent(new Event("change", { bubbles: true }));
    });

    expect(onRejectRequest).toHaveBeenCalledWith("row-1");
    expect(updateStatus).not.toHaveBeenCalled();
  });

  it("lists EN, PT-BR, and additional stored resumes", async () => {
    const view = await renderTable({
      applications: [sample({ id: "row-1", resumeId: "en" })],
      resumes: [
        {
          id: "extra-1",
          displayName: "Backend",
          filename: "Backend.pdf",
          blob: new Blob(["%PDF"], { type: "application/pdf" }),
          extractedText: "text",
          extractionStatus: "extracted",
          uploadedAt: "2026-12-23T12:00:00.000Z",
          updatedAt: "2026-12-23T12:00:00.000Z",
        },
      ],
    });
    container = view.container;
    root = view.root;

    const resumeSelect = container.querySelector(
      'select[aria-label="Resume"]',
    ) as HTMLSelectElement;
    expect([...resumeSelect.options].map((option) => option.textContent)).toEqual([
      "None",
      "EN",
      "PT-BR",
      "Backend",
    ]);
    expect(resumeSelect.value).toBe("en");
  });

  it("deletes a row only after confirm", async () => {
    const remove = vi.fn();
    const confirm = vi.spyOn(window, "confirm");
    const view = await renderTable({
      applications: [sample({ id: "row-1" })],
      remove,
    });
    container = view.container;
    root = view.root;

    const deleteButton = container.querySelector(
      'button[aria-label="Delete"]',
    ) as HTMLButtonElement;

    try {
      confirm.mockReturnValueOnce(false);
      act(() => {
        deleteButton.click();
      });
      expect(remove).not.toHaveBeenCalled();

      confirm.mockReturnValueOnce(true);
      act(() => {
        deleteButton.click();
      });
      expect(remove).toHaveBeenCalledWith("row-1");
    } finally {
      confirm.mockRestore();
    }
  });
});

async function renderTable({
  applications,
  update = () => undefined,
  updateStatus = () => undefined,
  onRejectRequest = () => undefined,
  remove = () => undefined,
  resumes = [],
}: {
  applications: Application[];
  update?: () => void;
  updateStatus?: (id: string, status: string) => void;
  onRejectRequest?: (id: string) => void;
  remove?: (id: string) => void;
  resumes?: {
    id: string;
    displayName: string;
    filename: string;
    blob: Blob;
    extractedText: string;
    extractionStatus: "extracted" | "no-text" | "failed";
    uploadedAt: string;
    updatedAt: string;
  }[];
}) {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  const vocabulary = {
    listJobTitles: vi.fn().mockResolvedValue(["Engineer"]),
    addJobTitle: vi.fn(),
  };

  act(() => {
    root.render(
      <VocabularyServiceProvider value={vocabulary as never}>
        <ApplicationsTable
          applications={applications}
          loading={false}
          selectedId={null}
          remove={remove}
          update={update}
          updateStatus={updateStatus}
          onOpenDetails={() => undefined}
          onRejectRequest={onRejectRequest}
          sortField="lastUpdated"
          sortDirection="desc"
          sortBy={() => undefined}
          resumes={resumes}
        />
      </VocabularyServiceProvider>,
    );
  });
  await act(async () => {
    await Promise.resolve();
  });

  return { container, root };
}

function sample(overrides: Partial<Application>): Application {
  return {
    id: "id",
    company: "Acme",
    status: "Applied",
    jobTitle: "Engineer",
    nextStep: "2026-09-12",
    lastUpdated: "2026-09-10",
    salary: "",
    rating: null,
    matchLevel: "",
    stack: [],
    jobUrl: "",
    resumeId: null,
    stages: [...DEFAULT_STAGES],
    contact: "",
    timeline: [],
    appliedAt: "2026-09-01",
    ...overrides,
  };
}
