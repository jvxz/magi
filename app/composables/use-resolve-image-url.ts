export function useResolveImageUrlFn() {
  const { client } = useMatrixClient()
  const reducedMotion = usePreferredReducedMotion()

  return (url: string | undefined, opts?: ResolveImageUrlOpts) =>
    resolveImageUrl(
      url,
      merge<ResolveImageUrlOpts, ResolveImageUrlOpts>(
        {
          allowDirectLinks: true,
          allowRedirects: true,
          animated: reducedMotion.value !== 'reduce',
          baseUrl: client.value.getHomeserverUrl(),
          useAuthentication: true,
        },
        opts ?? {},
      ),
    )
}

export function useResolveImageUrl(
  url: MaybeRefOrGetter<string | undefined>,
  opts?: MaybeRefOrGetter<ResolveImageUrlOpts>,
) {
  const urlRef = toRef(url)
  const optsRef = toRef(opts)
  const resolveImageUrl = useResolveImageUrlFn()

  const resolvedUrl = computed(() => resolveImageUrl(urlRef.value, optsRef.value))

  return resolvedUrl
}
