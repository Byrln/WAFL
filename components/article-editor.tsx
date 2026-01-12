"use client"

import type React from "react"
import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Bold,
  Italic,
  Underline,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Link2,
  ImageIcon,
  Palette,
  Pipette,
  Eye,
  Save,
  RotateCcw,
  X,
} from "lucide-react"

interface ArticleEditorProps {
  value?: string
  onChange?: (html: string) => void
  placeholder?: string
  onUploadImage?: (file: File) => Promise<string>
  embedded?: boolean
}

export function ArticleEditor({
  value,
  onChange,
  placeholder,
  onUploadImage,
  embedded = false,
}: ArticleEditorProps) {
  const [title, setTitle] = useState("")
  const [isPreview, setIsPreview] = useState(false)
  const [textColor, setTextColor] = useState("#000000")
  const [bgColor, setBgColor] = useState("#ffffff")
  const [showColorPicker, setShowColorPicker] = useState<"text" | "bg" | null>(null)
  const [savedContent, setSavedContent] = useState<{ title: string; content: string } | null>(null)
  const editorRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isEmpty, setIsEmpty] = useState(true)

  const execCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value)
    editorRef.current?.focus()
    if (onChange) {
      const html = editorRef.current?.innerHTML || ""
      onChange(html)
      setIsEmpty(!(editorRef.current?.innerText?.trim()))
    }
  }

  const applyFormat = (command: string, value?: string) => {
    execCommand(command, value)
  }

  const insertLink = () => {
    const url = prompt("Enter the URL:")
    if (url) {
      const selection = window.getSelection()
      if (selection && selection.toString()) {
        execCommand("createLink", url)
      }
    }
  }

  const insertImage = () => {
    fileInputRef.current?.click()
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const insertByUrl = (url: string) => {
        const img = `<img src="${url}" class="max-w-full h-auto rounded-lg my-2" style="max-width: 100%; height: auto;" /><br />`
        execCommand("insertHTML", img)
      }
      if (onUploadImage) {
        // Use provided upload handler to get a server URL
        onUploadImage(file)
          .then((url) => insertByUrl(url))
          .catch(() => {
            // Fallback to data URL if upload fails
            const reader = new FileReader()
            reader.onload = (event) => insertByUrl(String(event.target?.result || ""))
            reader.readAsDataURL(file)
          })
      } else {
        const reader = new FileReader()
        reader.onload = (event) => insertByUrl(String(event.target?.result || ""))
        reader.readAsDataURL(file)
      }
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleSave = () => {
    const contentText = editorRef.current?.innerHTML || ""
    setSavedContent({ title, content: contentText })
  }

  const handleReset = () => {
    setTitle("")
    if (editorRef.current) {
      editorRef.current.innerHTML = ""
    }
  }

  const getWordCount = () => {
    const text = editorRef.current?.innerText || ""
    return text.split(/\s+/).filter((w) => w.length > 0).length
  }

  const getCharCount = () => {
    return editorRef.current?.innerText.length || 0
  }

  // Initialize and keep content in sync when used in controlled mode
  useEffect(() => {
    if (!editorRef.current) return
    if (typeof value === "string" && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value
      setIsEmpty(!(editorRef.current?.innerText?.trim()))
    }
  }, [value])

  return (
    <div className={embedded ? "w-full" : "w-full min-h-screen bg-background p-4 sm:p-6 md:p-8"}>
      <div className={embedded ? "w-full" : "max-w-4xl mx-auto"}>
        {!embedded && (
          <div className="mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">Article Editor</h1>
            <p className="text-sm text-muted-foreground">
              Full-featured rich text editor with formatting, images, and colors
            </p>
          </div>
        )}

        {/* Main Editor */}
        <Card className={embedded ? "bg-card border-border p-3 sm:p-3" : "bg-card border-border p-4 sm:p-6 mb-4"}>
          {!isPreview ? (
            <div className="space-y-4 sm:space-y-6">
              {!embedded && (
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Article Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter your article title..."
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-input border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 text-base sm:text-lg"
                  />
                </div>
              )}

              {/* Formatting Toolbar */}
              <div className="bg-background rounded-lg border border-border p-2 sm:p-3 space-y-2">
                {/* Row 1: Text Formatting */}
                <div className="flex flex-wrap gap-1 sm:gap-2">
                  <button
                    onClick={() => execCommand("bold")}
                    title="Bold (Ctrl+B)"
                    className="p-2 hover:bg-secondary rounded transition-colors active:bg-primary/20"
                  >
                    <Bold className="w-4 h-4 sm:w-5 sm:h-5 text-foreground" />
                  </button>
                  <button
                    onClick={() => execCommand("italic")}
                    title="Italic (Ctrl+I)"
                    className="p-2 hover:bg-secondary rounded transition-colors active:bg-primary/20"
                  >
                    <Italic className="w-4 h-4 sm:w-5 sm:h-5 text-foreground" />
                  </button>
                  <button
                    onClick={() => execCommand("underline")}
                    title="Underline (Ctrl+U)"
                    className="p-2 hover:bg-secondary rounded transition-colors active:bg-primary/20"
                  >
                    <Underline className="w-4 h-4 sm:w-5 sm:h-5 text-foreground" />
                  </button>

                  <div className="w-px bg-border mx-1"></div>

                  {/* Headings */}
                  <button
                    onClick={() => execCommand("formatBlock", "<h1>")}
                    title="Heading 1"
                    className="p-2 hover:bg-secondary rounded transition-colors active:bg-primary/20"
                  >
                    <Heading1 className="w-4 h-4 sm:w-5 sm:h-5 text-foreground" />
                  </button>
                  <button
                    onClick={() => execCommand("formatBlock", "<h2>")}
                    title="Heading 2"
                    className="p-2 hover:bg-secondary rounded transition-colors active:bg-primary/20"
                  >
                    <Heading2 className="w-4 h-4 sm:w-5 sm:h-5 text-foreground" />
                  </button>
                  <button
                    onClick={() => execCommand("formatBlock", "<h3>")}
                    title="Heading 3"
                    className="p-2 hover:bg-secondary rounded transition-colors active:bg-primary/20"
                  >
                    <Heading3 className="w-4 h-4 sm:w-5 sm:h-5 text-foreground" />
                  </button>

                  <div className="w-px bg-border mx-1"></div>

                  {/* Lists */}
                  <button
                    onClick={() => execCommand("insertUnorderedList")}
                    title="Bullet List"
                    className="p-2 hover:bg-secondary rounded transition-colors active:bg-primary/20"
                  >
                    <List className="w-4 h-4 sm:w-5 sm:h-5 text-foreground" />
                  </button>
                  <button
                    onClick={() => execCommand("insertOrderedList")}
                    title="Numbered List"
                    className="p-2 hover:bg-secondary rounded transition-colors active:bg-primary/20"
                  >
                    <ListOrdered className="w-4 h-4 sm:w-5 sm:h-5 text-foreground" />
                  </button>
                </div>

                {/* Row 2: Colors, Links, Images */}
                <div className="flex flex-wrap gap-1 sm:gap-2">
                  {/* Text Color */}
                  <div className="relative">
                    <button
                      onClick={() => setShowColorPicker(showColorPicker === "text" ? null : "text")}
                      title="Text Color"
                      className="p-2 hover:bg-secondary rounded transition-colors flex items-center gap-1"
                    >
                      <Pipette className="w-4 h-4 sm:w-5 sm:h-5 text-foreground" />
                      <div
                        className="w-3 h-3 rounded border border-border"
                        style={{ backgroundColor: textColor }}
                      ></div>
                    </button>
                    {showColorPicker === "text" && (
                      <div className="absolute top-10 left-0 z-10 p-2 bg-card border border-border rounded-lg shadow-lg">
                        <input
                          type="color"
                          value={textColor}
                          onChange={(e) => {
                            setTextColor(e.target.value)
                            execCommand("foreColor", e.target.value)
                          }}
                          className="w-12 h-12 cursor-pointer"
                        />
                      </div>
                    )}
                  </div>

                  {/* Background Color */}
                  <div className="relative">
                    <button
                      onClick={() => setShowColorPicker(showColorPicker === "bg" ? null : "bg")}
                      title="Background Color"
                      className="p-2 hover:bg-secondary rounded transition-colors flex items-center gap-1"
                    >
                      <Palette className="w-4 h-4 sm:w-5 sm:h-5 text-foreground" />
                      <div className="w-3 h-3 rounded border border-border" style={{ backgroundColor: bgColor }}></div>
                    </button>
                    {showColorPicker === "bg" && (
                      <div className="absolute top-10 left-0 z-10 p-2 bg-card border border-border rounded-lg shadow-lg">
                        <input
                          type="color"
                          value={bgColor}
                          onChange={(e) => {
                            setBgColor(e.target.value)
                            execCommand("backColor", e.target.value)
                          }}
                          className="w-12 h-12 cursor-pointer"
                        />
                      </div>
                    )}
                  </div>

                  <div className="w-px bg-border mx-1"></div>

                  {/* Link */}
                  <button
                    onClick={insertLink}
                    title="Insert Link"
                    className="p-2 hover:bg-secondary rounded transition-colors active:bg-primary/20"
                  >
                    <Link2 className="w-4 h-4 sm:w-5 sm:h-5 text-foreground" />
                  </button>

                  {/* Image */}
                  <button
                    onClick={insertImage}
                    title="Insert Image"
                    className="p-2 hover:bg-secondary rounded transition-colors active:bg-primary/20"
                  >
                    <ImageIcon className="w-4 h-4 sm:w-5 sm:h-5 text-foreground" />
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </div>
              </div>

              <div>
                {!embedded && (
                  <label className="block text-sm font-medium text-foreground mb-2">Content</label>
                )}
                <div
                  ref={editorRef}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={() => {
                    const html = editorRef.current?.innerHTML || ""
                    setIsEmpty(!(editorRef.current?.innerText?.trim()))
                    if (onChange) onChange(html)
                  }}
                  onMouseDown={() => setShowColorPicker(null)}
                  className="relative w-full px-3 sm:px-4 py-2 sm:py-3 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 min-h-64 sm:min-h-80 resize-none text-sm sm:text-base overflow-auto"
                  style={{
                    WebkitUserModify: "read-write",
                  }}
                ></div>
                {placeholder && isEmpty && (
                  <div className="pointer-events-none absolute mt-[-2.5rem] ml-4 text-muted-foreground opacity-70 text-sm">
                    {placeholder}
                  </div>
                )}
                <style>{`
                  [contenteditable] h1 {
                    font-size: 2em;
                    font-weight: bold;
                    margin: 0.67em 0;
                  }
                  [contenteditable] h2 {
                    font-size: 1.5em;
                    font-weight: bold;
                    margin: 0.75em 0;
                  }
                  [contenteditable] h3 {
                    font-size: 1.17em;
                    font-weight: bold;
                    margin: 0.83em 0;
                  }
                  [contenteditable] a {
                    color: #0ea5e9;
                    text-decoration: underline;
                    cursor: pointer;
                  }
                  [contenteditable] ul {
                    list-style-type: disc;
                    margin-left: 1.5em;
                    margin: 0.5em 0;
                  }
                  [contenteditable] ol {
                    list-style-type: decimal;
                    margin-left: 1.5em;
                    margin: 0.5em 0;
                  }
                  [contenteditable] li {
                    margin: 0.25em 0;
                  }
                  [contenteditable] strong, [contenteditable] b {
                    font-weight: bold;
                  }
                  [contenteditable] em, [contenteditable] i {
                    font-style: italic;
                  }
                  [contenteditable] u {
                    text-decoration: underline;
                  }
                  [contenteditable] img {
                    max-width: 100%;
                    height: auto;
                    border-radius: 0.5em;
                    margin: 0.5em 0;
                  }
                `}</style>
              </div>

              {/* Stats */}
              {!embedded && (
                <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 text-xs sm:text-sm text-muted-foreground">
                  <div>
                    <span className="font-medium">Words:</span> {getWordCount()}
                  </div>
                  <div>
                    <span className="font-medium">Characters:</span> {getCharCount()}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-4">{title || "Untitled Article"}</h2>
              <div
                className="text-sm sm:text-base leading-relaxed text-foreground"
                dangerouslySetInnerHTML={{ __html: editorRef.current?.innerHTML || "" }}
                style={{
                  display: "block",
                }}
              ></div>
              <style>{`
                div[dangerouslySetInnerHTML] h1 {
                  font-size: 2em;
                  font-weight: bold;
                  margin: 0.67em 0;
                }
                div[dangerouslySetInnerHTML] h2 {
                  font-size: 1.5em;
                  font-weight: bold;
                  margin: 0.75em 0;
                }
                div[dangerouslySetInnerHTML] h3 {
                  font-size: 1.17em;
                  font-weight: bold;
                  margin: 0.83em 0;
                }
                div[dangerouslySetInnerHTML] a {
                  color: #0ea5e9;
                  text-decoration: underline;
                  cursor: pointer;
                }
                div[dangerouslySetInnerHTML] ul {
                  list-style-type: disc;
                  margin-left: 1.5em;
                  margin: 0.5em 0;
                }
                div[dangerouslySetInnerHTML] ol {
                  list-style-type: decimal;
                  margin-left: 1.5em;
                  margin: 0.5em 0;
                }
                div[dangerouslySetInnerHTML] li {
                  margin: 0.25em 0;
                }
                div[dangerouslySetInnerHTML] strong, div[dangerouslySetInnerHTML] b {
                  font-weight: bold;
                }
                div[dangerouslySetInnerHTML] em, div[dangerouslySetInnerHTML] i {
                  font-style: italic;
                }
                div[dangerouslySetInnerHTML] u {
                  text-decoration: underline;
                }
                div[dangerouslySetInnerHTML] img {
                  max-width: 100%;
                  height: auto;
                  border-radius: 0.5em;
                  margin: 0.5em 0;
                }
              `}</style>
            </div>
          )}

          {/* Action Buttons */}
          {!embedded && (
            <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row gap-2 sm:gap-3">
              <Button onClick={() => setIsPreview(!isPreview)} variant="outline" className="flex-1 sm:flex-auto gap-2">
                <Eye className="w-4 h-4" />
                <span>{isPreview ? "Edit" : "Preview"}</span>
              </Button>
              <Button
                onClick={handleSave}
                className="flex-1 sm:flex-auto gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                <Save className="w-4 h-4" />
                <span>Save</span>
              </Button>
              <Button onClick={handleReset} variant="outline" className="flex-1 sm:flex-auto gap-2 bg-transparent">
                <RotateCcw className="w-4 h-4" />
                <span>Reset</span>
              </Button>
            </div>
          )}

          {/* Saved Indicator */}
          {!embedded && savedContent && (
            <div className="mt-4 p-3 bg-secondary text-secondary-foreground rounded-lg text-sm flex items-center justify-between">
              <span>✓ Article saved successfully</span>
              <button onClick={() => setSavedContent(null)} className="hover:opacity-70">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
