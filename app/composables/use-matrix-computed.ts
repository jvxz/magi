type MatrixComputedDep = keyof ReturnType<typeof useMatrixHooks>

export function useMatrixComputed<T>(events: MatrixComputedDep | MatrixComputedDep[], fn: () => T): ComputedRef<T> {
  const hooks = useMatrixHooks()
  const epoch = ref(0)

  const bump = () => epoch.value++

  if (isString(events)) hooks[events](bump)
  else for (const event of events) hooks[event](bump)

  return computed(() => {
    void epoch.value
    return fn()
  })
}
