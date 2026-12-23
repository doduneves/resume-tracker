import { useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  BUILTIN_RESUME_EN,
  BUILTIN_RESUME_PT_BR,
  isBuiltinResumeId,
  type Resume,
  type ResumeExtractionStatus,
} from "../../domain/resume";
import { useResumes } from "../hooks/useResumes";

const STATUS_LABELS: Record<ResumeExtractionStatus, string> = {
  extracted: "Text extracted",
  "no-text": "No text found",
  failed: "Text extraction failed",
};

export function ResumeManager() {
  const { resumes, error, loading, uploadBuiltin, uploadAdditional } =
    useResumes();
  const additionalInput = useRef<HTMLInputElement>(null);
  const en = resumes.find((resume) => resume.id === BUILTIN_RESUME_EN);
  const ptBr = resumes.find((resume) => resume.id === BUILTIN_RESUME_PT_BR);
  const additional = resumes.filter((resume) => !isBuiltinResumeId(resume.id));

  return (
    <main className="page">
      <header className="header">
        <div>
          <h1>Resume manager</h1>
          <p className="muted">
            Upload PDF resumes. Files and extracted text stay in this extension.
          </p>
        </div>
      </header>
      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : null}
      {loading ? <p className="muted">Loading resumes…</p> : null}
      <section className="resume-list">
        <ResumeSlot
          title="EN"
          resume={en}
          inputLabel="Upload EN PDF"
          onFile={(file) => void uploadBuiltin(BUILTIN_RESUME_EN, file)}
        />
        <ResumeSlot
          title="PT-BR"
          resume={ptBr}
          inputLabel="Upload PT-BR PDF"
          onFile={(file) => void uploadBuiltin(BUILTIN_RESUME_PT_BR, file)}
        />
        {additional.map((resume) => (
          <article key={resume.id} className="resume-card">
            <h2>{resume.displayName}</h2>
            <ResumeDetails resume={resume} />
          </article>
        ))}
      </section>
      <div className="resume-upload">
        <input
          ref={additionalInput}
          className="sr-only"
          type="file"
          accept=".pdf,application/pdf"
          aria-label="Upload additional PDF"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) {
              void uploadAdditional(file);
            }
          }}
        />
        <Button type="button" onClick={() => additionalInput.current?.click()}>
          Upload additional PDF
        </Button>
      </div>
    </main>
  );
}

function ResumeSlot({
  title,
  resume,
  inputLabel,
  onFile,
}: {
  title: string;
  resume: Resume | undefined;
  inputLabel: string;
  onFile: (file: File) => void;
}) {
  const input = useRef<HTMLInputElement>(null);

  return (
    <article className="resume-card">
      <h2>{title}</h2>
      {resume ? (
        <ResumeDetails resume={resume} />
      ) : (
        <p className="muted">No PDF uploaded</p>
      )}
      <input
        ref={input}
        className="sr-only"
        type="file"
        accept=".pdf,application/pdf"
        aria-label={inputLabel}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) {
            onFile(file);
          }
        }}
      />
      <Button type="button" variant="outline" onClick={() => input.current?.click()}>
        {resume ? "Replace PDF" : "Upload PDF"}
      </Button>
    </article>
  );
}

function ResumeDetails({ resume }: { resume: Resume }) {
  return (
    <p className="muted">
      {resume.filename} · {STATUS_LABELS[resume.extractionStatus]}
    </p>
  );
}
