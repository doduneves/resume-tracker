import { indexedDB } from "fake-indexeddb";
import { afterEach, describe, expect, it } from "vitest";
import { DB_NAME, openDatabase } from "../db";
import { ResumeRepository } from "./resume.repository";
import type { Resume } from "../../domain/resume";

describe("ResumeRepository", () => {
  let db: IDBDatabase | undefined;

  afterEach(() => {
    db?.close();
    indexedDB.deleteDatabase(DB_NAME);
  });

  it("keeps the PDF blob and extracted text after the database is reopened", async () => {
    db = await openDatabase();
    const repo = new ResumeRepository(db);
    const blob = new Blob(["%PDF-1.1 sample"], { type: "application/pdf" });
    const record: Resume = {
      id: "resume-1",
      displayName: "Resume",
      filename: "resume.pdf",
      blob,
      extractedText: "Hello from the resume",
      extractionStatus: "extracted",
      uploadedAt: "2026-12-23T12:00:00.000Z",
      updatedAt: "2026-12-23T12:00:00.000Z",
    };

    await repo.put(record);
    db.close();

    db = await openDatabase();
    const reloaded = await new ResumeRepository(db).getById("resume-1");

    expect(reloaded?.extractedText).toBe("Hello from the resume");
    expect(reloaded?.filename).toBe("resume.pdf");
    expect(await blobText(reloaded?.blob)).toBe("%PDF-1.1 sample");
  });
});

async function blobText(blob: Blob | undefined): Promise<string> {
  if (!blob) {
    return "";
  }
  const reader = new FileReader();
  const buffer = await new Promise<ArrayBuffer>((resolve, reject) => {
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(blob);
  });
  return new TextDecoder().decode(buffer);
}
