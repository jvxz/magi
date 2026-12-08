export function useAccountData(eventType: MaybeRefOrGetter<AccountDataEvent>) {
  const { client } = useMatrixClient()

  return useMatrixComputed('onAccountData', () => client.value.getAccountData(toValue(eventType) as any))
}
