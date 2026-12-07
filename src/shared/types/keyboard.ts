export interface KeyboardShortcutOptions {
  /**
   * Whether the shortcut listener is active.
   * @default true
   */
  enabled?: boolean;
  /**
   * Whether to ignore shortcut triggers when focus is on an input, textarea, select, or contenteditable.
   * Set to `false` for actions like Escape that should work even when focusing an input.
   * @default true
   */
  ignoreInputs?: boolean;
  /**
   * Whether to call event.preventDefault() when the shortcut matches.
   * @default false
   */
  preventDefault?: boolean;
  /**
   * Whether to call event.stopPropagation() when the shortcut matches.
   * @default false
   */
  stopPropagation?: boolean;
  /**
   * Which keyboard event to listen to.
   * @default "keydown"
   */
  eventType?: "keydown" | "keyup";
}

export type KeyboardShortcutCombination = string | string[];
export type KeyboardShortcutHandler = (event: KeyboardEvent) => void;
