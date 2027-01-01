/**
 * Antes de editar. Dos garantías:
 *  - con un change sin contrato aprobado, no se toca el código;
 *  - con el contrato aprobado, no se cambia.
 * Aprobado = review.md en LISTO PARA APROBAR y approval.md, los dos en un commit
 * y sin cambios. Para reabrir un contrato, la persona borra approval.md.
 * No ve lo que se escriba con la terminal (sed, scripts): para eso está git.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { archivos, bloquear, leerEvento, raiz } from './comun.mjs'

const evento = await leerEvento()
const base = raiz(evento.cwd)
const rutas = archivos(evento, base)
if (rutas.length === 0) process.exit(0)

const carpeta = join(base, 'openspec', 'changes')
const changes = existsSync(carpeta)
  ? readdirSync(carpeta, { withFileTypes: true })
      .filter((d) => d.isDirectory() && d.name !== 'archive')
      .map((d) => d.name)
  : []

const git = (...args) => execFileSync('git', args, { cwd: base, encoding: 'utf8' }).trim()
const enCommit = (ruta) =>
  existsSync(join(base, ruta)) &&
  git('log', '-1', '--format=%h', '--', ruta) !== '' &&
  git('status', '--porcelain', '--', ruta) === ''

function aprobado(change) {
  const review = `openspec/changes/${change}/review.md`
  if (!enCommit(review) || !enCommit(`openspec/changes/${change}/approval.md`)) return false

  return /Veredicto:\*\* LISTO PARA APROBAR/.test(readFileSync(join(base, review), 'utf8'))
}

// En la rama de un change solo cuenta el suyo: el de otra persona no te bloquea.
const propio = git('branch', '--show-current').replace(/^feature\//, '')
const vigilados = changes.includes(propio) ? [propio] : changes

const esCodigo = (ruta) => /^(backend|frontend\/src)\//.test(ruta) && !ruta.endsWith('.md')
const esContrato = (ruta) =>
  ruta.match(/^openspec\/changes\/([^/]+)\/(requirement\.md|proposal\.md|design\.md|definition-of-done\.md|specs\/)/)?.[1]

for (const ruta of rutas) {
  const change = esContrato(ruta)
  if (change && change !== 'archive' && aprobado(change)) {
    bloquear(
      `El contrato de ${change} está aprobado y no se cambia por el camino. Para y explica a la persona qué habría que cambiar: si lo decide, borra approval.md, se revisa y se aprueba de nuevo.`
    )
  }

  if (esCodigo(ruta)) {
    const pendiente = vigilados.find((nombre) => !aprobado(nombre))
    if (pendiente) {
      bloquear(
        `El change ${pendiente} no tiene el contrato aprobado (review.md en LISTO PARA APROBAR y approval.md, en un commit). No se toca código hasta entonces.`
      )
    }
  }
}
