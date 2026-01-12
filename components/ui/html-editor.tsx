"use client";
import * as React from "react";

type HtmlEditorProps = {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  className?: string;
  onUploadImage?: (file: File) => Promise<string>;
};

export function HtmlEditor({ value, onChange, placeholder, className, onUploadImage }: HtmlEditorProps) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const [isFocused, setIsFocused] = React.useState(false);
  const fileRef = React.useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = React.useState(false);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Only update innerHTML when not focused to avoid cursor jumps
    if (!isFocused && el.innerHTML !== value) {
      el.innerHTML = value || "";
    }
  }, [value, isFocused]);

  function handleInput() {
    const el = ref.current;
    if (!el) return;
    onChange(el.innerHTML);
  }

  function run(cmd: string, val?: string) {
    // document.execCommand is deprecated but widely supported and fine for simple toolbars
    try {
      document.execCommand(cmd, false, val);
      handleInput();
    } catch {}
  }

  async function insertImageFromFile(file: File) {
    try {
      setUploading(true);
      let url = "";
      if (onUploadImage) {
        url = await onUploadImage(file);
      } else {
        // Fallback to local object URL for preview; caller should provide uploader
        url = URL.createObjectURL(file);
      }
      try {
        document.execCommand("insertImage", false, url);
        handleInput();
      } catch {
        // Fallback: insert HTML img tag
        const imgHtml = `<img src="${url}" alt=""/>`;
        document.execCommand("insertHTML", false, imgHtml);
        handleInput();
      }
    } finally {
      setUploading(false);
    }
  }

  function ToolbarContent() {
    return (
      <>
        <ToolbarButton label="B" ariaLabel="Bold" onClick={() => run("bold")} />
        <ToolbarButton label="I" ariaLabel="Italic" onClick={() => run("italic")} />
        <ToolbarButton label="U" ariaLabel="Underline" onClick={() => run("underline")} />
        <ToolbarButton label="H1" ariaLabel="Heading" onClick={() => run("formatBlock", "h1")} />
        <ToolbarButton label="H2" ariaLabel="Subheading" onClick={() => run("formatBlock", "h2")} />
        <ToolbarButton label="P" ariaLabel="Paragraph" onClick={() => run("formatBlock", "p")} />
        <ToolbarButton label="• List" ariaLabel="Bullet List" onClick={() => run("insertUnorderedList")} />
        <ToolbarButton label="Quote" ariaLabel="Blockquote" onClick={() => run("formatBlock", "blockquote")} />
        <ToolbarButton
          label="Link"
          ariaLabel="Insert Link"
          onClick={() => {
            const url = prompt("Enter URL");
            if (url) run("createLink", url);
          }}
        />
        <ToolbarButton
          label="Image"
          ariaLabel="Insert Image"
          onClick={() => fileRef.current?.click()}
        />
        <ToolbarButton label="Clear" ariaLabel="Clear Formatting" onClick={() => run("removeFormat")} />
        {uploading && <span className="text-xs md:text-[10px] text-gray-600">Зураг байрлууж байна...</span>}
      </>
    );
  }

  return (
    <div className={className + " relative"}>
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
          // reset input for same-file reselect
          if (fileRef.current) fileRef.current.value = "";
        }}
      />
      <div
        ref={ref}
        className="min-h-[200px] md:min-h-[160px] w-full rounded-md border border-input bg-background px-3 py-2 text-base md:text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        contentEditable
        role="textbox"
        aria-multiline="true"
        data-placeholder={placeholder}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onInput={handleInput}
        suppressContentEditableWarning
      />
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