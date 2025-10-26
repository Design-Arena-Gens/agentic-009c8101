"use client";

import Image from "next/image";
import { ChangeEvent, DragEvent, useCallback, useMemo, useRef, useState } from "react";
import styles from "./page.module.css";
import { UPSCALE_TARGET, upscaleTo4K } from "@/lib/upscale";

type StatusState =
  | { type: "idle" }
  | { type: "processing"; fileName: string }
  | { type: "error"; message: string }
  | { type: "done"; fileName: string };

export default function Home() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<StatusState>({ type: "idle" });
  const [originalSrc, setOriginalSrc] = useState<string | null>(null);
  const [enhancedSrc, setEnhancedSrc] = useState<string | null>(null);
  const [meta, setMeta] = useState<{ original: string; enhanced: string } | null>(null);

  const reset = useCallback(() => {
    setOriginalSrc(null);
    setEnhancedSrc(null);
    setMeta(null);
    setStatus({ type: "idle" });
  }, []);

  const handleEnhance = useCallback(async (file: File) => {
    setStatus({ type: "processing", fileName: file.name });
    try {
      const result = await upscaleTo4K(file);
      setOriginalSrc(result.originalUrl);
      setEnhancedSrc(result.enhancedUrl);
      setMeta({
        original: `${result.resolution.original.width} × ${result.resolution.original.height}`,
        enhanced: `${result.resolution.enhanced.width} × ${result.resolution.enhanced.height}`,
      });
      setStatus({ type: "done", fileName: file.name });
    } catch (error) {
      reset();
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong while enhancing the image.";
      setStatus({ type: "error", message });
    }
  }, [reset]);

  const onFileChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;
      void handleEnhance(file);
    },
    [handleEnhance],
  );

  const onDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      const file = event.dataTransfer.files?.[0];
      if (!file) return;
      void handleEnhance(file);
    },
    [handleEnhance],
  );

  const triggerFileDialog = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const downloadEnhanced = useCallback(() => {
    if (!enhancedSrc || status.type !== "done") return;
    const link = document.createElement("a");
    link.href = enhancedSrc;
    link.download = `enhanced-4k-${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [enhancedSrc, status.type]);

  const statusLabel = useMemo(() => {
    switch (status.type) {
      case "processing":
        return `Enhancing ${status.fileName}…`;
      case "error":
        return status.message;
      case "done":
        return `Enhanced ${status.fileName} to full 4K resolution.`;
      default:
        return "Drop an image or choose one to start.";
    }
  }, [status]);

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1>UltraLift 4K</h1>
        <p>
          Transform any photo into crisp 4K in an instant. Drop an image below and
          get a studio-grade upscale ready to download.
        </p>
      </header>

      <section
        className={styles.dropzone}
        onDragOver={(event) => event.preventDefault()}
        onDrop={onDrop}
        onClick={triggerFileDialog}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className={styles.fileInput}
          onChange={onFileChange}
        />

        <div className={styles.dropzoneContent}>
          <div className={styles.targetBadge}>
            Outputs {UPSCALE_TARGET.width}×{UPSCALE_TARGET.height}
          </div>
          <h2>Upload or drop an image</h2>
          <p>We upscale entirely in your browser. No uploads, no waiting.</p>
          <button type="button" className={styles.uploadButton}>
            Browse files
          </button>
        </div>
      </section>

      <p className={styles.status} data-status={status.type}>
        {statusLabel}
      </p>

      <section className={styles.previewGrid}>
        <figure className={styles.previewCard}>
          <figcaption>Original</figcaption>
          {originalSrc ? (
            <div className={styles.previewFrame}>
              <Image
                src={originalSrc}
                alt="Original upload"
                fill
                sizes="(max-width: 768px) 100vw, 45vw"
                unoptimized
              />
            </div>
          ) : (
            <div className={styles.placeholder}>No image yet</div>
          )}
          {meta && <span className={styles.metaTag}>{meta.original}</span>}
        </figure>

        <figure className={styles.previewCard}>
          <figcaption>Enhanced 4K</figcaption>
          {status.type === "processing" ? (
            <div className={styles.previewFrame}>
              <div className={styles.spinner} aria-label="Enhancing image" />
            </div>
          ) : enhancedSrc ? (
            <div className={styles.previewFrame}>
              <Image
                src={enhancedSrc}
                alt="4K enhanced result"
                fill
                sizes="(max-width: 768px) 100vw, 45vw"
                unoptimized
              />
            </div>
          ) : (
            <div className={styles.placeholder}>No output yet</div>
          )}
          {meta && <span className={styles.metaTag}>{meta.enhanced}</span>}
        </figure>
      </section>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.resetButton}
          onClick={reset}
          disabled={status.type === "idle"}
        >
          Clear
        </button>
        <button
          type="button"
          className={styles.downloadButton}
          onClick={downloadEnhanced}
          disabled={!enhancedSrc || status.type !== "done"}
        >
          Download 4K JPG
        </button>
      </div>
    </main>
  );
}
