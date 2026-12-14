"use client";

import { useRef, useState } from "react";
import { buttonClass, inputClass } from "./ui";
import { uploadImage } from "./upload";

/** Cover image: upload a file or paste a link; the chosen address is sent with the form */
export function ImageField({ name, initialUrl, invalid }: { name: string; initialUrl: string; invalid?: boolean }) {
  const [url, setUrl] = useState(initialUrl);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  async function upload(file: File) {
    setError("");
    setUploading(true);
    try {
      setUrl(await uploadImage(file));
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-tint ring-1 ring-line">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- preview of any address the editor pastes
          <img src={url} alt="Cover preview" className="h-full w-full object-cover" />
        ) : (
          <p className="px-6 text-center text-sm text-body">No cover image. Posts without one show the logo instead.</p>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={buttonClass.secondary} disabled={uploading} onClick={() => fileInput.current?.click()}>
          {uploading ? "Uploading…" : url ? "Replace image" : "Upload image"}
        </button>
        {url && (
          <button type="button" className={buttonClass.secondary} onClick={() => setUrl("")}>
            Remove
          </button>
        )}
      </div>
      <input
        id={name}
        name={name}
        value={url}
        onChange={(event) => setUrl(event.target.value)}
        placeholder="…or paste an image link"
        aria-invalid={invalid || undefined}
        className={inputClass}
      />
      {error && <p className="text-xs font-medium text-red-700">{error}</p>}
      <input
        ref={fileInput}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void upload(file);
          event.target.value = "";
        }}
      />
    </div>
  );
}
