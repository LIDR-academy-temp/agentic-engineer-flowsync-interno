import { useEffect, useState } from 'react'
import { AlertCircleIcon } from 'lucide-react'
import * as api from '@/lib/api'
import { ApiError } from '@/lib/api'
import { useAuth } from '@/auth/use-auth'
import { FieldError } from '@/components/field-error'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import type { TaskAssignee } from '@/lib/types'

type TaskAssigneeSelectProps = {
  /** Quien la lleva ahora, según la tarea que se está mirando. */
  assignee: TaskAssignee
  /** Guarda el responsable. Si falla, lanza y la elección se conserva. */
  onSave: (assigneeId: number) => Promise<void>
}

/**
 * Cambiar quién lleva la tarea abierta, propia o ajena. Elegir no cambia nada:
 * hace falta «Guardar», porque con teclado un selector que guarda solo puede
 * reasignar sin querer. Por eso tampoco es un formulario: Intro sobre el
 * selector no envía.
 */
export function TaskAssigneeSelect({
  assignee,
  onSave,
}: TaskAssigneeSelectProps) {
  const { token } = useAuth()

  // `null` es que todavía no han llegado.
  const [users, setUsers] = useState<TaskAssignee[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  // Cada reintento vuelve a lanzar la carga.
  const [attempt, setAttempt] = useState(0)
  // Solo lo elegido y aún sin guardar. `null` es que no se ha elegido nada y se
  // muestra el actual, así el selector sigue a la tarea.
  const [choice, setChoice] = useState<number | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [isSaving, setSaving] = useState(false)

  useEffect(() => {
    if (!token) return

    let cancelled = false

    api
      .listUsers(token)
      .then((loaded) => {
        if (!cancelled) setUsers(loaded)
      })
      .catch((error: unknown) => {
        if (cancelled) return
        setLoadError(
          error instanceof ApiError
            ? error.message
            : 'Inténtalo de nuevo en un momento.',
        )
      })

    return () => {
      cancelled = true
    }
  }, [token, attempt])

  const retry = () => {
    setLoadError(null)
    setAttempt((current) => current + 1)
  }

  const choose = (id: number) => {
    // Volver a elegir a quien se muestra es no haber elegido. Con un guardado en
    // curso no: el mostrado está a punto de dejar de serlo.
    setChoice(!isSaving && id === assignee.id ? null : id)
    setSaveError(null)
  }

  const save = async () => {
    // Sin otra persona elegida no se envía nada: mandar la mostrada, que puede
    // venir de una pantalla antigua, desharía la reasignación de otra sesión.
    if (isSaving || choice === null || choice === assignee.id) return

    setSaving(true)
    setSaveError(null)

    try {
      await onSave(choice)
      // Si entretanto se ha elegido a otra persona, esa elección se queda.
      setChoice((current) => (current === choice ? null : current))
    } catch (error: unknown) {
      setSaveError(
        error instanceof ApiError
          ? (error.fieldErrors.assigneeId ?? error.message)
          : 'No se ha podido guardar el responsable. Inténtalo de nuevo.',
      )
    } finally {
      setSaving(false)
    }
  }

  if (loadError) {
    return (
      <Alert variant="destructive">
        <AlertCircleIcon />
        <AlertDescription className="flex flex-col items-start gap-3">
          <span>No hemos podido cargar las personas. {loadError}</span>
          <Button type="button" variant="outline" size="sm" onClick={retry}>
            Reintentar
          </Button>
        </AlertDescription>
      </Alert>
    )
  }

  if (users === null) {
    return (
      <div className="grid gap-2">
        <p className="text-sm font-medium">Responsable</p>
        <p className="text-muted-foreground text-sm" role="status">
          Cargando…
        </p>
      </div>
    )
  }

  // Una cuenta registrada después de cargar la lista también tiene que poder
  // mostrarse como responsable actual.
  const options = users.some((user) => user.id === assignee.id)
    ? users
    : [...users, assignee]

  return (
    <div className="grid gap-2">
      <Label htmlFor="assignee">Responsable</Label>
      <div className="flex flex-wrap items-center gap-2">
        <select
          id="assignee"
          name="assigneeId"
          className="border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 dark:bg-input/30 h-9 max-w-full min-w-0 rounded-md border bg-transparent px-3 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] md:text-sm"
          value={choice ?? assignee.id}
          aria-invalid={Boolean(saveError)}
          aria-describedby={saveError ? 'assignee-error' : undefined}
          onChange={(event) => choose(Number(event.target.value))}
        >
          {options.map((user) => (
            <option key={user.id} value={user.id}>
              {user.fullName ?? 'Sin nombre'} ({user.initials})
            </option>
          ))}
        </select>
        {/* `aria-disabled` y no `disabled`, que le quitaría el foco a quien lo
            ha pulsado con el teclado. */}
        <Button
          type="button"
          size="sm"
          className="aria-disabled:opacity-50"
          aria-disabled={isSaving}
          onClick={save}
        >
          {isSaving ? 'Guardando…' : 'Guardar'}
        </Button>
      </div>
      <FieldError id="assignee-error" message={saveError ?? undefined} />
    </div>
  )
}
