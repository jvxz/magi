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

  const add = <T extends AppNotificationName>(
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

  const notify = <T extends Exclude<AppNotificationName, 'error'>>(...args: Parameters<typeof add<T>>) => add(...args)

  const notifyError = (error: Omit<CatalogError, 'definition'>) => {
    add(
      'error',
      {
        payload: {
          description: error.fix ?? error.why,
          link: error.link,
          raw: [formatError(error), error.cause && `Cause: ${formatError(error.cause)}`].filter(isDefined).join('\n'),
          title: error.message,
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

export function isNotificationType<T extends AppNotificationName>(
  notification: AppNotification,
  key: T,
): notification is AppNotification<T> {
  return notification.key === key
}
