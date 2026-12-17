export const useHomeserverLoginFlows = (homeserver: MaybeRefOrGetter<string | undefined>) => {
  const homeserverRef = toRef(homeserver)

  const q = useQuery({
    queryFn: () => (homeserverRef.value ? (getLoginFlows(homeserverRef.value) ?? null) : null),
    queryKey: $qk.homeserverLoginFlows(homeserverRef),
    retry: (n, e) => {
      return !authErrors.HOMESERVER_UNREACHABLE.is(e) && n <= 2
    },
  })

  return q
}
