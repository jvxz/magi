<script lang="ts" setup generic="T extends MediaPickerGridItem">
import { defaultRangeExtractor } from '@tanstack/vue-virtual'
import { useFilter } from 'reka-ui'

import type { MediaPickerActiveSection, MediaPickerGridItem, MediaPickerItem } from './root.vue'

import { getMediaPickerItemId, injectMediaPickerContext } from './root.vue'

export interface UMediaPickerGridSection<T> {
  key: string
  label: string
  action?: {
    icon: string
    onClick: (event: Event) => any
  }
  avatarUrl?: string
  icon?: string
  items: T[]
}

export interface UMediaPickerGridProps<T> {
  sections: UMediaPickerGridSection<T>[]
  columns: number
  cellSize: number
  label: string
  loading?: boolean
  itemTitle?: (item: T) => string | undefined
  toPickItem: (item: T) => MediaPickerItem
}

const props = defineProps<UMediaPickerGridProps<T>>()

defineSlots<{ cell: (props: { item: T }) => any }>()

const HEADER_SIZE = 24

const { t } = useI18n()

const {
  activeCellId,
  activeItem,
  gridId,
  isInputFocused,
  onInputMove,
  onPick,
  scopeId,
  searchQuery,
  activeSection,
  ...ctx
} = injectMediaPickerContext()

const scrollEl = useTemplateRef('scrollEl')

interface FlatHeader {
  type: 'header'
  label: string
  key: string
  section: UMediaPickerGridSection<T>
}

interface FlatCells {
  type: 'cells'
  items: T[]
  key: string
  start: number
}
type FlatRow = FlatHeader | FlatCells

const filteredSections = computed(() =>
  props.sections.flatMap(section => {
    const items = getFilteredItems(section.items)
    return items.length ? [{ ...section, items }] : []
  }),
)

const flatList = computed(() => {
  const flat: FlatRow[] = []
  let count = 0

  for (const section of filteredSections.value) {
    flat.push({ key: section.key, label: section.label, section, type: 'header' })

    for (let i = 0; i < section.items.length; i += props.columns) {
      const rowItems = section.items.slice(i, i + props.columns)
      flat.push({ items: rowItems, key: makeKey([i, section.key]), start: count, type: 'cells' })
      count += rowItems.length
    }
  }

  return flat
})

const headerIndices = computed(() => flatList.value.flatMap(({ type }, i) => (type === 'header' ? [i] : [])))
const activeHeaderIdx = ref<number>()
watchEffect(() => {
  const flatRow = flatList.value[activeHeaderIdx.value ?? 0]
  if (!flatRow || flatRow.type !== 'header') return

  activeSection.value = props.sections.find(s => s.key === flatRow.key)
})

const isSticky = (idx: number) => headerIndices.value.includes(idx)
const isActiveSticky = (idx: number) => activeHeaderIdx.value === idx

const virtualizer = useListVirtualizer(flatList, scrollEl, {
  estimateSize: row => (row.type === 'header' ? HEADER_SIZE : props.cellSize),
  getItemKey: row => row.key,
  overscan: 4,
  rangeExtractor: range => {
    const active = headerIndices.value.toReversed().find(i => i <= range.startIndex)
    activeHeaderIdx.value = active

    const next = new Set([...headerIndices.value, ...defaultRangeExtractor(range)])
    return [...next].toSorted((a, b) => a - b)
  },
})

const virtualItems = computed(() => virtualizer.value.getVirtualItems())
const totalSize = computed(() => virtualizer.value.getTotalSize())

const flatItems = computed(() => {
  const items: T[] = []
  for (const row of flatList.value) {
    if (row.type === 'cells') items.push(...row.items)
  }

  return items
})

const getCellId = (idx: number) => getMediaPickerItemId(scopeId, String(idx))

