import { describe, expect, it } from 'vitest'

function render(input: string) {
  const [segment, ...rest] = useMarked(mdBold(input)).value
  expect(rest).toHaveLength(0)

  const el = document.createElement('div')

  el.innerHTML = segment?.type === 'html' ? segment.html : ''
  return el
}

describe('mdBold', () => {
  it.each([
    '[click](https://wicked.example)',
    '![img](https://wrong.example/a.png)',
    'https://monster.example',
    'www.dastardly.example',
    'a@atrocious.example',
    '<a href="https://shady.example">x</a>',
    '**a** _b_ __c__ ~~d~~ `e`',
    '&amp; \\ a_b!',
    '@user:server.example',
    '👩‍💻 — 日本',
  ])('renders %s as bold text', input => {
    const el = render(input)
    expect(el.textContent?.trim()).toBe(input)
    expect([...el.querySelectorAll('*')].map(e => e.tagName)).toEqual(['P', 'STRONG'])
  })

  it('keeps newlines from starting new blocks', () => {
    expect(render(' a\n\n# b ').querySelector('strong')?.textContent).toBe(' a\n\n# b ')
  })
})
