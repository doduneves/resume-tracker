import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createTrackerServices } from "../bootstrap";
import { App } from "./App";
import { ApplicationServiceProvider } from "./hooks/ApplicationServiceContext";
import { ResumeServiceProvider } from "./hooks/ResumeServiceContext";
import { VocabularyServiceProvider } from "./hooks/VocabularyServiceContext";
import "../index.css";
import "./styles.css";

async function boot() {
  const rootElement = document.getElementById("root");
  if (!rootElement) {
    throw new Error("Tracker root element is missing");
  }

  const { applications, vocabulary, resumes } = await createTrackerServices();

  createRoot(rootElement).render(
    <StrictMode>
      <ApplicationServiceProvider value={applications}>
        <VocabularyServiceProvider value={vocabulary}>
          <ResumeServiceProvider value={resumes}>
            <App />
          </ResumeServiceProvider>
        </VocabularyServiceProvider>
      </ApplicationServiceProvider>
    </StrictMode>,
  );
}

void boot();
