import { Extension, type Editor } from "@tiptap/react";
import Suggestion, { type SuggestionOptions } from "@tiptap/suggestion";

export interface SlashCommandItem {
  title: string;
  description: string;
  icon: string;
  command: (editor: Editor) => void;
}

export interface SlashSuggestionState {
  isOpen: boolean;
  query: string;
  rect: DOMRect | null;
  items: SlashCommandItem[];
  selectedIndex: number;
  command: (item: SlashCommandItem) => void;
}

const DEFAULT_SLASH_COMMANDS: SlashCommandItem[] = [
  {
    title: "Text",
    description: "Just start typing plain text paragraph.",
    icon: "Pilcrow",
    command: (editor: Editor) => {
      editor.chain().focus().setParagraph().run();
    },
  },
  {
    title: "Heading 1",
    description: "Big section heading.",
    icon: "Heading1",
    command: (editor: Editor) => {
      editor.chain().focus().toggleHeading({ level: 1 }).run();
    },
  },
  {
    title: "Heading 2",
    description: "Medium section heading.",
    icon: "Heading2",
    command: (editor: Editor) => {
      editor.chain().focus().toggleHeading({ level: 2 }).run();
    },
  },
  {
    title: "Heading 3",
    description: "Small section sub-heading.",
    icon: "Heading3",
    command: (editor: Editor) => {
      editor.chain().focus().toggleHeading({ level: 3 }).run();
    },
  },
  {
    title: "Bullet List",
    description: "Create a simple bulleted list.",
    icon: "List",
    command: (editor: Editor) => {
      editor.chain().focus().toggleBulletList().run();
    },
  },
  {
    title: "Numbered List",
    description: "Create a numbered list sequence.",
    icon: "ListOrdered",
    command: (editor: Editor) => {
      editor.chain().focus().toggleOrderedList().run();
    },
  },
  {
    title: "To-do List",
    description: "Track tasks with interactive checkboxes.",
    icon: "CheckSquare",
    command: (editor: Editor) => {
      editor.chain().focus().toggleTaskList().run();
    },
  },
  {
    title: "Quote",
    description: "Capture a notable quotation or callout.",
    icon: "Quote",
    command: (editor: Editor) => {
      editor.chain().focus().toggleBlockquote().run();
    },
  },
  {
    title: "Code Block",
    description: "Display formatted code snippet with syntax.",
    icon: "Code",
    command: (editor: Editor) => {
      editor.chain().focus().toggleCodeBlock().run();
    },
  },
  {
    title: "Divider",
    description: "Visually separate content blocks.",
    icon: "Minus",
    command: (editor: Editor) => {
      editor.chain().focus().setHorizontalRule().run();
    },
  },
];

function filterSlashCommands(query: string, uploadImageRequest: () => void): SlashCommandItem[] {
  const allItems: SlashCommandItem[] = [
    ...DEFAULT_SLASH_COMMANDS,
    {
      title: "Image",
      description: "Upload an image from your device to Cloudinary.",
      icon: "Image",
      command: () => {
        uploadImageRequest();
      },
    },
  ];

  const cleanQuery = query.toLowerCase().trim();
  if (!cleanQuery) {
    return allItems;
  }

  return allItems.filter(
    (item) =>
      item.title.toLowerCase().includes(cleanQuery) ||
      item.description.toLowerCase().includes(cleanQuery),
  );
}

export const SlashCommand = Extension.create<{
  onStateChange: (state: SlashSuggestionState) => void;
  onUploadImageRequest: () => void;
}>({
  name: "slashCommand",

  addOptions() {
    return {
      onStateChange: () => {},
      onUploadImageRequest: () => {},
    };
  },

  addProseMirrorPlugins() {
    let selectedIndex = 0;
    let currentItems: SlashCommandItem[] = [];

    const closeMenu = (): void => {
      this.options.onStateChange({
        isOpen: false,
        query: "",
        rect: null,
        items: [],
        selectedIndex: 0,
        command: () => {},
      });
    };

    const suggestionOptions: SuggestionOptions<SlashCommandItem> = {
      editor: this.editor,
      char: "/",
      startOfLine: false,
      items: ({ query }) => filterSlashCommands(query, () => { this.options.onUploadImageRequest(); }),
      command: ({ editor, range, props }: { editor: Editor; range: { from: number; to: number }; props: SlashCommandItem }) => {
        editor.chain().focus().deleteRange(range).run();
        props.command(editor);
      },
      render: () => {
        return {
          onStart: (props) => {
            selectedIndex = 0;
            currentItems = props.items;
            this.options.onStateChange({
              isOpen: true,
              query: props.query,
              rect: props.clientRect?.() ?? null,
              items: currentItems,
              selectedIndex,
              command: (item) => { item.command(this.editor); },
            });
          },

          onUpdate: (props) => {
            currentItems = props.items;
            if (selectedIndex >= currentItems.length) {
              selectedIndex = 0;
            }
            this.options.onStateChange({
              isOpen: true,
              query: props.query,
              rect: props.clientRect?.() ?? null,
              items: currentItems,
              selectedIndex,
              command: (item) => { item.command(this.editor); },
            });
          },

          onKeyDown: ({ event }) => {
            if (event.key === "ArrowUp") {
              selectedIndex = (selectedIndex + currentItems.length - 1) % Math.max(1, currentItems.length);
              this.options.onStateChange({
                isOpen: true,
                query: "",
                rect: null,
                items: currentItems,
                selectedIndex,
                command: (item) => { item.command(this.editor); },
              });
              return true;
            }

            if (event.key === "ArrowDown") {
              selectedIndex = (selectedIndex + 1) % Math.max(1, currentItems.length);
              this.options.onStateChange({
                isOpen: true,
                query: "",
                rect: null,
                items: currentItems,
                selectedIndex,
                command: (item) => { item.command(this.editor); },
              });
              return true;
            }

            if (event.key === "Enter" && selectedIndex >= 0 && selectedIndex < currentItems.length) {
              const active = currentItems[selectedIndex];
              active.command(this.editor);
              closeMenu();
              return true;
            }

            if (event.key === "Escape") {
              closeMenu();
              return true;
            }

            return false;
          },

          onExit: () => {
            closeMenu();
          },
        };
      },
    };

    return [Suggestion(suggestionOptions)];
  },
});
