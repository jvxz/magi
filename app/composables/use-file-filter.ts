export interface UseFileFilterOptions {
  /**
   * force max file size from homeserver media config
   */
  useMaxSize?: MaybeRefOrGetter<boolean>
  alertTooLarge?: MaybeRefOrGetter<boolean>
  accept?: MaybeRefOrGetter<ValidatableFiles>
}

export function useFileFilter(opts: UseFileFilterOptions = {}) {
  const { accept } = opts
  const { mediaConfig } = useMediaConfig()
  const { notifyError } = useNotifications()

  const partition = async (files: File[] | FileList) => {
    const dataTransfer = new DataTransfer()
    const tooLarge: File[] = []
    const invalid: File[] = []
    for (const file of files) {
      if (file.size > mediaConfig.value['m.upload.size']) {
        tooLarge.push(file)
        continue
      }

      if (accept && (await fileValidators[toValue(accept)].validate(file))) {
        invalid.push(file)
        continue
      }

      dataTransfer.items.add(file)
    }

    const alertTooLarge = () =>
      tooLarge.length &&
      notifyError(
        uploadErrors.FILES_TOO_LARGE({
          count: tooLarge.length,
          maxSize: mediaConfig.value['m.upload.size'],
          why: tooLarge.map(f => f.name).join('\n'),
        }),
      )

    const alertInvalid = () =>
      toValue(accept) &&
      invalid.length &&
      notifyError(
        uploadErrors.FILES_INVALID({
          acceptableType: toValue(accept)!,
          count: invalid.length,
          why: invalid.map(f => f.name).join('\n'),
        }),
      )

    return { alertInvalid, alertTooLarge, invalid, tooLarge, valid: dataTransfer.files }
  }

  const filter = async (files: File[] | FileList) => {
    const { valid } = await partition(files)
    return valid
  }

  return { filter, partition }
}
