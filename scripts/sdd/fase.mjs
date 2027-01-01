/**
 * En qué fase está cada fila del backlog, calculado desde el repo.
 *
 *   node scripts/sdd/fase.mjs                      lista fase, clave y lo que falta sincronizar
 *   node scripts/sdd/fase.mjs --hecho jira <fila>...  anota que esas filas ya están sincronizadas
 *   node scripts/sdd/fase.mjs --hecho confluence <fila>...
 *
 * Que lo calcule un script y no el modelo hace que dos personas obtengan lo mismo.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { existe, filasDelBacklog, leer, raiz } from './comun.mjs'

export const ESTADO = 'docs/harness/sync-estado.local.json'

export function fase(fila) {
  const estado = fila.Estado ?? ''
  if (estado.startsWith('hecho')) return 'hecho'
  const change = estado.match(/en curso · `([^`]+)`/)?.[1]
  if (!change) return 'pendiente'

  const en = (archivo) => `openspec/changes/${change}/${archivo}`
  if (/Resultado:\*\* VERIFICADO/.test(leer(en('verification.md')))) return 'verificado'
  if (/Veredicto:\*\* SIN HALLAZGOS ABIERTOS/.test(leer(en('adversarial-review.md')))) return 'revisado'
  if (/- \[x\]/i.test(leer(en('tasks.md')))) return 'implementacion'
  if (existe(en('approval.md'))) return 'aprobado'
  if (existe(en('proposal.md'))) return 'contrato'

  return 'requisito'
}

export const sincronizado = () => JSON.parse(leer(ESTADO) || '{"jira":{},"confluence":{}}')

export function pendientes() {
  const ya = sincronizado()

  return filasDelBacklog().flatMap((fila) => {
    const actual = fase(fila)
    const faltan = []
    if (ya.jira[fila.nombre] !== actual) faltan.push({ destino: 'jira', fila: fila.nombre, fase: actual })
    if (fila.Estado?.startsWith('hecho · `') && !ya.confluence[fila.nombre]) {
      faltan.push({ destino: 'confluence', fila: fila.nombre, fase: actual })
    }

    return faltan
  })
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [opcion, destino, ...nombres] = process.argv.slice(2)
  if (opcion === '--hecho') {
    const filas = nombres.map((nombre) => filasDelBacklog().find((f) => f.nombre === nombre))
    if (!filas.length || filas.includes(undefined) || !['jira', 'confluence'].includes(destino)) {
      console.error('Uso: fase.mjs --hecho jira|confluence <fila del backlog>...')
      process.exit(1)
    }
    const ya = sincronizado()
    for (const fila of filas) ya[destino][fila.nombre] = fase(fila)
    mkdirSync(join(raiz, 'docs/harness'), { recursive: true })
    writeFileSync(join(raiz, ESTADO), `${JSON.stringify(ya, null, 2)}\n`)
  } else {
    const faltan = pendientes()
    for (const fila of filasDelBacklog()) {
      console.log(`${fila.nombre}\t${fase(fila)}\t${fila.JIRA || '-'}\t${fila['Lo lleva'] || '-'}`)
    }
    console.log(faltan.length ? `\nSin sincronizar: ${faltan.map((f) => `${f.destino}:${f.fila}`).join(', ')}` : '\nTodo sincronizado.')
  }
}
