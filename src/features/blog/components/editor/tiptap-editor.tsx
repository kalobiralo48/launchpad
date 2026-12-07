"use client";

import ImageExtension from "@tiptap/extension-image";
import LinkExtension from "@tiptap/extension-link";
import PlaceholderExtension from "@tiptap/extension-placeholder";
import TaskItemExtension from "@tiptap/extension-task-item";
import TaskListExtension from "@tiptap/extension-task-list";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Loader2Icon } from "lucide-react";
import React, { useRef, useState } from "react";

import { cn } from "@/shared/lib/utils";

import { uploadBlogMediaAction } from "../../services/upload-media";

import { EditorBubbleMenu } from "./bubble-menu";
import { NotionBlockHandle } from "./notion-block-handle";
import { NotionSlashMenu } from "./notion-slash-menu";
import { SlashCommand, type SlashSuggestionState } from "./slash-command-extension";

interface TiptapEditorProps {
  initialContent: string;
  onChange: (html: string) => void;
  className?: string;
}

const EDITOR_CLASSES = cn(
  "min-h-[400px] w-full text-sm leading-relaxed text-foreground outline-none py-2",
  "[&_h1]:text-2xl [&_h1]:font-bold [&_h1]:mt-8 [&_h1]:mb-3 [&_h1]:tracking-tight md:[&_h1]:text-3xl",
  "[&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-6 [&_h2]:mb-2 [&_h2]:tracking-tight md:[&_h2]:text-2xl",
  "[&_h3]:text-base [&_h3]:font-semibold [&_h3]:mt-5 [&_h3]:mb-1.5 md:[&_h3]:text-lg",
  "[&_p]:mb-3 [&_p]:leading-relaxed",
  "[&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-3",
  "[&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-3",
  "[&_li]:mb-1",
  "[&_ul[data-type='taskList']]:list-none [&_ul[data-type='taskList']]:pl-0 [&_ul[data-type='taskList']]:space-y-1.5",
  "[&_li[data-type='taskItem']]:flex [&_li[data-type='taskItem']]:items-start [&_li[data-type='taskItem']]:gap-2",
  "[&_li[data-type='taskItem']>label]:mt-1 [&_li[data-type='taskItem']>label]:select-none",
  "[&_li[data-type='taskItem']>div]:flex-1",
  "[&_blockquote]:border-l-2 [&_blockquote]:border-primary [&_blockquote]:bg-muted/15 [&_blockquote]:py-1 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:my-4 [&_blockquote]:rounded-r-md",
  "[&_pre]:bg-muted/60 [&_pre]:p-4 [&_pre]:rounded-xl [&_pre]:border [&_pre]:border-border/60 [&_pre]:overflow-x-auto [&_pre]:my-4 [&_pre]:font-mono [&_pre]:text-xs",
  "[&_code]:bg-muted/50 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded-sm [&_code]:font-mono [&_code]:text-xs [&_code]:text-primary",
  "[&_hr]:my-8 [&_hr]:border-border/60",
);

async function uploadInlineImage(
  file: File,
  editor: Editor | null,
  setIsUploading: (val: boolean) => void,
  setError: (val: string | null) => void,
): Promise<void> {
  if (!file.type.startsWith("image/")) {
    setError("Only images (PNG, JPG, WebP) are supported");
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    setError("Image size must be less than 5MB");
    return;
  }

  setError(null);
  setIsUploading(true);

  try {
    const fileDataUri = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          resolve(reader.result);
        } else {
          reject(new Error("Failed to read file as data URI"));
        }
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    const res = await uploadBlogMediaAction({ fileDataUri });

    if (res.success && editor) {
      editor.chain().focus().setImage({ src: res.data.url }).run();
    } else if (!res.success) {
      setError(res.error);
    }
  } catch {
    setError("Failed to upload inline image");
  } finally {
    setIsUploading(false);
  }
}

export function TiptapEditor({
  initialContent,
  onChange,
  className,
}: TiptapEditorProps): React.JSX.Element {
  const [slashState, setSlashState] = useState<SlashSuggestionState>({
    isOpen: false,
    query: "",
    rect: null,
    items: [],
    selectedIndex: 0,
    command: () => {},
  });
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const inlineFileInputRef = useRef<HTMLInputElement | null>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      TaskListExtension,
      TaskItemExtension.configure({ nested: true }),
      PlaceholderExtension.configure({ placeholder: "Type '/' for commands, or write your story..." }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: { class: "text-primary underline underline-offset-3 hover:opacity-80 transition-opacity" },
      }),
      ImageExtension.configure({
        HTMLAttributes: { class: "my-4 rounded-xl border border-border/70 max-h-[550px] w-auto object-cover shadow-sm" },
      }),
      SlashCommand.configure({
        onStateChange: (newState) => { setSlashState(newState); },
        onUploadImageRequest: () => {
          const input = document.getElementById("tiptap-inline-file-input");
          if (input instanceof HTMLInputElement) {
            input.click();
          }
        },
      }),
    ],
    content: initialContent,
    onUpdate: ({ editor: currentEditor }) => { onChange(currentEditor.getHTML()); },
    editorProps: { attributes: { class: EDITOR_CLASSES } },
  });

  return (
    <div className={cn("relative w-full", className)}>
      <input
        id="tiptap-inline-file-input"
        ref={inlineFileInputRef}
        type="file"
        aria-label="Upload inline image"
        accept="image/png,image/jpeg,image/webp,image/avif"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            void uploadInlineImage(file, editor, setIsUploadingImage, setImageError).finally(() => {
              if (inlineFileInputRef.current) {
                inlineFileInputRef.current.value = "";
              }
            });
          }
        }}
      />

      {isUploadingImage ? (
        <div className="flex items-center gap-2 rounded-lg border border-border/80 bg-muted/40 p-2 text-xs text-muted-foreground my-2 animate-pulse">
          <Loader2Icon className="size-4 animate-spin text-primary" />
          <span>Uploading inline image to Cloudinary...</span>
        </div>
      ) : null}

      {imageError ? (
        <div className="rounded-lg bg-destructive/10 p-2.5 text-xs text-destructive my-2">
          {imageError}
        </div>
      ) : null}

      <NotionBlockHandle editor={editor} />
      <EditorBubbleMenu editor={editor} />
      <NotionSlashMenu
        state={slashState}
        onSelect={(item) => {
          if (editor) {
            item.command(editor);
          }
          setSlashState((prev) => ({ ...prev, isOpen: false }));
        }}
      />
      <EditorContent editor={editor} />
    </div>
  );
}
