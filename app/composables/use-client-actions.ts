import type { AccountDataEvents, ICreateRoomOpts, MatrixError, WritableAccountDataEvents } from 'matrix-js-sdk'

export const useClientActions = () => {
  const { client } = useMatrixClient()
  const { t } = useI18n()
  const { notifyError, notify } = useNotifications()
  const { authMetadata } = useAuthMetadata()
  const { attemptAction } = useInteractiveAuth()

  const createRoom = useMutation({
    mutationFn: (opts: ICreateRoomOpts) => client.value.createRoom(opts),
    mutationKey: $mk.createRoom(),
    onError: err => notifyError(roomErrors.CREATE_FAILED({ cause: err, why: resolveErrorReason(err) })),
  })

  const deleteDevice = useMutation({
    mutationFn: async ({ deviceId }: { deviceId: string | undefined }) => {
      if (!deviceId) return

      const [err] = await attemptAsync<unknown, MatrixError | UIALegacyUnsupportedError | unknown>(() =>
        attemptAction(authDict => client.value.deleteDevice(deviceId, authDict ?? undefined)),
      )

      if (!err) return false

      if (!(err instanceof UIALegacyUnsupportedError) || !authMetadata.value?.account_management_uri) throw err

      const url = new URL(authMetadata.value.account_management_uri)
      url.searchParams.set('action', MATRIX__ACCOUNT_MANAGEMENT_ACTIONS.SESSION_END)
      url.searchParams.set('device_id', deviceId)
      await navigateTo(url.href, { external: true, open: { target: '_blank' } })

      return true
    },
    mutationKey: $mk.deleteDevice(),
    onSuccess: (res, { deviceId }) => {
      if (res) return

      notify('generic', {
        payload: {
          description: t('notifications.device_removed.description', { id: deviceId }),
          title: t('notifications.device_removed.title'),
        },
      })
    },
  })

  const renameDevice = useMutation({
    mutationFn: async ({ deviceId, name }: { deviceId: string; name: string }) =>
      client.value.setDeviceDetails(deviceId, { display_name: name }),
    mutationKey: $mk.renameDevice(),
    onError: err => notifyError(deviceErrors.RENAME_FAILED({ cause: err, why: resolveErrorReason(err) })),
  })

  const editAccountDataBase = useMutation({
    mutationFn: <T extends keyof WritableAccountDataEvents>(opts: { event: T; content: AccountDataEvents[T] }) => {
      const { event, content } = opts
      return client.value.setAccountData(event, content)
    },
    mutationKey: $mk.editAccountData(),
    onError: err =>
      notifyError(clientErrors.ACCOUNT_DATA_CREATION_FAILED({ cause: err, why: resolveErrorReason(err) })),
  })
  const editAccountData = {
    ...editAccountDataBase,
    mutate: <T extends keyof WritableAccountDataEvents>(
      event: T,
      content: AccountDataEvents[T],
      options?: Parameters<typeof editAccountDataBase.mutate>[1],
    ) => editAccountDataBase.mutate({ content, event }, options),
    mutateAsync: <T extends keyof WritableAccountDataEvents>(
      event: T,
      content: AccountDataEvents[T],
      options?: Parameters<typeof editAccountDataBase.mutateAsync>[1],
    ) => editAccountDataBase.mutateAsync({ content, event }, options),
  }

  return { createRoom, deleteDevice, editAccountData, renameDevice }
}
