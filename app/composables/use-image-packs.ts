export const useImagePacks = createGlobalState(() => {
  const { client } = useMatrixClient()
  return useMatrixComputed(
    ['onAccountData', 'onRoom', 'onRoomStateEvents', 'onRoomStateUpdate', 'onRoomTimeline'],
    () => getAllImagePacks(client.value),
  )
})
