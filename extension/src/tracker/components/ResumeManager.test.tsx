import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Resume } from "../../domain/resume";
import { ResumeServiceProvider } from "../hooks/ResumeServiceContext";
import { ResumeManager } from "./ResumeManager";

describe("ResumeManager", () => {
  let root: Root;
  let container: HTMLDivElement;

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it("lists EN and PT-BR even when no PDFs are stored", async () => {
    await renderManager({
      list: vi.fn().mockResolvedValue([]),
    });

    expect(container.textContent).toContain("EN");
    expect(container.textContent).toContain("PT-BR");
    expect(container.textContent).toContain("No PDF uploaded");
  });

  it("uploads an additional PDF and shows its filename and status", async () => {
    const stored: Resume[] = [];
    const uploadAdditional = vi.fn(async (file: File) => {
      const resume = sampleResume({
        id: "extra-1",
        displayName: "Backend",
        filename: file.name,
      });
      stored.push(resume);
      return resume;
    });

    await renderManager({
      list: vi.fn(async () => [...stored]),
      uploadAdditional,
    });

    const input = container.querySelector(
      'input[aria-label="Upload additional PDF"]',
    ) as HTMLInputElement;
    const file = new File(["%PDF"], "Backend.pdf", { type: "application/pdf" });

    await act(async () => {
      Object.defineProperty(input, "files", { value: [file] });
      input.dispatchEvent(new Event("change", { bubbles: true }));
      await Promise.resolve();
    });

    expect(uploadAdditional).toHaveBeenCalledWith(file);
    expect(container.textContent).toContain("Backend");
    expect(container.textContent).toContain("Backend.pdf");
    expect(container.textContent).toContain("Text extracted");
  });

  it("shows an error when a non-PDF file is rejected", async () => {
    await renderManager({
      list: vi.fn().mockResolvedValue([]),
      uploadAdditional: vi
        .fn()
        .mockRejectedValue(new Error("Only PDF files can be uploaded")),
    });

    const input = container.querySelector(
      'input[aria-label="Upload additional PDF"]',
    ) as HTMLInputElement;
    const file = new File(["notes"], "notes.txt", { type: "text/plain" });

    await act(async () => {
      Object.defineProperty(input, "files", { value: [file] });
      input.dispatchEvent(new Event("change", { bubbles: true }));
      await Promise.resolve();
    });

    expect(container.querySelector('[role="alert"]')?.textContent).toContain(
      "Only PDF files can be uploaded",
    );
  });

  async function renderManager(service: {
    list: () => Promise<Resume[]>;
    uploadBuiltin?: (id: "en" | "pt-br", file: File) => Promise<Resume>;
    uploadAdditional?: (file: File) => Promise<Resume>;
  }) {
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);

    await act(async () => {
      root.render(
        <ResumeServiceProvider value={service as never}>
          <ResumeManager />
        </ResumeServiceProvider>,
      );
      await Promise.resolve();
    });
  }
});

function sampleResume(overrides: Partial<Resume>): Resume {
  return {
    id: "en",
    displayName: "EN",
    filename: "en.pdf",
    blob: new Blob(["%PDF"], { type: "application/pdf" }),
    extractedText: "text",
    extractionStatus: "extracted",
    uploadedAt: "2026-12-23T12:00:00.000Z",
    updatedAt: "2026-12-23T12:00:00.000Z",
    ...overrides,
  };
}
