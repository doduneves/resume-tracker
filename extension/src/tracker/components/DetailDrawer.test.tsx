import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Application } from "../../domain/application";
import { DEFAULT_STAGES } from "../../domain/status";
import { VocabularyServiceProvider } from "../hooks/VocabularyServiceContext";
import { DetailDrawer } from "./DetailDrawer";

describe("DetailDrawer", () => {
  let root: Root;
  let container: HTMLDivElement;

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it("portals application details onto document.body", () => {
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
    const vocabulary = {
      addStackTag: vi.fn(),
    };

    act(() => {
      root.render(
        <VocabularyServiceProvider value={vocabulary as never}>
          <DetailDrawer
            application={sample()}
            open
            onClose={() => undefined}
            update={() => undefined}
            addNote={() => undefined}
          />
        </VocabularyServiceProvider>,
      );
    });

    const details = document.body.querySelector(
      '[aria-label="Application details"]',
    );
    expect(details).not.toBeNull();
    expect(container.contains(details)).toBe(false);
    expect(details?.textContent).toContain("Acme");
    expect(details?.textContent).toContain("Engineer");
    expect(
      [...document.body.querySelectorAll("button")].some(
        (button) => button.textContent === "Close",
      ),
    ).toBe(true);
  });
});

function sample(): Application {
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
  };
}
