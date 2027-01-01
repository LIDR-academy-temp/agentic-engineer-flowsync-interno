/**
 * Al terminar el turno: si ha cambiado código, lo comprueba y devuelve los
 * fallos al agente para que los corrija.
 */
import { execFileSync, spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { bloquear, leerEvento, raiz } from './comun.mjs'

const evento = await leerEvento()
// Solo una vuelta: si tras avisar sigue fallando, que lo cuente en vez de girar.
if (evento.yaBloqueado) process.exit(0)

const base = raiz(evento.cwd)
const cambios = execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], {
  cwd: base,
  encoding: 'utf8',
})

const grupos = [
  { carpeta: 'backend', patron: /backend\/\S+\.ts$/m, comandos: ['lint', 'typecheck', 'test'] },
  { carpeta: 'frontend', patron: /frontend\/src\/\S+\.tsx?$/m, comandos: ['lint', 'build'] },
]

const fallos = []
for (const { carpeta, patron, comandos } of grupos) {
  if (!patron.test(cambios)) continue
  for (const comando of comandos) {
    const salida = spawnSync('npm', ['run', '--silent', comando], {
      cwd: join(base, carpeta),
      encoding: 'utf8',
    })
    if (salida.status !== 0) {
      const texto = `${salida.stdout}\n${salida.stderr}`.trim().split('\n').slice(-25).join('\n')
      fallos.push(`### ${carpeta}: npm run ${comando}\n${texto}`)
    }
  }
}

if (fallos.length) {
  bloquear(`Las comprobaciones de lo que has cambiado fallan. Corrígelo antes de terminar.\n\n${fallos.join('\n\n')}`)
}
