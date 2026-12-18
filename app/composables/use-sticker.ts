import type { ImageInfo } from 'matrix-js-sdk'

export interface Sticker {
  key: string
  info: ImageInfo
  terms: string
  url: string
  name: string
  packId: string
}

export const useSticker = createGlobalState(() => {
  const { allStickerPacks } = useUserImagePacks()

  const account = computed(() => allStickerPacks.value.flatMap(getStickerFromImagePack))
  const stickerByKey = computed(() => stickerListToMap(account.value))

  return { account, stickerByKey }
})
