/**
 * El orden del trabajo que queda, calculado desde la columna «Depende de».
 *
 *   node scripts/sdd/mapa.mjs          oleadas y avisos, para leer
 *   node scripts/sdd/mapa.mjs --json   lo mismo, para dibujar
 *
 * Una oleada es lo que se puede hacer a la vez cuando termina la anterior.
 */
import { filasDelBacklog } from './comun.mjs'
import { fase } from './fase.mjs'

const nombres = (celda = '') => [...celda.matchAll(/`([a-z0-9-]+)`/g)].map((m) => m[1])

const filas = filasDelBacklog().map((fila) => ({
  nombre: fila.nombre,
  fase: fase(fila),
  quien: fila['Lo lleva'] || null,
  jira: fila.JIRA || null,
  capabilities: nombres(fila.Capabilities),
  dependeDe: nombres(fila['Depende de']),
  // Texto sin nombre de fila: algo que hay que decidir antes, no otro trabajo.
  condicion: nombres(fila['Depende de']).length || fila['Depende de'] === '—' ? null : fila['Depende de'],
}))

const hechas = new Set(filas.filter((f) => f.fase === 'hecho').map((f) => f.nombre))
const conocidas = new Set(filas.map((f) => f.nombre))
const avisos = []
for (const f of filas) {
  for (const d of f.dependeDe) if (!conocidas.has(d)) avisos.push(`${f.nombre} depende de «${d}», que no está en el backlog`)
}

const oleadas = []
const puestas = new Set(hechas)
let quedan = filas.filter((f) => f.fase !== 'hecho' && !f.condicion)
while (quedan.length) {
  const oleada = quedan.filter((f) => f.dependeDe.every((d) => puestas.has(d) || !conocidas.has(d)))
  if (!oleada.length) {
    avisos.push(`dependencias en círculo: ${quedan.map((f) => f.nombre).join(', ')}`)
    break
  }
  oleadas.push(oleada.map((f) => f.nombre))
  oleada.forEach((f) => puestas.add(f.nombre))
  quedan = quedan.filter((f) => !puestas.has(f.nombre))
}

// Misma oleada y misma spec: sin dependencia declarada, pero se pueden pisar.
oleadas.forEach((oleada, i) => {
  const porSpec = new Map()
  for (const nombre of oleada) {
    for (const c of filas.find((f) => f.nombre === nombre).capabilities) {
      porSpec.set(c, [...(porSpec.get(c) ?? []), nombre])
    }
  }
  for (const [spec, juntas] of porSpec) {
    if (juntas.length > 1) avisos.push(`oleada ${i + 1}: ${juntas.join(', ')} tocan la spec «${spec}»`)
  }
})

const bloqueadas = filas.filter((f) => f.condicion && f.fase !== 'hecho').map((f) => ({ nombre: f.nombre, condicion: f.condicion }))

if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ filas, oleadas, bloqueadas, avisos }, null, 2))
} else {
  console.log(`Hecho: ${[...hechas].join(', ') || 'nada'}`)
  oleadas.forEach((o, i) => console.log(`Oleada ${i + 1}: ${o.join(', ')}`))
  for (const b of bloqueadas) console.log(`Bloqueada: ${b.nombre} (${b.condicion})`)
  for (const a of avisos) console.log(`AVISO: ${a}`)
}
