import { parseWithRule } from './parser/dsl.gram.js'

class ParseError extends Error {
  constructor (start, end, expected, found, script, message) {
    super((message || '').startsWith('Expected') ? 'There was an error parsing your document' : message)
    this.start = start
    this.end = end
    this.found = found

    this.start.text = script.split('\n').slice(start.line - 1, end.line).join('\n').trim()

    this.expectedSymbols = Array.from((expected || []).reduce((acc, i) => {
      ;[].concat(i.parts || i.text).forEach(i => i && acc.add(i))
      return acc
    }, new Set()))
  }
}

/**
 * Grammatik reports a failure as a token plus the token types that would have
 * been accepted; the shape this module has always thrown is Peggy's, so the two
 * are translated here rather than at every call site.
 */
function locate (error, script) {
  const token = error.token
  if (token) {
    return {
      start: { offset: token.start, line: token.line, column: token.col },
      end: { offset: token.end, line: token.line, column: token.col + token.image.length },
      found: token.image
    }
  }
  // End of input, or a lexer failure, which carries its position directly.
  const offset = typeof error.offset === 'number' ? error.offset : script.length
  const before = script.slice(0, offset)
  const line = before.split('\n').length
  const column = offset - before.lastIndexOf('\n')
  const position = { offset, line, column }
  return { start: position, end: { ...position }, found: script[offset] ?? null }
}

/**
 * Parses the instructions and attempts to provide decent feedback if it fails.
 * @param {string} script
 * @param {{ startRule: string }} options
 */
export function parse (script, { startRule }) {
  try {
    return parseWithRule(script, { startRule })
  } catch (err) {
    if (!err || (err.name !== 'ParseError' && err.name !== 'LexError')) throw err
    const { start, end, found } = locate(err, script)
    // `expected` is a list of token names; the old shape wrapped each in an
    // object with `parts` or `text`, and `expectedSymbols` reads either.
    const expected = (err.expected || []).map((name) => ({ text: name }))
    throw new ParseError(start, end, expected, found, script, err.message)
  }
}
