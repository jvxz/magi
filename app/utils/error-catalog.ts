export const uploadErrors = defineErrorCatalog('upload', {
  FILE_TOO_LARGE: {
    fix: 'Pick a smaller file or compress it first',
    message: ({ maxSize }: { maxSize?: number }) =>
      isUndefined(maxSize) ? 'File is too large' : `File is larger than ${formatBytes(maxSize)}`,
  },
})
