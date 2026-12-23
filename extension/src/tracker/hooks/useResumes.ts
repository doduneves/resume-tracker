import { useCallback, useEffect, useState } from "react";
import type { Resume } from "../../domain/resume";
import { useResumeService } from "./ResumeServiceContext";

export function useResumes() {
  const service = useResumeService();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const rows = await service.list();
      setResumes(rows);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Failed to load resumes");
    } finally {
      setLoading(false);
    }
  }, [service]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const uploadBuiltin = useCallback(
    async (id: "en" | "pt-br", file: File) => {
      try {
        await service.uploadBuiltin(id, file);
        await refresh();
      } catch (cause) {
        setError(
          cause instanceof Error ? cause.message : "Failed to upload resume",
        );
      }
    },
    [refresh, service],
  );

  const uploadAdditional = useCallback(
    async (file: File) => {
      try {
        await service.uploadAdditional(file);
        await refresh();
      } catch (cause) {
        setError(
          cause instanceof Error ? cause.message : "Failed to upload resume",
        );
      }
    },
    [refresh, service],
  );

  return {
    resumes,
    error,
    loading,
    refresh,
    uploadBuiltin,
    uploadAdditional,
  };
}
