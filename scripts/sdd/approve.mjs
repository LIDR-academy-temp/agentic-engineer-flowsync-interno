/**
 * La aprobación del contrato, en un paso. La ejecuta la persona, o el agente cuando ella dice que sí.
 *
 *   node scripts/sdd/approve.mjs <change>
 */
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { existe, git, leer, raiz } from './comun.mjs'

const change = process.argv[2]
const carpeta = `openspec/changes/${change}`
const parar = (motivo) => {
  console.error(`approve: ${motivo}`)
  process.exit(1)
}

if (!change || !existe(carpeta)) parar('indica un change que exista')
if (!/Veredicto:\*\* LISTO PARA APROBAR/.test(leer(`${carpeta}/review.md`))) {
  parar('review.md no está en LISTO PARA APROBAR: no se aprueba sin spec-review')
}
if (existe(`${carpeta}/approval.md`)) parar('ya hay approval.md; bórralo si el contrato cambió')
const persona = git('config', 'user.name')
if (!persona) parar('git config user.name está vacío')

// Con el contrato van lo que cambió al arrancarlo: la fila del backlog y el requisito que se movió.
git('add', '--', carpeta, 'docs/backlog.md')
const propios = git('diff', '--cached', '--name-only', '--no-renames', '--', carpeta, 'docs/backlog.md', 'docs/requisitos')
if (propios) git('commit', '-m', `docs(${change.slice(7)}): contrato`, '--', ...propios.split('\n'))
const sha = git('log', '-1', '--format=%h', '--', carpeta)

writeFileSync(
  join(raiz, carpeta, 'approval.md'),
  `# Aprobación del contrato\n\n- Aprobado por: ${persona}\n- SHA: ${sha}\n- Review: review.md, LISTO PARA APROBAR\n- Fecha: ${new Date().toISOString().slice(0, 10)}\n`
)
git('add', '--', `${carpeta}/approval.md`)
git('commit', '-m', `docs(${change.slice(7)}): aprobación del contrato`, '--', `${carpeta}/approval.md`)
console.log(`Contrato ${sha} aprobado por ${persona}.`)
