/**
 * Reads data out of the approved prototype (`site/*.html`). Pure functions: no network, no file
 * access, so tests can feed them small HTML strings.
 *
 * The prototype keeps its data as `const NAME = [...]` declarations inside one inline script
 * (wrapped in a `{ ... }` block). We parse the script with acorn and evaluate ONLY the whitelisted
 * declarations, one at a time, in a fresh `node:vm` context: no `require`, no `process`, no
 * network, no file system, a 500 ms timeout. Earlier declarations stay visible to later ones
 * because some initialisers use a helper constant defined above them (for example `ICON`).
 */
import * as acorn from 'acorn'
import vm from 'node:vm'

export type ScriptBlocks = Record<string, unknown>

/** Every inline `<script>` body (scripts with a `src` are skipped). */
export function inlineScripts(html: string): string[] {
  return [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map(
    (m) => m[1] ?? '',
  )
}

type DeclNode = {
  type: string
  body?: DeclNode[]
  declarations?: { id: { type: string; name?: string }; init?: { start: number; end: number } }[]
}

/** Top-level declarations of a script, looking inside a single wrapping `{ ... }` block. */
function topLevelDeclarations(program: DeclNode): DeclNode[] {
  const out: DeclNode[] = []
  const visit = (nodes: DeclNode[]) => {
    for (const node of nodes) {
      if (node.type === 'VariableDeclaration') out.push(node)
      else if (node.type === 'BlockStatement' && node.body) visit(node.body)
    }
  }
  visit(program.body ?? [])
  return out
}

const SANDBOX_TIMEOUT_MS = 500

/**
 * Evaluates the named constants of one inline script. Names not present are simply absent from the
 * result; the caller decides whether that is an error.
 */
export function evaluateBlocks(script: string, names: readonly string[]): ScriptBlocks {
  const wanted = new Set(names)
  const program = acorn.parse(script, { ecmaVersion: 'latest' }) as unknown as DeclNode
  // `codeGeneration` off: the sandbox cannot call eval or Function either.
  const context = vm.createContext(Object.create(null), {
    codeGeneration: { strings: false, wasm: false },
  })
  const result: ScriptBlocks = {}

  for (const declaration of topLevelDeclarations(program)) {
    for (const item of declaration.declarations ?? []) {
      if (item.id.type !== 'Identifier' || !item.id.name || !item.init) continue
      const name = item.id.name
      const source = script.slice(item.init.start, item.init.end)
      // Make every simple constant visible to the ones after it, but only collect the wanted ones.
      let value: unknown
      try {
        value = vm.runInContext(`(${source})`, context, { timeout: SANDBOX_TIMEOUT_MS })
      } catch {
        // A constant that depends on the DOM (for example `const el = $("x")`) is not data.
        continue
      }
      vm.runInContext(`globalThis[${JSON.stringify(name)}] = (${source})`, context, {
        timeout: SANDBOX_TIMEOUT_MS,
      })
      if (wanted.has(name)) result[name] = JSON.parse(JSON.stringify(value ?? null))
    }
  }
  return result
}

/** The data constants of a whole page: the first inline script that defines any wanted name. */
export function extractPageBlocks(html: string, names: readonly string[]): ScriptBlocks {
  const merged: ScriptBlocks = {}
  for (const script of inlineScripts(html)) Object.assign(merged, evaluateBlocks(script, names))
  return merged
}

type AstNode = { type: string; [key: string]: unknown }

const isNode = (value: unknown): value is AstNode =>
  typeof value === 'object' && value !== null && typeof (value as AstNode).type === 'string'

function walk(node: unknown, visit: (node: AstNode) => void): void {
  if (Array.isArray(node)) return node.forEach((child) => walk(child, visit))
  if (!isNode(node)) return
  visit(node)
  for (const value of Object.values(node)) {
    if (value && typeof value === 'object') walk(value, visit)
  }
}

export type ScriptCopy = {
  /** The element id the script writes to, for example "ototal". */
  id: string
  property: 'innerHTML' | 'textContent'
  /** Template text with each `${expression}` replaced by `{expression source}`. */
  template: string
  /** The same text without tags, for reading and diffing. */
  text: string
  /** For `$("id").innerHTML = ["a", "b"].map(...)`: the string items of the array literal. */
  items?: string[]
}

const stripTags = (html: string): string =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/**
 * Copy that the prototype's JavaScript writes into the page: `$("id").innerHTML = \`...\`` and
 * `$("id").textContent = "..."`. Hand-typed figures and sentences hide in those strings (for
 * example the "installed at our own sites" totals), so they are listed here for review.
 * Only assignments whose target is `$("literal id")` and whose value is a string or template
 * literal are read; anything computed beyond that is reported with its expressions in braces.
 */
const expressionSource = (script: string, node: { start: number; end: number } | undefined) =>
  node ? `{${script.slice(node.start, node.end)}}` : ''

export function scriptCopy(script: string): ScriptCopy[] {
  const program = acorn.parse(script, { ecmaVersion: 'latest' })
  const found: ScriptCopy[] = []
  walk(program, (node) => {
    if (node.type !== 'AssignmentExpression' || node.operator !== '=') return
    const left = node.left as AstNode
    if (left.type !== 'MemberExpression' || left.computed) return
    const property = (left.property as { name?: string }).name
    if (property !== 'innerHTML' && property !== 'textContent') return
    const target = left.object as AstNode
    if (target.type !== 'CallExpression') return
    const callee = target.callee as { name?: string }
    const args = target.arguments as AstNode[]
    if (callee.name !== '$' || args[0]?.type !== 'Literal') return
    const id = String((args[0] as { value?: unknown }).value)

    const right = node.right as AstNode

    // `["a", "b"].map(...).join("")`: the copy is the array of string literals at the root.
    let root: AstNode = right
    while (root.type === 'CallExpression') {
      const callee = (root as unknown as { callee: AstNode }).callee
      if (callee.type !== 'MemberExpression') break
      root = (callee as unknown as { object: AstNode }).object
    }
    if (root.type === 'ArrayExpression') {
      const elements = (root as unknown as { elements: AstNode[] }).elements
      if (
        elements.length > 0 &&
        elements.every(
          (e) => e?.type === 'Literal' && typeof (e as { value?: unknown }).value === 'string',
        )
      ) {
        const items = elements.map((e) => (e as unknown as { value: string }).value)
        found.push({ id, property, template: items.join('\n'), text: items.join(' | '), items })
        return
      }
    }

    let template: string | null = null
    if (right.type === 'Literal' && typeof (right as { value?: unknown }).value === 'string') {
      template = (right as unknown as { value: string }).value
    } else if (right.type === 'TemplateLiteral') {
      const quasis = right.quasis as { value: { cooked: string } }[]
      const expressions = right.expressions as { start: number; end: number }[]
      template = quasis
        .map((quasi, index) => quasi.value.cooked + expressionSource(script, expressions[index]))
        .join('')
    }
    if (template === null || template.trim() === '') return
    found.push({ id, property, template, text: stripTags(template) })
  })
  return found
}
