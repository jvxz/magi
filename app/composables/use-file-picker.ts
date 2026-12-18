import type { UseFileDialogOptions } from '@vueuse/core'

interface UseFilePickerOptions extends Omit<UseFileDialogOptions, 'accept'>, UseFileFilterOptions {
  alertTooLarge?: MaybeRefOrGetter<boolean>
  alertInvalid?: MaybeRefOrGetter<boolean>
}

export function useFilePicker(opts: UseFilePickerOptions = {}) {
  const { useMaxSize = true, alertTooLarge = true, alertInvalid = true, accept } = opts
  const { filter, partition } = useFileFilter({ accept })

  const {
    open: openRaw,
    files: fileDialogFiles,
    ...fileDialog
  } = useFileDialog({
    ...opts,
    accept: toValue(accept) ? fileValidators[toValue(accept)!].accept.join(',') : undefined,
  })

  const files = computedAsync(async () => {
    const files = fileDialogFiles.value
    if (!files) return null

    return !toValue(useMaxSize) ? files : await filter(files)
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

    const { tooLarge, valid, ...p } = await partition(selected)

    if (toValue(alertTooLarge)) p.alertTooLarge()
    if (toValue(alertInvalid)) p.alertInvalid()

    return valid
  }

  return { ...fileDialog, files, open }
}
