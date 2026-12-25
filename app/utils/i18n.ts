/**
 * i18n util for functions outside component setup
 */
export const t = (key: string, params: Record<string, unknown> = {}, plural?: number): string => {
  const i18n = tryUseNuxtApp()?.$i18n
  if (!i18n) return key
  return plural === undefined ? i18n.t(key, params) : i18n.t(key, params, plural)
}

export type Translate = typeof t
