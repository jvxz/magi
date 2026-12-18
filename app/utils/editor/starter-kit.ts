import { StarterKit } from '@tiptap/starter-kit'

// plain-text editor: markdown stays as raw text, so every rich node and mark is off
export const EditorStarterKit = StarterKit.configure({
  blockquote: false,
  bold: false,
  bulletList: false,
  code: false,
  codeBlock: false,
  heading: false,
  horizontalRule: false,
  italic: false,
  link: false,
  listItem: false,
  orderedList: false,
  strike: false,
  trailingNode: false,
  underline: false,
})
