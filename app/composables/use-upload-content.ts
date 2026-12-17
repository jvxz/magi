import type { MatrixError, UploadOpts, UploadProgress, UploadResponse } from 'matrix-js-sdk'

export function useUploadContent() {
  const { client } = useMatrixClient()
  const { mediaConfig } = useMediaConfig()
  const { notifyError } = useNotifications()
  const progress = ref<UploadProgress>()
  const abortController = shallowRef<AbortController>()

  const uploadContentMutation = useMutation({
    mutationFn: async (params: Omit<UploadOpts, 'progressHandler'> & { file: UploadContentFile }) => {
      const { file, ...opts } = params ?? {}

      const maxSize = mediaConfig.value?.['m.upload.size']
      if (file.size > maxSize) throw uploadErrors.FILE_TOO_LARGE({ maxSize })

      abortController.value = opts.abortController ?? new AbortController()

      const [err, res] = await attemptAsync<UploadResponse, MatrixError>(() =>
        uploadContent(client.value, file!, {
          ...opts,
          abortController: abortController.value,
          progressHandler: p => (progress.value = p),
        }),
      )

      progress.value = undefined
      abortController.value = undefined

      if (err) throw err
      return res
    },
    mutationKey: $mk.uploadContent(),
    onError: err => {
      if (err instanceof DOMException) return

      if (uploadErrors.is(err)) notifyError(err)
      else notifyError(err, err.message)
    },
  })

  return {
    progress,
    uploadContent: { ...uploadContentMutation, abort: () => abortController.value?.abort() },
  }
}
