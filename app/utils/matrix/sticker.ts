export function getStickerFromPackImage(packId: string, name: string, packImage: PackImage): Sticker {
  return {
    info: packImage.info,
    key: `${packId}/${name}`,
    name,
    packId,
    terms: packImage.body ? `${name} ${packImage.body}` : name,
    url: packImage.url,
  }
}

export function getStickerFromImagePack(imagePack: ImagePack): Sticker[] {
  return objectEntries(imagePack.images).map(([name, image]) => getStickerFromPackImage(imagePack.id, name, image))
}

export function stickerListToMap(stickerList: Sticker[]) {
  const map = new Map<string, Sticker>()
  for (const sticker of stickerList) {
    map.set(sticker.key, sticker)
  }
  return map
}
