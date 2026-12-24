/**
 * i18n util for functions outside component setup
 */
export const t = (key: string, params: Record<string, unknown> = {}) => useNuxtApp().$i18n.t(key, params)
