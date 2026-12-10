import { useId, useState } from "react";
import api from "../api/api";
import type { Message } from "./Chat";

export default function FileUpload({
  tabID,
  setHistory,
}: {
  tabID: string;
  setHistory: React.Dispatch<React.SetStateAction<Message[]>>;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const inputId = useId();

  const upload = async () => {
    if (!file || uploading) return;

    const form = new FormData();
    form.append("file", file);
    form.append("tab_id", String(tabID));

    setUploading(true);
    try {
      await api.post("/upload", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setHistory((h) => [
        ...h,
        { role: "ai", text: `File "${file.name}" successfully indexed.` },
      ]);

      setFile(null);
    } catch {
      setHistory((h) => [
        ...h,
        {
          role: "ai",
          text: `Could not upload file "${file?.name}": issue connecting to the embedding model.`,
        },
      ]);
    } finally {
      setUploading(false);
    }
  };

  const clearFile = () => {
    if (uploading) return;
    setFile(null);
  };

  return (
    <div className={`file-attach${file ? " has-file" : ""}`}>
      <input
        id={inputId}
        className="file-upload-input"
        type="file"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
        disabled={uploading}
      />

      {!file ? (
        <label className="file-attach-btn" htmlFor={inputId}>
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path
              d="M21.44 11.05l-8.49 8.49a5.5 5.5 0 01-7.78-7.78l8.49-8.49a3.5 3.5 0 014.95 4.95l-8.49 8.49a1.5 1.5 0 01-2.12-2.12l7.78-7.78"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Attach file
        </label>
      ) : (
        <div className="file-attach-selected">
          <span className="file-attach-name" title={file.name}>
            {file.name}
          </span>
          <button
            type="button"
            className="file-attach-clear"
            onClick={clearFile}
            aria-label="Remove file"
            disabled={uploading}
          >
            ✕
          </button>
          <button
            className="upload-btn"
            type="button"
            onClick={upload}
            disabled={uploading}
          >
            {uploading ? "Indexing…" : "Index"}
          </button>
        </div>
      )}
    </div>
  );
}
