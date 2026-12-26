# deejay-rxjs-dsl

A small language for writing [RxJS](https://rxjs.dev) pipelines, run by [json-logic-engine](https://github.com/json-logic/json-logic-engine). `@` is the current value.

```bash
npm install deejay-rxjs-dsl
```

```js
import { from } from 'rxjs'
import { dsl } from 'deejay-rxjs-dsl'

from([1, 2, 3, 4, 5, 6, 7, 8]).pipe(...dsl(`
  filter @ > 3
  map @ * 2
  take 3
`)).subscribe(console.log) // 8, 10, 12
```

## Limits

Running scripts you didn't write? Give `dsl` an engine with limits.

```js
import { LogicEngine } from 'json-logic-engine'
import { dsl, setupEngine } from 'deejay-rxjs-dsl'

const engine = setupEngine(new LogicEngine(undefined, { maxArrayLength: 10000, maxIterations: 100000 }))
const pipeline = dsl('map @ * 2', { engine })
```

| Limit | What it limits |
|---|---|
| `maxArrayLength` | The size of any list that is looped over or merged |
| `maxStringLength` | The size of any string built by concatenation |
| `maxIterations` | Total loop steps in one evaluation, nested loops included |
| `maxRuleDepth` | How deeply an expression can nest |

The default engine sets no limits.
