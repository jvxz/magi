import { isEqual } from 'es-toolkit'

export function useUnsavedChanges<T extends object>(
  source: Ref<T>,
  onCommit: (draft: T) => unknown | Promise<unknown>,
  normalize: (value: T) => { [K in keyof T]: unknown } = v => v,
) {
  const { cloned: unsavedChanges, sync } = useCloned(source, { manual: true })
  const baseline = shallowRef(source.value)

  const keys = computed(() => [...new Set([...objectKeys<T>(baseline.value), ...objectKeys<T>(unsavedChanges.value)])])
  const changedKeys = computed(() => {
    const changed = new Set<keyof T>()
    for (const key of keys.value) {
      if (!isEqual(unsavedChanges.value[key], baseline.value[key])) changed.add(key)
    }
    return changed
  })

  const isDirty = computed(() => !!changedKeys.value.size)
  const sourceHasChanges = computed(() => keys.value.some(key => !isEqual(source.value[key], baseline.value[key])))

  watch(source, current => {
    const next = { ...baseline.value }
    const draft = normalize(unsavedChanges.value)
    const incoming = normalize(current)

    const allKeys = new Set([...objectKeys<T>(baseline.value), ...objectKeys<T>(current)])
    for (const key of allKeys) {
      const conflicts = changedKeys.value.has(key) && !isEqual(draft[key], incoming[key])
      if (conflicts) continue

      next[key] = current[key]
      unsavedChanges.value[key] = cloneDeep(current[key])
    }

    baseline.value = next
  })

  const isEdited = <R>(select: (s: T) => R) => !isEqual(select(unsavedChanges.value), select(baseline.value))

  const resetChanges = () => {
    baseline.value = source.value
    sync()
  }

  const isCommitting = ref(false)
  const commitChanges = async () => {
    isCommitting.value = true
    try {
      await onCommit(cloneDeep(unsavedChanges.value))
    } finally {
      isCommitting.value = false
    }
  }

  return { commitChanges, isCommitting, isDirty, isEdited, resetChanges, sourceHasChanges, unsavedChanges }
}
