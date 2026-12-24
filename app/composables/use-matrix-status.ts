import type { SyncState } from 'matrix-js-sdk'

export function useMatrixStatus() {
  return useState('matrix:status', () =>
    ref({
      clientState: null as SyncState | null,
      isAuthed: false,
      isDataSynced: false,
      isServerSynced: false,
      isStarting: true,
    }),
  )
}
