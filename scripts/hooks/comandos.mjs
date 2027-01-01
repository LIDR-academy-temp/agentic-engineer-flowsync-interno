/**
 * Antes de ejecutar. Bloquea lo que borra datos o publica, se escriba como se
 * escriba: con npx, con una ruta completa o detrás de un cd.
 */
import { bloquear, leerEvento } from './comun.mjs'

const { herramienta, entrada } = await leerEvento()
const comando = String(entrada.command ?? '')

// Un parche de Codex también llega en `command`: no es un comando de terminal.
if (!comando || herramienta === 'apply_patch') process.exit(0)

const reglas = [
  [/migration:(fresh|reset|rollback)|db:wipe/, 'Borra datos de la base de desarrollo. Pide a la persona que lo ejecute.'],
  [/\brm\b[^;&|]*db\.sqlite3/, 'Borra la base de desarrollo. Pide a la persona que lo ejecute.'],
  [/\bgit\b[^;&|]*\bpush\b/, 'Publicar lo decide la persona.'],
]

for (const [patron, motivo] of reglas) {
  if (patron.test(comando)) bloquear(motivo)
}
