import { indexedDB } from "fake-indexeddb";
import { afterEach, describe, expect, it } from "vitest";
import { BUILTIN_RESUME_EN } from "../../domain/resume";
import { DB_NAME, openDatabase } from "../../storage/db";
import { ResumeRepository } from "../../storage/repositories/resume.repository";
import { ResumeService } from "./resume.service";
import {
  nonPdfFile,
  pdfFileWithoutText,
  pdfFileWithText,
} from "../../test/pdfFixtures";

describe("ResumeService", () => {
  let db: IDBDatabase | undefined;

  afterEach(() => {
    db?.close();
    indexedDB.deleteDatabase(DB_NAME);
  });

  it("stores a text-based PDF with its extracted text", async () => {
    const service = await createService();

    const stored = await service.uploadBuiltin(
      BUILTIN_RESUME_EN,
      pdfFileWithText("Senior engineer"),
    );
    db?.close();
    db = await openDatabase();
    const reloaded = await new ResumeRepository(db).getById(stored.id);

    expect(reloaded?.extractionStatus).toBe("extracted");
    expect(reloaded?.extractedText).toContain("Senior engineer");
    expect(reloaded?.displayName).toBe("EN");
    expect(await readBytes(reloaded?.blob)).toEqual(
      await readBytes(pdfFileWithText("Senior engineer")),
    );
  });

  it("stores a PDF with no text as no-text", async () => {
    const service = await createService();

    const stored = await service.uploadAdditional(pdfFileWithoutText("blank.pdf"));

    expect(stored.extractionStatus).toBe("no-text");
    expect(stored.extractedText).toBe("");
    expect(stored.displayName).toBe("blank");
    expect(stored.filename).toBe("blank.pdf");
  });

  it("rejects a non-PDF file", async () => {
    const service = await createService();

    await expect(service.uploadAdditional(nonPdfFile())).rejects.toThrow(
      /Only PDF files/,
    );
  });

  async function createService() {
    db = await openDatabase();
    return new ResumeService(new ResumeRepository(db));
  }
});

function readBytes(blob: Blob | undefined): Promise<Uint8Array> {
  if (!blob) {
    return Promise.resolve(new Uint8Array());
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer));
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(blob);
  });
}
