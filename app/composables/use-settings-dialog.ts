export const useSettingsDialog = createGlobalState(() => {
  const open = shallowRef(false)
  const searchQuery = shallowRef<string>('')

  return {
    open,
    searchQuery,
  }
})