const activeIdx = ref(0)
watch(activeIdx, idx => {
  const item = flatItems.value[idx]
  activeItem.value = item && props.toPickItem(item)
  activeCellId.value = item && getCellId(idx)
  if (!item) return

  const id = getCellId(idx)

  nextTick(() => {
    const el = document.getElementById(id)
    el?.scrollIntoView({ block: 'nearest' })
  })
})

const cellIdx = (rowIdx: number, i: number) => (flatList.value[rowIdx] as FlatCells).start + i

function move(key: string) {
  const idx = activeIdx.value

  const rows: { start: number; len: number }[] = []
  let count = 0
  for (const row of flatList.value) {
    if (row.type === 'cells') {
      rows.push({ len: row.items.length, start: count })
      count += row.items.length
    }
  }

  if (!rows.length) return

  let rowIdx = 0
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]
    if (!row) continue
    if (idx >= row.start && idx < row.start + row.len) {
      rowIdx = i
      break
    }
  }
  const col = idx - rows[rowIdx]!.start

  switch (key) {
    case 'ArrowUp':
      if (rowIdx === 0) {
        isInputFocused.value = true
        // oxlint-disable-next-line no-useless-return
        return
      }

      for (let i = rowIdx - 1; i >= 0; i--) {
        const r = rows[i]
        if (!r) continue
        if (col < r.len) {
          activeIdx.value = r.start + col
          break
        }
      }
      break
    case 'ArrowDown':
      for (let i = rowIdx + 1; i < rows.length; i++) {
        const r = rows[i]
        if (!r) continue
        if (col < r.len) {
          activeIdx.value = r.start + col
          break
        }
      }
      break
    case 'ArrowLeft':
      activeIdx.value = clampIdx(idx - 1)
      break
    case 'ArrowRight':
      activeIdx.value = clampIdx(idx + 1)
      break
  }
}

let wasInInput = false
onInputMove(({ dir }) => {
  if (dir === 'down' && isInputFocused.value) {
    isInputFocused.value = false
    wasInInput = true
  }
})

onKeyDown(
  ({ key }) => ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Enter'].includes(key),
  e => {
    const { key } = e

    // only proceed on grid cell buttons
    if (e.target instanceof Element && e.target.closest('button:not([role="gridcell"])')) return

    if (key === 'Enter' && !isInputFocused.value) {
      if (activeItem.value) {
        e.preventDefault()
        onPick?.(activeItem.value)
      }

      return
    }

    if (isInputFocused.value) return

    e.preventDefault()

    if (wasInInput) wasInInput = false
    else move(key)
  },
)

watch(
  searchQuery,
  () => {
    activeIdx.value = 0
    const item = flatItems.value[0]
    activeItem.value = item && props.toPickItem(item)
    activeCellId.value = item && getCellId(0)
    virtualizer.value.scrollToIndex(0)
  },
  { immediate: true },
)

function makeKey(input: (string | number)[]) {
  return `r-${input.join('-')}`
}

const { contains } = useFilter({ sensitivity: 'base' })
function getFilteredItems(items: T[]): T[] {
  if (!searchQuery.value) return items

  const filtered: T[] = []
  for (const item of items) {
    if (contains(item.terms, searchQuery.value)) filtered.push(item)
  }
  return filtered
}
syncRef(filteredSections, ctx.currentSections, { direction: 'ltr' })

function clampIdx(idx: number) {
  return clamp(idx, 0, flatItems.value.length - 1)
}

const { polite } = useAnnouncer()
watchDebounced(
  () => [searchQuery.value, flatItems.value.length],
  ([query, count]) => {
    if (!query) return
    polite(count === 0 ? t('common.no_results') : t('ui.media_picker.result_count', count as number))
  },
  { debounce: 300 },
)

const gridStyle = computed(() => ({ gridTemplateColumns: `repeat(${props.columns}, minmax(0, 1fr))` }))
const cellStyle = computed(() => ({ height: `${props.cellSize}px`, width: `${props.cellSize}px` }))

