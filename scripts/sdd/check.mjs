/**
 * Comprobaciones del flujo: se ejecutan antes de implementar, de archivar y de pedir revisión.
 * Sale con 1 si algo impide seguir. Los avisos no cambian la salida.
 */
import { execFileSync } from 'node:child_process'
import { changesActivos, existe, filasDelBacklog, git, leer, raiz } from './comun.mjs'

let errores = 0
const ok = (m) => console.log(`  ok     ${m}`)
const aviso = (m) => console.log(`  AVISO  ${m}`)
const fallo = (m) => {
  errores++
  console.log(`  ERROR  ${m}`)
}
const correr = (...args) => {
  try {
    return { bien: true, salida: execFileSync('openspec', args, { cwd: raiz, encoding: 'utf8', stdio: 'pipe' }) }
  } catch (error) {
    return { bien: false, salida: `${error.stdout ?? ''}${error.stderr ?? ''}` }
  }
}

console.log('OpenSpec')
const esperada = leer('.openspec-version').trim()
const version = correr('--version').salida.trim()
if (version === esperada) ok(`versión ${version}`)
else fallo(`versión «${version || 'no instalada'}», se esperaba ${esperada}`)

const schema = leer('openspec/config.yaml').match(/^schema:\s*(\S+)/m)?.[1]
if (correr('schema', 'validate', schema).bien) ok(`schema ${schema}`)
else fallo(`el schema ${schema} no es válido`)
const specs = correr('validate', '--specs', '--strict', '--no-interactive')
if (specs.bien) ok('specs')
else fallo(`specs:\n${specs.salida}`)

// La rama base se fija con: git config flowsync.base <rama>
let base = 'origin/main'
try {
  base = git('config', 'flowsync.base')
} catch {}

for (const change of changesActivos()) {
  console.log(`Change ${change}`)
  const en = (archivo) => `openspec/changes/${change}/${archivo}`

  if (/^\d{6}-[a-z0-9]+(-[a-z0-9]+)*$/.test(change)) ok('nombre AAMMDD-nombre')
  else fallo('el change debe llamarse AAMMDD-nombre')

  const fila = filasDelBacklog().find((f) => f.Estado.includes(change))
  if (!fila) fallo('su fila del backlog no dice que está en curso')
  else if (!fila['Lo lleva']) fallo('la fila no dice quién lo lleva')
  else {
    ok(`lo lleva ${fila['Lo lleva']}`)
    if (!fila.JIRA) aviso('sin clave de Jira: ejecuta jira-sync')
  }

  if (!existe(en('proposal.md'))) {
    aviso('solo tiene el requisito: todavía no hay contrato que validar')
    continue
  }

  const forma = correr('validate', change, '--strict', '--no-interactive')
  if (forma.bien) ok('validate --strict')
  else fallo(`validate:\n${forma.salida}`)
  if (existe(en('tasks.md')) && !existe(en('definition-of-done.md'))) fallo('falta definition-of-done.md')

  for (const [archivo, maximo] of [['review.md', 5], ['adversarial-review.md', 3]]) {
    const ronda = Number(leer(en(archivo)).match(/Ronda:\*\* (\d+)/)?.[1] ?? 0)
    if (ronda > maximo) fallo(`${archivo} va por la ronda ${ronda}: el máximo es ${maximo}`)
  }

  const aprobacion = leer(en('approval.md'))
  if (!aprobacion) aviso('sin aprobar: no se implementa hasta que exista approval.md')
  else if (!/Veredicto:\*\* LISTO PARA APROBAR/.test(leer(en('review.md')))) {
    fallo('hay approval.md pero review.md no está en LISTO PARA APROBAR')
  } else {
    const sha = aprobacion.match(/^- SHA:\s*([0-9a-f]{7,40})/m)?.[1]
    const contrato = ['proposal.md', 'design.md', 'definition-of-done.md', 'specs'].map(en)
    let cambiado = !sha
    if (sha) {
      try {
        git('diff', '--quiet', sha, '--', ...contrato)
      } catch {
        cambiado = true
      }
    }
    if (cambiado) fallo('el contrato cambió después de aprobarse: necesita nueva aprobación')
    else ok(`contrato igual que al aprobarlo (${sha})`)
  }

  // Otro change pudo archivarse sobre la misma spec: archivar ahora pisaría lo suyo.
  try {
    const desde = git('merge-base', 'HEAD', base)
    for (const linea of git('ls-files', en('specs')).split('\n').filter(Boolean)) {
      const capability = linea.split('/specs/')[1].replace(/\/spec\.md$/, '')
      if (git('diff', '--name-only', desde, base, '--', `openspec/specs/${capability}`)) {
        aviso(`la spec «${capability}» cambió en ${base} desde que salió esta rama: trae ${base}, refresca el delta y vuelve a aprobar`)
      }
    }
  } catch {
    aviso(`no se puede comparar con ${base}`)
  }
}

console.log(errores ? 'Hay errores que corregir.' : 'Todo en orden.')
process.exit(errores ? 1 : 0)
