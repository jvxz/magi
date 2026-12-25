import type { Maybe } from '@regle/core'

import { required, withAsync, withMessage } from '@regle/rules'

export const regleUserIdDefs = {
  required: withMessage(required, () => t('validation.user_id_required')),
  validId: withMessage(isUserId, () => t('validation.invalid_user_id')),
}

export function getValidHomeserverRule() {
  const queryClient = useQueryClient()

  return withMessage(
    withAsync(async (value: Maybe<string>) => {
      if (!value) return true

      try {
        const config = await queryClient.ensureQueryData({
          queryFn: () => getHomeserverConfig(value),
          queryKey: $qk.homeserverConfig(value).map(toValue),
        })
        return isHomeserverValid(config)
      } catch {
        return false
      }
    }),
    () => t('errors.auth.invalid_homeserver'),
  )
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
