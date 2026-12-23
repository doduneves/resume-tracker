import { createContext, useContext } from "react";
import type { ResumeService } from "../../application/services/resume.service";

const ResumeServiceContext = createContext<ResumeService | null>(null);

export const ResumeServiceProvider = ResumeServiceContext.Provider;

export function useResumeService(): ResumeService {
  const service = useContext(ResumeServiceContext);
  if (!service) {
    throw new Error("ResumeService is not provided");
  }
  return service;
}
