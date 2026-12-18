import type { UseFileDialogOptions } from '@vueuse/core'

interface UseFilePickerOptions extends Omit<UseFileDialogOptions, 'accept'> {
  /**
   * force max file size from homeserver media config
   */
  useMaxSize?: MaybeRefOrGetter<boolean>
  alertTooLarge?: MaybeRefOrGetter<boolean>
  accept?: ValidatableFiles
}

export function useFilePicker(opts: UseFilePickerOptions = {}) {
  const { useMaxSize = true, alertTooLarge = true } = opts
  const { mediaConfig } = useMediaConfig()
  const { notifyError } = useNotifications()

  const {
    open: openRaw,
    files: fileDialogFiles,
    ...fileDialog
  } = useFileDialog({
    ...opts,
    accept: opts.accept ? fileValidators[opts.accept].accept.join(',') : undefined,
  })

  const partitionBySize = async (files: FileList) => {
    const dataTransfer = new DataTransfer()
    const tooLarge: File[] = []
    const invalid: File[] = []
    for (const file of files) {
      if (file.size > mediaConfig.value['m.upload.size']) {
        tooLarge.push(file)
        continue
      }

      if (opts.accept && (await fileValidators[opts.accept].validate(file))) {
        invalid.push(file)
        continue
      }

      dataTransfer.items.add(file)
    }

    return { invalid, tooLarge, valid: dataTransfer.files }
  }

  const files = computedAsync(async () => {
    const files = fileDialogFiles.value
    if (!files) return null

    return !toValue(useMaxSize) ? files : (await partitionBySize(files)).valid
  }, null)

  const open = async () => {
    openRaw()

    const { promise, resolve } = Promise.withResolvers<FileList | null>()
    const changeHook = fileDialog.onChange(resolve)
    const cancelHook = fileDialog.onCancel(() => resolve(null))
    const selected = await promise.finally(() => {
      changeHook.off()
      cancelHook.off()
    })

    if (!toValue(useMaxSize) || !selected) return selected

    const { tooLarge, valid } = await partitionBySize(selected)

    if (toValue(alertTooLarge) && tooLarge.length)
      notifyError(
        uploadErrors.FILES_TOO_LARGE({
          count: tooLarge.length,
          maxSize: mediaConfig.value['m.upload.size'],
          why: tooLarge.map(f => f.name).join('\n'),
        }),
      )

    return valid
  }

  return { ...fileDialog, files, open }
}
