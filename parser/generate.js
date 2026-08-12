/**
 * Generates `parser/dsl.gram.js` from `parser/dsl.gram`.
 *
 * The DSL has two entry points — a whole document, and a bare expression — so
 * the grammar is emitted twice with different start rules and the two are joined
 * into one module behind a `startRule` option, which is the interface `parse.js`
 * already expects.
 */

import { readFile, writeFile } from 'node:fs/promises'
import { parseDefinition, emitModule } from 'grammatik'

const grammar = parseDefinition(await readFile(new URL('./dsl.gram', import.meta.url), 'utf8'))

const shared = { positions: 'full', runtimeSpecifier: 'grammatik/runtime' }

const document = emitModule({ ...grammar, start: 'Document' }, { ...shared, moduleName: 'deejay-document' })
const expression = emitModule({ ...grammar, start: 'Expression' }, { ...shared, moduleName: 'deejay-expression' })

// The two modules would collide on every shared name, so the expression parser
// is written beside the document one and imported.
await writeFile(new URL('./dsl.expression.js', import.meta.url), expression)

await writeFile(new URL('./dsl.gram.js', import.meta.url), `${document}
import { parse as parseExpression } from './dsl.expression.js'

/**
 * @param {string} script
 * @param {{ startRule?: 'Document' | 'Expression' }} [options]
 */
export function parseWithRule (script, options = {}) {
  return options.startRule === 'Expression' ? parseExpression(script) : parse(script)
}
`)

const engineFree = !/^(?:import|const) .*json-logic-engine/m.test(document)
console.log(
  `generated parser/dsl.gram.js (${(document.length / 1024).toFixed(1)} kB) and ` +
  `dsl.expression.js (${(expression.length / 1024).toFixed(1)} kB)` +
  `${engineFree ? ', no json-logic-engine dependency' : ''}`
)
