export type MaybeElement = HTMLElement | null | undefined
export type ElementOrDimensions = HTMLElement & {
  scrollTop: number
  scrollHeight: number
  clientHeight: number
  offsetTop: number
}

export const rAF = () => new Promise(r => requestAnimationFrame(r))

export function scrollToBottom(el: MaybeElement) {
  if (!el) return

  el.scrollTo({
    behavior: 'instant',
    top: el.scrollHeight,
  })
}

export function getIntersectingNodes(
  el: MaybeElement,
  padHeight?: number,
  overrides?: {
    containerScrollTop?: number
    containerClientHeight?: number
  },
) {
  if (!el) return

  const containerCanScroll = canElementScroll(el)
  if (
    !containerCanScroll &&
    overrides?.containerScrollTop === undefined &&
    overrides?.containerClientHeight === undefined
  )
    return [...el.children].filter(c => !c.hasAttribute('data-ignore')) as HTMLElement[]

  const containerScrollTop = overrides?.containerScrollTop ?? el.scrollTop
  const containerClientHeight = overrides?.containerClientHeight ?? el.clientHeight

  const children = el.children
  const intersecting: HTMLElement[] = []
  for (let i = 0; i < children.length; i++) {
    const child = children[i] as HTMLElement | undefined
    if (!child || child.hasAttribute('data-ignore')) continue

    if (isIntersecting({ clientHeight: containerClientHeight, scrollTop: containerScrollTop }, child, padHeight))
      intersecting.push(child)
  }

  return intersecting
}

export function canElementScroll(el: MaybeElement) {
  if (!el) return false

  return el.scrollHeight > el.offsetHeight
}

export const getScrollBottom = (el: HTMLElement) => el.clientHeight + el.scrollTop

export function isIntersecting(
  vpEl: Pick<ElementOrDimensions, 'clientHeight' | 'scrollTop'>,
  childEl: HTMLElement,
  padHeight?: number,
) {
  const top = childEl.offsetTop
  const bottom = top + Math.max(childEl.offsetHeight, childEl.offsetHeight + (padHeight ?? 0))

  const viewTop = vpEl.scrollTop
  const viewBottom = viewTop + Math.max(vpEl.clientHeight, vpEl.clientHeight + (padHeight ?? 0))

  return bottom > viewTop && top < viewBottom
}

type DimensionsWithDataset = Pick<ElementOrDimensions, 'clientHeight'> & { dataset: HTMLElement['dataset'] }

export function getTotalNodeHeights<T extends ChildNode | HTMLElement | DimensionsWithDataset>(
  nodes: T[],
  initHeight?: number,
  calcWhile?: (currentHeight: number) => boolean,
  onCalc?: (node: T) => void,
) {
  let currentHeight = initHeight ?? 0
  const scannedNodes: T[] = []
  let stoppedEarly = false

  for (let i = 0; i < nodes.length; i++) {
    if (calcWhile && !calcWhile(currentHeight) && scannedNodes.length > 0) {
      stoppedEarly = true
      break
    }

    const node = nodes[i]
    if (!node || !('clientHeight' in node)) continue

    if (node instanceof HTMLElement && node.hasAttribute('data-ignore')) continue

    onCalc?.(node)

    currentHeight += node.clientHeight
    scannedNodes.push(node)
  }

  return {
    scannedNodes,
    stoppedEarly,
    totalHeights: currentHeight,
  }
}

export function readRenderAttrs(el: HTMLElement) {
  return Object.fromEntries(Array.from(el.attributes, ({ name, value }) => [name, value]))
}

export function isElementEditable(el: Element) {
  const { body } = document

  // https://github.com/vueuse/vueuse/blob/main/packages/core/onStartTyping/index.ts#L6C1-L25C2
  // If not element has focus, we assume it is not editable, too.
  if (el === body) return false

  // Assume <input> and <textarea> elements are editable.
  switch (el.tagName) {
    case 'INPUT':
    case 'TEXTAREA':
      return true
  }

  // Check if any other focused element id editable.
  return el.hasAttribute('contenteditable')
}

export function isFocusedElementEditable() {
  return document.activeElement ? isElementEditable(document.activeElement) : false
}

export function createFrozenReference(trigger: HTMLElement): VirtualElement {
  const rect = trigger.getBoundingClientRect()

  return {
    contextElement: trigger,
    getBoundingClientRect: () => rect,
  }
}

export function createPointReference(point: { clientX: number; clientY: number }): VirtualElement {
  const { clientX: x, clientY: y } = point

  const rect: ClientRectObject = { bottom: y, height: 0, left: x, right: x, top: y, width: 0, x, y }
  return { getBoundingClientRect: () => rect }
}

const MIME_PARAMS_RE = /;.*/
const MIME_EXTENSIONS: Record<string, string> = {
  'image/avif': 'avif',
  'image/gif': 'gif',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/svg+xml': 'svg',
  'image/webp': 'webp',
}

export type SaveAsInput = Blob | BlobPart | BlobPart[]
export function saveAs(input: SaveAsInput, filename: string, mimeType = 'application/octet-stream'): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    throw new Error('saveAs() must be called in a browser.')
  }

  let name = filename.trim()

  if (!name) {
    throw new TypeError('saveAs() requires a non-empty filename.')
  }

  const blob =
    input instanceof Blob
      ? input
      : new Blob(Array.isArray(input) ? input : [input], {
          type: mimeType,
        })

  const hasExtension = !!getFileExtension(filename)
  if (!hasExtension) {
    const type = mimeType.replace(MIME_PARAMS_RE, '').trim().toLowerCase()
    const ext = MIME_EXTENSIONS[type]
    if (ext) name = `${name}.${ext}`
  }

  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  const parent = document.body ?? document.documentElement

  if (!parent) {
    URL.revokeObjectURL(url)
    throw new Error('Cannot access the document root.')
  }

  anchor.href = url
  anchor.download = name
  anchor.hidden = true

  const cleanup = (): void => {
    URL.revokeObjectURL(url)
    anchor.remove()
  }

  try {
    parent.append(anchor)
    anchor.click()
  } finally {
    window.setTimeout(cleanup, 1000)
  }
}

export async function saveAsImage(imageUrl: string, filename: string, mimeType?: string) {
  const response = await fetch(imageUrl)

  if (!response.ok) {
    throw new Error(`Image download failed: ${response.status}`)
  }

  const imageBlob = await response.blob()

  saveAs(imageBlob, filename, mimeType ?? response.headers.get('Content-Type') ?? undefined)
}
