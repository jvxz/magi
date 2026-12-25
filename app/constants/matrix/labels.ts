import type { JoinRule } from 'matrix-js-sdk'

import { HistoryVisibility } from 'matrix-js-sdk'

export const MATRIX__HISTORY_VISIBILITY_OPTIONS = {
  [HistoryVisibility.WorldReadable]: {
    get description() {
      return t('matrix.history_visibility.world_readable.description')
    },
    get label() {
      return t('matrix.history_visibility.world_readable.label')
    },
  },
  [HistoryVisibility.Shared]: {
    get description() {
      return t('matrix.history_visibility.shared.description')
    },
    get label() {
      return t('matrix.history_visibility.shared.label')
    },
  },
  [HistoryVisibility.Invited]: {
    get description() {
      return t('matrix.history_visibility.invited.description')
    },
    get label() {
      return t('matrix.history_visibility.invited.label')
    },
  },
  [HistoryVisibility.Joined]: {
    get description() {
      return t('matrix.history_visibility.joined.description')
    },
    get label() {
      return t('matrix.history_visibility.joined.label')
    },
  },
} as const satisfies Record<HistoryVisibility, { label: string; description: string }>

export const MATRIX__JOIN_RULE_NAME_MAP: Record<JoinRule, string> = {
  get invite() {
    return t('matrix.join_rule.invite')
  },
  get knock() {
    return t('matrix.join_rule.knock')
  },
  get private() {
    return t('matrix.join_rule.private')
  },
  get public() {
    return t('matrix.join_rule.public')
  },
  get restricted() {
    return t('matrix.join_rule.restricted')
  },
}
