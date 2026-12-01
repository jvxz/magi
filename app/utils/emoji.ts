import type { ParseCallback, TwemojiOptions } from '@twemoji/api'
import type { CompactEmoji } from 'emojibase'

import twemoji from '@twemoji/api'
import { fromUnicodeToHexcode, fromHexcodeToCodepoint, fromCodepointToUnicode } from 'emojibase'
import shortcodes from 'emojibase-data/en/shortcodes/joypixels.json'

const dataset: Record<string, string | string[]> = shortcodes

export function getUnicodeFromHexcode(hexcode: string) {
  return fromCodepointToUnicode(fromHexcodeToCodepoint(hexcode))
}

export function getUnicodeFromCodepoint(codepoint: string | number[]) {
  if (!isString(codepoint)) return fromCodepointToUnicode(codepoint)
  return fromCodepointToUnicode([Number(codepoint)])
}

export function getHexcodeFromUnicode(unicode: string) {
  return fromUnicodeToHexcode(unicode)
}

export function getShortcodesFromUnicode(unicode: string) {
  const maybeArr = dataset[getHexcodeFromUnicode(unicode)] ?? []
  return toArray(maybeArr)
}

export function getEmojiKey(scopeId: string, emoji: Emoji) {
  return `${scopeId}-${emoji.key}`
}

export function fromCompactEmoji(emoji: CompactEmoji): Extract<Emoji, { type: 'unicode' }> {
  return {
    // resolve unknown groups to symbols category (8)
    group: emoji.group ?? 8,
    hexcode: emoji.hexcode,
    key: emoji.hexcode,
    label: emoji.label,
    shortcodes: getShortcodesFromUnicode(emoji.unicode),
    terms: [emoji.label, ...(emoji.tags ?? [])].join(' '),
    type: 'unicode',
    unicode: emoji.unicode,
  }
}

export function getEmojiFromPackImage(packId: string, shortcode: string, packImage: PackImage): Emoji {
  return {
    key: `${packId}/${shortcode}`,
    label: shortcode,
    packId,
    shortcode,
    terms: packImage.body ? `${shortcode} ${packImage.body}` : shortcode,
    type: 'custom',
    url: packImage.url,
  }
}

export function getEmojiFromImagePack(pack: ImagePack): Emoji[] {
  return objectEntries(pack.images).map(([shortcode, image]) => getEmojiFromPackImage(pack.id, shortcode, image))
}

export function emojiListToMap(emojis: Emoji[]) {
  const map = new Map<string, Emoji>()
  for (const emoji of emojis) {
    map.set(emoji.key, emoji)
  }
  return map
}

export type TwemojiFn<T> = (
  input:
    | string
    | {
        unicode: string
        hexcode?: never
      }
    | {
        hexcode: string
        unicode?: never
      },
  options?: TwemojiOptions | ParseCallback,
) => T

export const getTwemojiUrl: TwemojiFn<string | undefined> = (input, options = { ext: '.png', folder: '72x72' }) => {
  let unicode: string | undefined

  if (isString(input)) {
    if (isEmojiHexcode(input)) unicode = getUnicodeFromHexcode(input)
    else if (isEmojiCodepoint(input))
      unicode = twemoji.convert.fromCodePoint(input.replace(REGEX__EMOJI_HEXCODE_UPLUS, ''))
    else if (isEmoji(input)) unicode = input
  } else if (input.hexcode) unicode = getUnicodeFromHexcode(input.hexcode)
  else if (input.unicode) unicode = input.unicode

  return unicode ? twemoji.parse(unicode, options).match(REGEX__SRC_URL)?.[1] : undefined
}

export function isEmojiHexcode(input: string): boolean {
  return REGEX__EMOJI_HEXCODE.test(input)
}

export function isEmojiCodepoint(input: string): boolean {
  return REGEX__EMOJI_CODEPOINT.test(input)
}

export function isEmoji(input: string): boolean {
  return REGEX__EMOJI_STRICT.test(input)
}

export function getEmojiNodeAttrs(emoji: Emoji): EmojiNodeAttrs {
  if (emoji.type === 'unicode') {
    return { hexcode: emoji.hexcode, label: emoji.label, unicode: emoji.unicode }
  }

  return { label: emoji.body ?? null, shortcode: emoji.shortcode, url: emoji.url }
}

export function resolveEmojiReadableName(emoji: Emoji) {
  if (emoji.type === 'custom') return emoji.label
  return getShortcodesFromUnicode(emoji.unicode)[0]
}
