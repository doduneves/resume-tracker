import { blobFromBytes, readBlobBytes, toArrayBuffer } from "../blobBytes";
import type { Resume, ResumeId } from "../../domain/resume";
import { RESUMES_STORE } from "../db";

type StoredResume = Omit<Resume, "blob"> & {
  pdf: ArrayBuffer;
};

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("IndexedDB request failed"));
  });
}

function transactionDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () =>
      reject(tx.error ?? new Error("IndexedDB transaction failed"));
    tx.onabort = () =>
      reject(tx.error ?? new Error("IndexedDB transaction aborted"));
  });
}

export class ResumeRepository {
  constructor(private readonly db: IDBDatabase) {}

  async list(): Promise<Resume[]> {
    const tx = this.db.transaction(RESUMES_STORE, "readonly");
    const done = transactionDone(tx);
    const store = tx.objectStore(RESUMES_STORE);
    const rows = await requestToPromise(store.getAll());
    await done;
    return (rows as StoredResume[]).map(toResume);
  }

  async getById(id: ResumeId): Promise<Resume | undefined> {
    const tx = this.db.transaction(RESUMES_STORE, "readonly");
    const done = transactionDone(tx);
    const store = tx.objectStore(RESUMES_STORE);
    const row = await requestToPromise(store.get(id));
    await done;
    return row ? toResume(row as StoredResume) : undefined;
  }

  async put(record: Resume): Promise<Resume> {
    const pdf = await readBlobBytes(record.blob);
    const tx = this.db.transaction(RESUMES_STORE, "readwrite");
    const done = transactionDone(tx);
    const store = tx.objectStore(RESUMES_STORE);
    const stored: StoredResume = {
      id: record.id,
      displayName: record.displayName,
      filename: record.filename,
      pdf: toArrayBuffer(pdf),
      extractedText: record.extractedText,
      extractionStatus: record.extractionStatus,
      uploadedAt: record.uploadedAt,
      updatedAt: record.updatedAt,
    };
    await requestToPromise(store.put(stored));
    await done;
    return toResume(stored);
  }

  async delete(id: ResumeId): Promise<void> {
    const tx = this.db.transaction(RESUMES_STORE, "readwrite");
    const done = transactionDone(tx);
    const store = tx.objectStore(RESUMES_STORE);
    await requestToPromise(store.delete(id));
    await done;
  }
}

function toResume(record: StoredResume): Resume {
  return {
    id: record.id,
    displayName: record.displayName,
    filename: record.filename,
    blob: blobFromBytes(new Uint8Array(record.pdf)),
    extractedText: record.extractedText,
    extractionStatus: record.extractionStatus,
    uploadedAt: record.uploadedAt,
    updatedAt: record.updatedAt,
  };
}
