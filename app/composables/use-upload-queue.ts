import type { UploadResponse } from 'matrix-js-sdk'

export interface QueuedUpload {
  cancel: () => void
  file: UploadContentFile
  id: string
  name?: string
  progress: Readonly<Ref<number>>
  promise: Promise<UploadResponse | undefined>
}

export function useUploadQueue() {
  const { uploadContent } = useUploadContent()
  const uploads = shallowReactive<Map<string, QueuedUpload>>(new Map())
  const semaphore = new Semaphore(3)

  const cancelAll = () => uploads.forEach(({ cancel }) => cancel())

  const upload = (opts: Omit<UploadContentOpts, 'abortController' | 'progressHandler'>) => {
    const { file } = opts
    const id = crypto.randomUUID()
    const abortController = new AbortController()
    const progress = ref(0)

    const promise = async () => {
      await semaphore.acquire()

      try {
        if (abortController.signal.aborted) return

        return await uploadContent.mutateAsync({
          abortController,
          file,
          progressHandler: ({ loaded, total }) => (progress.value = loaded / total),
        })
      } finally {
        semaphore.release()
        uploads.delete(id)
      }
    }

    const queued: QueuedUpload = {
      cancel: () => abortController.abort(),
      file,
      id,
      progress,
      promise: promise(),
    }

    uploads.set(id, queued)
    return queued
  }

  onScopeDispose(cancelAll)

  return { upload, uploads }
}
