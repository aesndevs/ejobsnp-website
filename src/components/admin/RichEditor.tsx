"use client";

import Image from "@tiptap/extension-image";
import { Table, TableCell, TableHeader, TableRow } from "@tiptap/extension-table";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useRef, useState, type ReactNode } from "react";
import { uploadImage } from "./upload";

/**
 * The article editor. It writes the same HTML the public pages render, and shows it with the
 * site's own article styles, so what you see here is how the post or job will look.
 */
export function RichEditor({
  name,
  initialHtml,
  label,
  invalid,
}: {
  name: string;
  initialHtml: string;
  label: string;
  invalid?: boolean;
}) {
  const [html, setHtml] = useState(initialHtml);
  const [mode, setMode] = useState<"visual" | "html">("visual");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      Image,
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content: initialHtml,
    editorProps: {
      attributes: {
        class: "article-body min-h-[420px] px-5 py-4 outline-none",
        "aria-label": label,
        "aria-multiline": "true",
        role: "textbox",
      },
    },
    onUpdate: ({ editor }) => setHtml(editor.getHTML()),
  });

  async function insertImage(file: File) {
    if (!editor) return;
    setUploadError("");
    setUploading(true);
    try {
      const src = await uploadImage(file);
      const alt = window.prompt("Describe the image for people who can't see it (alt text):", "") ?? "";
      editor.chain().focus().setImage({ src, alt }).run();
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  function switchMode(next: "visual" | "html") {
    if (next === mode) return;
    if (next === "visual" && editor) editor.commands.setContent(html, { emitUpdate: false });
    setMode(next);
  }

  return (
    <div className={`overflow-hidden rounded-xl border bg-white ${invalid ? "border-red-400" : "border-line"}`}>
      <div className="flex flex-wrap items-center gap-1 border-b border-line bg-tint/60 px-2 py-2">
        {mode === "visual" && editor ? (
          <Toolbar editor={editor} onImage={() => fileInput.current?.click()} uploading={uploading} />
        ) : (
          <span className="px-2 text-xs text-body">Editing the HTML directly</span>
        )}
        <div className="ml-auto flex rounded-lg bg-white p-0.5 ring-1 ring-line">
          {(["visual", "html"] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => switchMode(value)}
              aria-pressed={mode === value}
              className={`rounded-md px-3 py-1 text-xs font-medium ${mode === value ? "bg-brand text-white" : "text-body hover:text-ink"}`}
            >
              {value === "visual" ? "Visual" : "HTML"}
            </button>
          ))}
        </div>
      </div>

      {mode === "visual" ? (
        <EditorContent editor={editor} />
      ) : (
        <textarea
          value={html}
          onChange={(event) => setHtml(event.target.value)}
          aria-label={`${label} (HTML)`}
          spellCheck={false}
          className="block min-h-[420px] w-full resize-y px-5 py-4 font-mono text-xs leading-relaxed text-ink outline-none"
        />
      )}

      {uploadError && <p className="border-t border-line px-4 py-2 text-xs font-medium text-red-700">{uploadError}</p>}

      <input type="hidden" name={name} value={html} />
      <input
        ref={fileInput}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void insertImage(file);
          event.target.value = "";
        }}
      />
    </div>
  );
}

function Toolbar({ editor, onImage, uploading }: { editor: Editor; onImage: () => void; uploading: boolean }) {
  const chain = () => editor.chain().focus();
  const inTable = editor.isActive("table");

  function setLink() {
    const previous = (editor.getAttributes("link").href as string | undefined) ?? "";
    const url = window.prompt("Link address (leave empty to remove the link):", previous);
    if (url === null) return;
    if (url.trim() === "") chain().extendMarkRange("link").unsetLink().run();
    else chain().extendMarkRange("link").setLink({ href: url.trim() }).run();
  }

  return (
    <>
      <Tool label="Paragraph" active={editor.isActive("paragraph")} onClick={() => chain().setParagraph().run()}>¶</Tool>
      <Tool label="Heading" active={editor.isActive("heading", { level: 2 })} onClick={() => chain().toggleHeading({ level: 2 }).run()}>H2</Tool>
      <Tool label="Subheading" active={editor.isActive("heading", { level: 3 })} onClick={() => chain().toggleHeading({ level: 3 }).run()}>H3</Tool>
      <Divider />
      <Tool label="Bold" active={editor.isActive("bold")} onClick={() => chain().toggleBold().run()}><b>B</b></Tool>
      <Tool label="Italic" active={editor.isActive("italic")} onClick={() => chain().toggleItalic().run()}><i>I</i></Tool>
      <Tool label="Link" active={editor.isActive("link")} onClick={setLink}>Link</Tool>
      <Divider />
      <Tool label="Bulleted list" active={editor.isActive("bulletList")} onClick={() => chain().toggleBulletList().run()}>• List</Tool>
      <Tool label="Numbered list" active={editor.isActive("orderedList")} onClick={() => chain().toggleOrderedList().run()}>1. List</Tool>
      <Tool label="Quote" active={editor.isActive("blockquote")} onClick={() => chain().toggleBlockquote().run()}>“ ”</Tool>
      <Divider />
      <Tool label="Insert image" onClick={onImage} disabled={uploading}>{uploading ? "Uploading…" : "Image"}</Tool>
      {inTable ? (
        <>
          <Tool label="Add row" onClick={() => chain().addRowAfter().run()}>+ Row</Tool>
          <Tool label="Add column" onClick={() => chain().addColumnAfter().run()}>+ Col</Tool>
          <Tool label="Delete row" onClick={() => chain().deleteRow().run()}>− Row</Tool>
          <Tool label="Delete column" onClick={() => chain().deleteColumn().run()}>− Col</Tool>
          <Tool label="Delete table" onClick={() => chain().deleteTable().run()}>✕ Table</Tool>
        </>
      ) : (
        <Tool label="Insert table" onClick={() => chain().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>Table</Tool>
      )}
      <Divider />
      <Tool label="Undo" onClick={() => chain().undo().run()} disabled={!editor.can().undo()}>↶</Tool>
      <Tool label="Redo" onClick={() => chain().redo().run()} disabled={!editor.can().redo()}>↷</Tool>
    </>
  );
}

function Tool({
  label,
  active,
  disabled,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`min-w-8 rounded-md px-2 py-1 text-xs font-medium transition disabled:opacity-40 ${
        active ? "bg-brand text-white" : "text-ink hover:bg-white"
      }`}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <span aria-hidden="true" className="mx-1 h-5 w-px bg-line" />;
}
