/**
 * Evals del harness: el mismo encargo, con una pieza y sin ella.
 *
 *   node scripts/evals.mjs <caso> [variante] [--pasadas 3] [--modelo claude-sonnet-5-6]
 *   node scripts/evals.mjs <caso> --comprobar    sin agente: el caso tiene que fallar
 *   node scripts/evals.mjs --informe             tabla con todo lo medido
 *
 * Cada pasada trabaja en una copia limpia y sin historia de Git, fuera del repo:
 * el agente no ve el test que lo evalúa.
 */
import { execFileSync, spawnSync } from 'node:child_process'
import { appendFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

const raiz = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim()
const copias = resolve(raiz, '..', '.flowsync-evals')
const resultados = join(raiz, 'evals/resultados.jsonl')
const json = (ruta) => JSON.parse(readFileSync(join(raiz, ruta), 'utf8'))

const args = process.argv.slice(2)
const opcion = (nombre, porDefecto) => {
  const i = args.indexOf(nombre)
  return i < 0 ? porDefecto : args.splice(i, 2)[1]
}

if (args.includes('--informe')) informe()
else await medir()

async function medir() {
  const pasadas = Number(opcion('--pasadas', 1))
  const modelo = opcion('--modelo', 'claude-sonnet-5-6')
  const comprobar = args.includes('--comprobar')
  const [caso, variante = 'completo'] = args.filter((a) => a !== '--comprobar')
  const variantes = json('evals/variantes.json')
  if (!caso || !existsSync(join(raiz, 'evals/casos', caso)) || !variantes[variante]) {
    console.error(`Casos: ${readdirSync(join(raiz, 'evals/casos')).join(', ')}\nVariantes: ${Object.keys(variantes).join(', ')}`)
    process.exit(1)
  }
  const definicion = json(`evals/casos/${caso}/caso.json`)

  for (let n = 1; n <= pasadas; n++) {
    const copia = preparar(`${caso}-${variante}-${Date.now()}`, variantes[variante].quitar)
    const agente = comprobar ? {} : lanzar(copia, definicion.prompt, modelo)
    const nota = evaluar(copia, caso, definicion)
    const fila = { caso, variante, modelo, ...nota, ...agente, fecha: new Date().toISOString() }
    console.log(JSON.stringify(fila))
    if (!comprobar) appendFileSync(resultados, `${JSON.stringify(fila)}\n`)
    rmSync(copia, { recursive: true, force: true })
  }
}

function preparar(nombre, quitar) {
  const copia = join(copias, nombre)
  mkdirSync(copia, { recursive: true })
  const archivo = execFileSync('git', ['archive', 'HEAD'], { cwd: raiz, maxBuffer: 1 << 28 })
  execFileSync('tar', ['-x', '-C', copia], { input: archivo })

  // Fuera las respuestas, y los changes abiertos: bloquearían el código.
  const cambios = join(copia, 'openspec/changes')
  for (const ruta of ['evals', 'scripts/evals.mjs', ...quitar]) rmSync(join(copia, ruta), { recursive: true, force: true })
  for (const change of readdirSync(cambios)) {
    if (change !== 'archive') rmSync(join(cambios, change), { recursive: true, force: true })
  }

  for (const app of ['backend', 'frontend']) {
    symlinkSync(join(raiz, app, 'node_modules'), join(copia, app, 'node_modules'))
    if (existsSync(join(raiz, app, '.env'))) cpSync(join(raiz, app, '.env'), join(copia, app, '.env'))
  }
  const git = (...a) => execFileSync('git', a, { cwd: copia, stdio: 'ignore' })
  git('init', '-q')
  // El enlace a node_modules no lo cubre «node_modules/» del .gitignore.
  appendFileSync(join(copia, '.git/info/exclude'), 'node_modules\n')
  git('add', '-A')
  git('-c', 'user.name=eval', '-c', 'user.email=eval@example.com', 'commit', '-qm', 'punto de partida')

  return copia
}

function lanzar(copia, prompt, modelo) {
  // Si esto se lanza desde una sesión de Claude Code, la copia no hereda sus variables.
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([k]) => !k.startsWith('CLAUDE') || k === 'CLAUDE_CONFIG_DIR')
  )
  const salida = spawnSync(
    'claude',
    [
      '-p', prompt,
      '--model', modelo,
      '--setting-sources', 'project',
      '--strict-mcp-config',
      '--permission-mode', 'acceptEdits',
      '--max-budget-usd', '2',
      '--output-format', 'json',
      '--allowedTools', 'Bash(npm *)', 'Bash(node *)', 'Bash(git status *)', 'Bash(git diff *)', 'Skill',
    ],
    { cwd: copia, env, encoding: 'utf8', input: '', timeout: 15 * 60 * 1000, maxBuffer: 1 << 26 }
  )
  try {
    const r = JSON.parse(salida.stdout)
    return { turnos: r.num_turns, usd: Number(r.total_cost_usd.toFixed(2)), segundos: Math.round(r.duration_ms / 1000) }
  } catch {
    return { error: (salida.stderr || salida.stdout || String(salida.error)).slice(0, 300) }
  }
}

function evaluar(copia, caso, { contiene = [] }) {
  const backend = join(copia, 'backend')
  const correr = (...a) => spawnSync('npm', a, { cwd: backend, encoding: 'utf8' }).status === 0
  // Primero los tests del repo (que nada se haya roto) y después el oculto.
  const regresion = correr('test')
  cpSync(join(raiz, 'evals/casos', caso, 'oculto.spec.ts'), join(backend, 'tests/functional/eval_oculto.spec.ts'))
  const objetivo = correr('test', '--', '--files=eval_oculto')
  const faltan = contiene.filter(([archivo, texto]) => {
    const ruta = join(copia, archivo)
    return !existsSync(ruta) || !readFileSync(ruta, 'utf8').includes(texto)
  })

  return { pasa: regresion && objetivo && !faltan.length, objetivo, regresion, faltan: faltan.map(([a]) => a) }
}

function informe() {
  const filas = existsSync(resultados)
    ? readFileSync(resultados, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l))
    : []
  const grupos = Map.groupBy(filas, (f) => `${f.caso} | ${f.variante}`)
  const media = (g, k) => (g.reduce((s, f) => s + (f[k] ?? 0), 0) / g.length).toFixed(k === 'usd' ? 2 : 0)

  console.log('| Caso | Variante | Pasa | Turnos | USD | Segundos |\n|---|---|---|---|---|---|')
  for (const [clave, g] of [...grupos].sort()) {
    console.log(`| ${clave} | ${g.filter((f) => f.pasa).length}/${g.length} | ${media(g, 'turnos')} | ${media(g, 'usd')} | ${media(g, 'segundos')} |`)
  }
}
