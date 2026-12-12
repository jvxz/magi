export function useLiveImagePack(pack: MaybeRefOrGetter<ImagePack>) {
  const allImagePacks = useImagePacks()

  return computed(() => allImagePacks.value.get(toValue(pack).id))
}
