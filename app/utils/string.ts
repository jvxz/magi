import { REGEX__ALPHANUMERIC } from '../constants/regex'

export const createGenericFilename = () => `magi-${Date.now()}`

export function getFileExtension(value: string) {
  if (!value.trim()) {
    return null
  }

  let filename = parseFilename(value) ?? value

  try {
    filename = decodeURIComponent(filename)
  } catch {}

  const dotIndex = filename.lastIndexOf('.')

  if (dotIndex <= 0 || dotIndex === filename.length - 1) {
    return null
  }

  const extension = filename.slice(dotIndex + 1).toLowerCase()

  return REGEX__ALPHANUMERIC.test(extension) ? extension : null
}
