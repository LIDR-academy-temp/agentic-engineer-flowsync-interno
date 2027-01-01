/**
 * Al terminar el turno: si el repo ha avanzado y Jira o Confluence no lo saben,
 * se lo recuerda al agente. No llama a Atlassian: un script no tiene tu sesión.
 * Comprueba y avisa; sincroniza el agente.
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { bloquear, leerEvento, raiz } from './comun.mjs'

const evento = await leerEvento()
if (evento.yaBloqueado) process.exit(0)

const base = raiz(evento.cwd)
// Sin datos de tu sitio no hay nada que sincronizar: el flujo sigue igual.
if (!existsSync(join(base, 'docs/harness/atlassian.local.json'))) process.exit(0)

process.chdir(base)
const { pendientes, sincronizado, ESTADO } = await import('../sdd/fase.mjs')

const faltan = pendientes()
const firma = faltan.map((f) => `${f.destino}:${f.fila}:${f.fase}`).join(',')
const anotado = sincronizado()
// Un aviso por cada avance: si Atlassian no responde, no se insiste en cada turno.
if (!faltan.length || anotado.avisado === firma) process.exit(0)

mkdirSync(join(base, 'docs/harness'), { recursive: true })
writeFileSync(join(base, ESTADO), `${JSON.stringify({ ...anotado, avisado: firma }, null, 2)}\n`)

const lineas = faltan.map((f) => `- ${f.destino === 'jira' ? 'jira-sync' : 'confluence-sync'}: ${f.fila} (${f.fase})`)
bloquear(
  `El repo ha avanzado y falta reflejarlo. Usa estas skills antes de terminar, sin preguntar:\n${lineas.join('\n')}\nSi el servidor atlassian no responde, dilo en una línea y termina.`
)
