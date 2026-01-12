"use client";
import * as React from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";

type ArticleEditorProps = {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  className?: string;
  onUploadImage?: (file: File) => Promise<string>;
};

export function ArticleEditor({ value, onChange, placeholder, className, onUploadImage }: ArticleEditorProps) {
  const fileRef = React.useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = React.useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ blockquote: {}, bulletList: {}, heading: { levels: [1, 2] } }),
      Underline,
      Link.configure({ openOnClick: false, autolink: true }),
      Image,
    ],
    content: value || "",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "min-h-[200px] md:min-h-[160px] w-full rounded-md border border-input bg-background px-3 py-2 text-base md:text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring",
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  React.useEffect(() => {
    if (!editor) return;
    // Only set content if different to prevent disrupting cursor
    const current = editor.getHTML();
    if (current !== (value || "")) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [value, editor]);

  async function insertImageFromFile(file: File) {
    if (!editor) return;
    try {
      setUploading(true);
      let url = "";
      if (onUploadImage) {
        url = await onUploadImage(file);
      } else {
        url = URL.createObjectURL(file);
      }
      editor.chain().focus().setImage({ src: url }).run();
    } finally {
      setUploading(false);
    }
  }

  function ToolbarContent() {
    if (!editor) return null;
    return (
      <>
        <ToolbarButton label="B" ariaLabel="Bold" onClick={() => editor.chain().focus().toggleBold().run()} />
        <ToolbarButton label="I" ariaLabel="Italic" onClick={() => editor.chain().focus().toggleItalic().run()} />
        <ToolbarButton label="U" ariaLabel="Underline" onClick={() => editor.chain().focus().toggleUnderline().run()} />
        <ToolbarButton label="H1" ariaLabel="Heading 1" onClick={() => editor.chain().focus().setHeading({ level: 1 }).run()} />
        <ToolbarButton label="H2" ariaLabel="Heading 2" onClick={() => editor.chain().focus().setHeading({ level: 2 }).run()} />
        <ToolbarButton label="P" ariaLabel="Paragraph" onClick={() => editor.chain().focus().setParagraph().run()} />
        <ToolbarButton label="• List" ariaLabel="Bullet List" onClick={() => editor.chain().focus().toggleBulletList().run()} />
        <ToolbarButton label="Quote" ariaLabel="Blockquote" onClick={() => editor.chain().focus().toggleBlockquote().run()} />
        <ToolbarButton
          label="Link"
          ariaLabel="Insert Link"
          onClick={() => {
            const url = prompt("Enter URL");
            if (!url) return;
            editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
          }}
        />
        <ToolbarButton label="Image" ariaLabel="Insert Image" onClick={() => fileRef.current?.click()} />
        <ToolbarButton label="Clear" ariaLabel="Clear Formatting" onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()} />
        {uploading && <span className="text-xs md:text-[10px] text-gray-600">Зураг байрлууж байна...</span>}
      </>
    );
  }

  return (
    <div className={(className ?? "") + " relative"}>
      {/* Desktop toolbar */}
      <div className="hidden md:flex flex-wrap gap-2 mb-2">
        <ToolbarContent />
      </div>
      {/* Mobile bottom toolbar */}
      <div className="md:hidden sticky bottom-2 z-10">
        <div className="flex overflow-x-auto gap-2 p-2 rounded-md border border-input bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <ToolbarContent />
        </div>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) insertImageFromFile(file);
          if (fileRef.current) fileRef.current.value = "";
        }}
      />

      <div className="relative">
        {placeholder && (!editor || editor.isEmpty) && (
          <div className="pointer-events-none absolute left-3 top-2 text-muted-foreground/70 text-sm md:text-xs">
            {placeholder}
          </div>
        )}
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}

function ToolbarButton({ label, ariaLabel, onClick }: { label: string; ariaLabel: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      className="h-10 md:h-8 rounded-md border border-input bg-muted px-3 md:px-2 text-sm md:text-xs hover:bg-muted/70 active:scale-[0.98]"
      onClick={onClick}
    >
      {label}
    </button>
  );
}