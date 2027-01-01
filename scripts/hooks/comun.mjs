/**
 * Lo común a los hooks. Cada herramienta manda el mismo tipo de dato con
 * nombres distintos: aquí se normaliza para que los scripts sean uno solo.
 */
import { execFileSync } from 'node:child_process'
import { isAbsolute, relative, resolve } from 'node:path'

export async function leerEvento() {
  let texto = ''
  for await (const trozo of process.stdin) texto += trozo
  const evento = JSON.parse(texto || '{}')

  let entrada = evento.tool_input ?? evento.toolArgs ?? {}
  if (typeof entrada === 'string') {
    try {
      entrada = JSON.parse(entrada)
    } catch {
      entrada = { command: entrada }
    }
  }

  return {
    herramienta: String(evento.tool_name ?? evento.toolName ?? ''),
    entrada,
    cwd: evento.cwd ?? process.cwd(),
    yaBloqueado: Boolean(evento.stop_hook_active ?? evento.stopHookActive),
  }
}

export function raiz(cwd) {
  return execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd, encoding: 'utf8' }).trim()
}

/** Archivos que la herramienta va a escribir, relativos a la raíz del repo. */
export function archivos({ entrada, cwd }, base) {
  const rutas = [entrada.file_path, entrada.path, entrada.notebook_path].filter(Boolean)
  // Codex manda un parche: las rutas van dentro.
  for (const [, ruta] of String(entrada.command ?? '').matchAll(
    /\*\*\* (?:Add|Update|Delete) File: (.+)/g
  )) {
    rutas.push(ruta.trim())
  }

  return rutas.map((ruta) => relative(base, isAbsolute(ruta) ? ruta : resolve(cwd, ruta)))
}

/** Salida 2: las cuatro herramientas lo entienden como «no sigas» y leen el motivo. */
export function bloquear(motivo) {
  process.stderr.write(`${motivo}\n`)
  process.exit(2)
}
