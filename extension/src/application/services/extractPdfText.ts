import { getDocument, GlobalWorkerOptions } from "pdfjs-dist/legacy/build/pdf.mjs";
import workerSrc from "pdfjs-dist/legacy/build/pdf.worker.min.mjs?url";
import type { ResumeExtractionStatus } from "../../domain/resume";
import { readBlobBytes } from "../../storage/blobBytes";

if (!GlobalWorkerOptions.workerSrc) {
  GlobalWorkerOptions.workerSrc = workerSrc;
}

export async function extractPdfText(blob: Blob): Promise<{
  text: string;
  status: ResumeExtractionStatus;
}> {
  try {
    const data = await readBlobBytes(blob);
    const document = await getDocument({
      data,
      useSystemFonts: true,
    }).promise;
    const pages: string[] = [];

    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber);
      const content = await page.getTextContent();
      const pageText = content.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      if (pageText) {
        pages.push(pageText);
      }
    }

    const text = pages.join("\n").trim();
    return {
      text,
      status: text ? "extracted" : "no-text",
    };
  } catch {
    return { text: "", status: "failed" };
  }
}
