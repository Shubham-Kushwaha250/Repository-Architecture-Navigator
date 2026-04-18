"use client";

import { useCallback, useRef, useState } from "react";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://127.0.0.1:8000";

export function UploadPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const pickFiles = useCallback((list: FileList | null) => {
    setError(null);
    setStatus(null);
    if (!list?.length) return;
    const next = list[0];
    if (!next.type.startsWith("audio/") && !/\.(mp3|wav|m4a|webm|ogg|flac)$/i.test(next.name)) {
      setError("Please choose an audio file.");
      return;
    }
    setFile(next);
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      pickFiles(e.dataTransfer.files);
    },
    [pickFiles]
  );

  const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  }, []);

  const submit = async () => {
    if (!file) {
      setError("Select an audio file first.");
      return;
    }
    setSubmitting(true);
    setError(null);
    setStatus(null);
    try {
      const form = new FormData();
      form.append("audio", file);
      const res = await fetch(`${API_BASE}/upload`, {
        method: "POST",
        body: form,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const detail =
          typeof data?.detail === "string"
            ? data.detail
            : Array.isArray(data?.detail)
              ? data.detail.map((d: { msg?: string }) => d.msg).join(" ")
              : res.statusText;
        throw new Error(detail || "Upload failed");
      }
      setStatus(
        typeof data?.message === "string"
          ? data.message
          : "Upload completed successfully."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card shadow-sm mb-5">
      <div className="card-body p-4">
        <h2 className="h4 card-title mb-3">Upload interview audio</h2>
        <div
          role="button"
          tabIndex={0}
          className={`border border-2 rounded-3 p-5 text-center mb-3 ${
            dragActive ? "border-primary bg-primary-subtle" : "border-secondary-subtle"
          }`}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onClick={() => inputRef.current?.click()}
        >
          <p className="mb-2 fw-medium">
            Drag and drop an audio file here, or click to browse
          </p>
          <p className="small text-muted mb-0">
            Supported: common audio formats (e.g. MP3, WAV, M4A, WebM)
          </p>
          <input
            ref={inputRef}
            type="file"
            accept="audio/*"
            className="d-none"
            onChange={(e) => pickFiles(e.target.files)}
          />
        </div>
        {file ? (
          <p className="small text-secondary mb-3">
            Selected: <span className="fw-medium">{file.name}</span> (
            {(file.size / (1024 * 1024)).toFixed(2)} MB)
          </p>
        ) : (
          <p className="small text-muted mb-3">No file selected.</p>
        )}
        <div className="d-flex flex-wrap gap-2 align-items-center">
          <button
            type="button"
            className="btn btn-primary"
            onClick={submit}
            disabled={submitting || !file}
          >
            {submitting ? (
              <>
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                  aria-hidden="true"
                />
                Submitting…
              </>
            ) : (
              "Submit for Analysis"
            )}
          </button>
        </div>
        {status ? (
          <div className="alert alert-success mt-3 mb-0" role="status">
            {status}
          </div>
        ) : null}
        {error ? (
          <div className="alert alert-danger mt-3 mb-0" role="alert">
            {error}
          </div>
        ) : null}
      </div>
    </section>
  );
}