watchEffect(() => {
  ctx.setActiveSection.value = (section: MediaPickerActiveSection, scroll = false) => {
    if (searchQuery.value) return

    activeSection.value = section
    if (scroll) {
      const idx = flatList.value.findIndex(r => r.key === section.key && r.type === 'header')
      if (idx !== -1) virtualizer.value.scrollToIndex(idx, { align: 'start' })
    }
  }
})
</script>

<template>
  <div
    class="rounded shrink size-full relative overflow-hidden"
    :class="!ctx.sectionList.value && 'pl-[var(--media-picker-padding)]'"
    :style="{
      '--active-color': `color-mix(in srgb, var(--selected) ${isInputFocused ? '80%' : '100%'}, transparent)`,
    }"
  >
    <div ref="scrollEl" class="overscroll-none size-full overflow-x-hidden overflow-y-auto scrollbar-gutter-stable">
      <div
        v-if="!props.loading"
        :id="gridId"
        role="grid"
        :aria-label="props.label"
        class="w-full relative"
        :style="{ height: `${totalSize}px` }"
      >
        <div
          v-for="v in virtualItems"
          :key="flatList[v.index]!.key"
          :ref="el => el && virtualizer.measureElement(el as HTMLElement)"
          :data-index="v.index"
          role="presentation"
          :style="
            isActiveSticky(v.index)
              ? {
                  position: 'sticky',
                  top: '0px',
                  left: 0,
                  width: '100%',
                  zIndex: 1,
                }
              : {
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  transform: `translateY(${v.start}px)`,
                  ...(isSticky(v.index) ? { zIndex: 0 } : {}),
                }
          "
        >
          <div
            v-if="flatList[v.index]!.type === 'header'"
            class="bg-popover flex gap-1 h-6 items-center"
            :style="{ zIndex: v.index }"
          >
            <p class="text-xs text-muted-foreground font-medium ps-1.5">
              {{ (flatList[v.index] as FlatHeader).label }}
            </p>

            <UButton
              v-if="(flatList[v.index] as FlatHeader).section.action"
              size="icon-xs"
              variant="ghost"
              class="rounded-sm size-4"
              @click="
                e => {
                  ctx.triggerSectionAction((flatList[v.index] as FlatHeader).section)
                  ;(flatList[v.index] as FlatHeader).section.action!.onClick(e)
                }
              "
            >
              <Icon :name="(flatList[v.index] as FlatHeader).section.action!.icon" />
            </UButton>
          </div>

          <div v-else role="row" class="grid" :style="gridStyle">
            <button
              v-for="(item, i) in (flatList[v.index] as FlatCells).items"
              :id="getCellId(cellIdx(v.index, i))"
              :key="item.key"
              :title="props.itemTitle?.(item)"
              role="gridcell"
              tabindex="-1"
              type="button"
              :data-active="cellIdx(v.index, i) === activeIdx ? '' : undefined"
              class="text-base rounded grid aspect-square transition-transform place-items-center data-[active]:bg-[var(--active-color)]"
              :style="cellStyle"
              @click="onPick?.(props.toPickItem(item))"
              @mouseover="activeIdx = cellIdx(v.index, i)"
            >
              <slot name="cell" :item />
            </button>
          </div>
        </div>
      </div>
      <template v-else>
        <div :id="gridId" role="grid" :aria-label="props.label" aria-busy="true">
          <div class="ps-1 bg-popover h-6 top-0 sticky z-2">
            <USkeleton class="text-xs text-muted-foreground font-medium h-1lh w-1/3" />
          </div>

          <div role="presentation" class="grid" :style="gridStyle">
            <USkeleton
              v-for="i in props.columns * 7"
              :key="i"
              class="m-0.5 w-auto aspect-square z-1 overflow-clip"
              :style="{ contentVisibility: 'auto', containIntrinsicSize: `${props.cellSize}px ${props.cellSize}px` }"
            />
          </div>
        </div>
      </template>
    </div>
  </div>
</template>
