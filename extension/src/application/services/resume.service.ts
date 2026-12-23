import {
  BUILTIN_RESUME_EN,
  BUILTIN_RESUME_PT_BR,
  builtinResumeDisplayName,
  displayNameFromFilename,
  isBuiltinResumeId,
  type Resume,
  type ResumeId,
} from "../../domain/resume";
import type { ResumeRepository } from "../../storage/repositories/resume.repository";
import { extractPdfText } from "./extractPdfText";

export class ResumeService {
  constructor(private readonly resumes: ResumeRepository) {}

  async list(): Promise<Resume[]> {
    const rows = await this.resumes.list();
    return rows.sort((a, b) => a.displayName.localeCompare(b.displayName));
  }

  async getById(id: ResumeId): Promise<Resume | undefined> {
    return this.resumes.getById(id);
  }

  async uploadBuiltin(id: typeof BUILTIN_RESUME_EN | typeof BUILTIN_RESUME_PT_BR, file: File): Promise<Resume> {
    return this.storeResume({
      id,
      displayName: builtinResumeDisplayName(id) ?? id,
      file,
    });
  }

  async uploadAdditional(file: File): Promise<Resume> {
    return this.storeResume({
      id: crypto.randomUUID(),
      displayName: displayNameFromFilename(file.name),
      file,
    });
  }

  private async storeResume({
    id,
    displayName,
    file,
  }: {
    id: ResumeId;
    displayName: string;
    file: File;
  }): Promise<Resume> {
    assertPdfFile(file);

    const existing = await this.resumes.getById(id);
    const now = new Date().toISOString();
    const extraction = await extractPdfText(file);
    const record: Resume = {
      id,
      displayName: isBuiltinResumeId(id)
        ? (builtinResumeDisplayName(id) ?? displayName)
        : displayName,
      filename: file.name,
      blob: file,
      extractedText: extraction.text,
      extractionStatus: extraction.status,
      uploadedAt: existing?.uploadedAt ?? now,
      updatedAt: now,
    };
    return this.resumes.put(record);
  }
}

export function isPdfFile(file: File): boolean {
  const type = file.type.toLowerCase();
  return type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
}

function assertPdfFile(file: File): void {
  if (!isPdfFile(file)) {
    throw new Error("Only PDF files can be uploaded");
  }
}
