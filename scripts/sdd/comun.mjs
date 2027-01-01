/**
 * Lo que leen los scripts del flujo: el backlog, los changes y git.
 * El repo es la única fuente; nada de aquí consulta a Jira ni a Confluence.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export const raiz = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim()

export function git(...args) {
  return execFileSync('git', args, { cwd: raiz, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
}

export const leer = (ruta) => (existsSync(join(raiz, ruta)) ? readFileSync(join(raiz, ruta), 'utf8') : '')
export const existe = (ruta) => existsSync(join(raiz, ruta))

export function changesActivos() {
  const carpeta = join(raiz, 'openspec/changes')
  if (!existsSync(carpeta)) return []

  return readdirSync(carpeta, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== 'archive')
    .map((d) => d.name)
}

/** Las filas de la tabla «Pendiente» del backlog, por nombre de columna. */
export function filasDelBacklog() {
  const lineas = leer('docs/backlog.md').split('\n')
  const inicio = lineas.findIndex((l) => l.startsWith('| Change candidato |') && l.includes('Estado'))
  if (inicio < 0) return []

  const celdas = (l) => l.split('|').slice(1, -1).map((c) => c.trim())
  const columnas = celdas(lineas[inicio])
  const filas = []
  for (const linea of lineas.slice(inicio + 2)) {
    if (!linea.startsWith('|')) break
    const valores = celdas(linea)
    const fila = Object.fromEntries(columnas.map((c, i) => [c, valores[i] ?? '']))
    fila.nombre = fila['Change candidato'].replaceAll('`', '')
    filas.push(fila)
  }

  return filas
}
