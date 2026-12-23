export type ResumeId = string;

export const BUILTIN_RESUME_EN = "en";
export const BUILTIN_RESUME_PT_BR = "pt-br";

export type ResumeExtractionStatus = "extracted" | "no-text" | "failed";

export interface Resume {
  id: ResumeId;
  displayName: string;
  filename: string;
  blob: Blob;
  extractedText: string;
  extractionStatus: ResumeExtractionStatus;
  uploadedAt: string;
  updatedAt: string;
}

export function isBuiltinResumeId(id: string): boolean {
  return id === BUILTIN_RESUME_EN || id === BUILTIN_RESUME_PT_BR;
}

export function builtinResumeDisplayName(id: string): string | null {
  if (id === BUILTIN_RESUME_EN) {
    return "EN";
  }
  if (id === BUILTIN_RESUME_PT_BR) {
    return "PT-BR";
  }
  return null;
}

export function displayNameFromFilename(filename: string): string {
  return filename.replace(/\.pdf$/i, "");
}
