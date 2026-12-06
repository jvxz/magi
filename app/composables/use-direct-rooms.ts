export const useDirectRooms = createSharedComposable(() => {
  const { client } = useMatrixClient()
  const status = useMatrixStatus()

  const directRooms = useMatrixComputed('onAccountData', () => {
    void status.value.isDataSynced
    return getDirectRooms(client.value)
  })

  async function addRoomToDirectList(roomId: string, userId: string) {
    const directsEvent = client.value.getAccountData(AccountDataEvent.Direct)
    let directs: Record<string, string[]> = {}

    if (isDefined(directsEvent)) directs = cloneDeep(directsEvent.getContent())

    const validDirects = mapValues(directs, (v, k) => (k === userId ? v : pull([...v], [roomId])))
    validDirects[userId] = uniq([...(validDirects[userId] ?? []), roomId])

    await client.value.setAccountData(AccountDataEvent.Direct, validDirects)
  }

  async function removeRoomFromDirectList(roomId: string) {
    const directsEvent = client.value.getAccountData(AccountDataEvent.Direct)
    let directs: Record<string, string[]> = {}

    if (isDefined(directsEvent)) directs = cloneDeep(directsEvent.getContent())

    const validDirects = mapValues(directs, v => pull([...v], [roomId]))

    await client.value.setAccountData(AccountDataEvent.Direct, validDirects)
  }

  return { addRoomToDirectList, directRooms, removeRoomFromDirectList }
})
