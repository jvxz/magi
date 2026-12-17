import type { AlertVariants } from '~/components/u/alert/root.vue'

interface AppNotificationOptions {
  emitToast?: boolean
  persist?: boolean
  variant?: AlertVariants['variant']
}

export const useNotifications = createSharedComposable(() => {
  const notificationsMap = useScopedLocalStorage<Map<AppNotification['id'], AppNotification>>('notis', new Map(), {
    shallow: true,
  })
  const toast = useToast()

  const notify = <T extends AppNotificationName>(
    key: T,
    notification: Omit<AppNotification<T>, 'key' | 'id' | 'timestamp'> & { id?: string },
    opts?: Partial<AppNotificationOptions>,
  ) => {
    const { emitToast = true, persist = true } = opts ?? {}

    const id = notification.id ?? crypto.randomUUID()
    if (persist) {
      notificationsMap.value.set(id, {
        ...notification,
        id,
        key,
        timestamp: Temporal.Now.instant().epochMilliseconds,
      })
      triggerRef(notificationsMap)
    }

    if (emitToast) {
      toast.add({ ...notification, id, key, variant: opts?.variant })
    }
  }

  const notifyError = (error: Error | ErrorShape, title?: string) => {
    if (isCatalogError(error)) {
      notify(
        'error',
        {
          payload: {
            description: title ? error.message : error.fix,
            link: error.link,
            raw: formatError(error),
            title: title ?? error.message,
          },
        },
        {
          persist: false,
          variant: 'danger',
        },
      )
      return
    }

    const shape = isError(error) ? parseError(error) : error
    notify(
      'error',
      {
        payload: {
          description: `${shape.title}: ${shape.message}`,
          raw: shape.raw,
          title: title ?? 'Something went wrong',
        },
      },
      {
        persist: false,
        variant: 'danger',
      },
    )
  }

  const dismiss = (id: AppNotification['id']) => {
    const noti = notificationsMap.value.get(id)
    if (!noti) return

    notificationsMap.value.delete(id)
    triggerRef(notificationsMap)
  }

  const dismissAll = () => (notificationsMap.value = new Map())

  const notifications = computed(() => [...notificationsMap.value.values()])

  return {
    dismiss,
    dismissAll,
    notifications,
    notificationsMap,
    notify,
    notifyError,
  }
})

function isCatalogError(error: unknown): error is CatalogError {
  return isError(error) && 'code' in error && typeof error.code === 'string' && !!findErrorDefinition(error.code)?.is(error)
}

export function isNotificationType<T extends AppNotificationName>(
  notification: AppNotification,
  key: T,
): notification is AppNotification<T> {
  return notification.key === key
}
