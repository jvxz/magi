import { required, withMessage } from '@regle/rules'

export const regleUserIdDefs = {
  required: withMessage(required, () => t('validation.user_id_required')),
  validId: withMessage(isUserId, () => t('validation.invalid_user_id')),
}

export const noSpaces = createRule({
  message: () => t('validation.no_spaces'),
  validator: value => !isString(value) || !REGEX__WHITESPACE.test(value),
})

export const homeserverAliasCharacters = (homeserver: string) =>
  createRule({
    message: () => t('validation.invalid_characters'),
    validator: value => !isString(value) || REGEX__MATRIX_ROOM_ALIAS.test(`#${value}:${homeserver}`),
  })

export const homeserverAliasMaxSize = (homeserver: string) =>
  createRule({
    message: () => t('validation.max_length'),
    validator: value => {
      if (!isString(value)) return false

      const full = `#${value}:${homeserver}`
      if (new TextEncoder().encode(full).length > 255) return false
      return true
    },
  })
