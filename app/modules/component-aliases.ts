import type { NuxtTemplate } from 'nuxt/schema'

import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { addTemplate, defineNuxtModule, updateTemplates } from 'nuxt/kit'

const DECLARATION_RE =
  /^( {2}const | {4}readonly | {2}|export const )([\w$]+): (?:UnwrapRef<)?typeof import\((["'][^"']+["'])\)(?:\.([\w$]+)|\[["']([^"']+)["']\])?>?$/

const IMPORT_TYPES_RE = /(?:^|\/)import(?:s|-aliases)\.d\.ts$/

interface Alias {
  name: string
  path: string
  exportName?: string
}

function splitAliases(contents: string, prefix: string) {
  const aliases: Alias[] = []
  const lines: string[] = []

  for (const line of contents.split('\n')) {
    const match = DECLARATION_RE.exec(line)
    if (match?.[1] !== prefix) {
      lines.push(line)
      continue
    }
    if (lines.at(-1)?.trim() === '*/') {
      const start = lines.findLastIndex(l => l.trim() === '/**')
      lines.splice(start)
    }
    aliases.push({ exportName: match[4] ?? match[5], name: match[2]!, path: match[3]! })
  }

  return { aliases, contents: lines.join('\n') }
}

const renderExport = ({ name, path, exportName }: Alias) =>
  exportName ? `export { ${exportName} as ${name} } from ${path}` : `export * as ${name} from ${path}`

const renderExports = (aliases: Alias[]) => `${aliases.map(renderExport).join('\n')}\n`

function wrap(template: NuxtTemplate<any> | undefined, transform: (contents: string) => string | Promise<string>) {
  const getContents = template?.getContents
  if (!template || !getContents) return
  template.getContents = async data => transform(await getContents(data))
  return getContents
}

export default defineNuxtModule({
  meta: {
    name: 'component-aliases',
  },
  setup(_, nuxt) {
    const readServerNames = async () => {
      const contents = await readFile(join(nuxt.options.buildDir, 'types/server-imports.d.ts'), 'utf8').catch(() => '')
      return new Set(contents.matchAll(/^ {2}const ([\w$]+):/gm).map(m => m[1]!))
    }
    const renderGlobal = (name: string, serverNames: Set<string>) =>
      serverNames.has(name) ? `  const ${name}: typeof _Aliases.${name}` : `  export import ${name} = _Aliases.${name}`

    nuxt.hook('ready', () => {
      nuxt.hook('builder:watch', () => updateTemplates({ filter: t => IMPORT_TYPES_RE.test(t.filename) }))

      nuxt.hook('prepare:types', async () => {
        const serverNames = await readServerNames()
        const path = join(nuxt.options.buildDir, 'types/imports.d.ts')
        const contents = await readFile(path, 'utf8').catch(() => undefined)
        if (!contents) return
        const patched = contents.replace(/^ {2}export import ([\w$]+) = _Aliases\.\1$/gm, (_, name: string) =>
          renderGlobal(name, serverNames),
        )
        if (patched !== contents) await writeFile(path, patched)
      })
    })

    nuxt.hook('modules:done', () => {
      const find = (filename: string) => nuxt.options.build.templates.find(t => t.filename === filename)

      const getTypes = wrap(find('types/components.d.ts'), contents =>
        splitAliases(contents, '  ').contents.replace(
          'interface _GlobalComponents {',
          `type _Aliases = typeof import('./component-aliases')\ninterface _GlobalComponents extends _Aliases {`,
        ),
      )
      if (getTypes) {
        addTemplate({
          filename: 'types/component-aliases.d.ts',
          getContents: async data => renderExports(splitAliases(await getTypes(data), '  ').aliases),
          write: true,
        })
      }

      wrap(find('components.d.ts'), contents => {
        const { aliases, contents: rest } = splitAliases(contents, 'export const ')
        return `${renderExports(aliases)}${rest}`
      })

      const getImportTypes = wrap(find('types/imports.d.ts'), async contents => {
        const { aliases, contents: rest } = splitAliases(contents, '  const ')
        const serverNames = await readServerNames()
        const globals = aliases.map(({ name }) => renderGlobal(name, serverNames)).join('\n')

        return `import * as _Aliases from './import-aliases'\n${splitAliases(rest, '    readonly ')
          .contents.replace('declare global {', `declare global {\n${globals}`)
          .replace(
            'interface ComponentCustomProperties {',
            'interface ComponentCustomProperties extends _AliasesType {',
          )
          .replace("declare module 'vue' {", `type _AliasesType = typeof _Aliases\ndeclare module 'vue' {`)}`
      })

      if (getImportTypes) {
        addTemplate({
          filename: 'types/import-aliases.d.ts',
          getContents: async data => renderExports(splitAliases(await getImportTypes(data), '  const ').aliases),
          write: true,
        })
      }
    })
  },
})
