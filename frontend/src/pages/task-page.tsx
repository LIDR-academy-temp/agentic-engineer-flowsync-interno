import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  CalendarClockIcon,
  InfoIcon,
  Loader2Icon,
} from 'lucide-react'
import * as api from '@/lib/api'
import { ApiError } from '@/lib/api'
import { useAuth } from '@/auth/use-auth'
import { FieldError } from '@/components/field-error'
import { TaskAssigneeSelect } from '@/components/task-assignee-select'
import { TaskComments } from '@/components/task-comments'
import { TaskDeleteAction } from '@/components/task-delete-action'
import { TaskTitleEditor } from '@/components/task-title-editor'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { TASK_STATUS_LABELS, type TaskDetail } from '@/lib/types'

const dateFormatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long' })

/**
 * Pinta un día `AAAA-MM-DD` en castellano sin pasar por `new Date(cadena)`, que
 * interpretaría la cadena como medianoche UTC y, según el huso, mostraría el día
 * anterior. Los tres números se pasan sueltos, que es la forma local.
 */
function formatDay(day: string) {
  const [year, month, date] = day.split('-').map(Number)

  return dateFormatter.format(new Date(year, month - 1, date))
}

const isNotFound = (error: unknown) =>
  error instanceof ApiError && error.status === 404

const isForbidden = (error: unknown) =>
  error instanceof ApiError && error.status === 403

export function TaskPage() {
  const { id } = useParams()
  const { token, user } = useAuth()
  const navigate = useNavigate()
  // La dirección de la tarea trae los filtros de la lista desde la que se abrió,
  // y toda vuelta a ella los conserva.
  const { search } = useLocation()
  const listPath = { pathname: '/tasks', search }

  const [task, setTask] = useState<TaskDetail | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  // Otra persona la ha borrado mientras se miraba: se sabe al intentar actuar.
  const [isGone, setGone] = useState(false)
  // Estable, porque la carga de los comentarios depende de ella.
  const markGone = useCallback(() => setGone(true), [])
  const [dueDateError, setDueDateError] = useState<string | null>(null)
  const [isSaving, setSaving] = useState(false)
  // Lo que hay escrito en el campo, aparte de lo que la tarea tiene guardado.
  // Un campo de fecha nativo devuelve cadena vacía mientras la fecha está a
  // medias, así que si se atara directamente al valor de la tarea, React
  // devolvería el valor viejo en cada pulsación y se pelearía con quien está
  // tecleando la fecha. El borrador deja escribir; solo se guarda lo completo.
  const [dueDateDraft, setDueDateDraft] = useState('')

  const taskId = Number(id)

  useEffect(() => {
    if (!token || !Number.isInteger(taskId)) return

    let cancelled = false

    api
      .getTask(taskId, token)
      .then((loaded) => {
        if (cancelled) return
        setTask(loaded)
        setLoadError(null)
      })
      .catch((error: unknown) => {
        if (cancelled) return
        setLoadError(
          error instanceof ApiError && error.status === 404
            ? 'Esta tarea no existe. Puede que se haya borrado o que el enlace esté mal.'
            : error instanceof ApiError
              ? error.message
              : 'No hemos podido cargar la tarea.',
        )
      })

    return () => {
      cancelled = true
    }
  }, [taskId, token])

  // El campo sigue a la tarea: al cargarla, al guardar y también cuando un
  // guardado falla y la fecha vuelve atrás.
  useEffect(() => {
    setDueDateDraft(task?.dueDate ?? '')
  }, [task?.dueDate])

  // Un 403 es que otra sesión la ha reasignado: se vuelve a pedir para pintar
  // quién la lleva y retirar los controles. `false` es que el error se tiene que
  // pintar donde se ha actuado: no se ha podido recargar, o para entonces ha
  // vuelto a ser suya y no hay controles que retirar ni aviso que lo explique.
  const reloadTask = async () => {
    if (!token || !task) return false

    let fresh
    try {
      fresh = await api.getTask(task.id, token)
    } catch (error: unknown) {
      if (!isNotFound(error)) return false
      setGone(true)
      return true
    }

    setTask(fresh)
    // Que no reaparezca si la tarea vuelve a ser suya.
    setDueDateError(null)
    return fresh.assignee.id !== user?.id
  }

  const saveDueDate = async (dueDate: string | null) => {
    if (!token || !task) return

    const previous = task

    // Se pinta antes de que conteste el servidor: «al instante» no admite
    // esperar a la red. El `isOverdue` optimista se deja como está y lo corrige
    // la respuesta —es el servidor quien decide si está vencida, no la pantalla.
    setTask({ ...task, dueDate })
    setSaving(true)
    setDueDateError(null)

    try {
      setTask(await api.setTaskDueDate(task.id, dueDate, token))
    } catch (error: unknown) {
      if (isNotFound(error)) {
        setGone(true)
        return
      }

      // Solo vuelve atrás la fecha: entretanto ha podido cambiar el título.
      // Antes de recargar, para no pisar después lo que traiga la recarga.
      setTask((current) => current && { ...current, dueDate: previous.dueDate })

      if (isForbidden(error) && (await reloadTask())) return

      setDueDateError(
        error instanceof ApiError
          ? (error.fieldErrors.dueDate ?? error.message)
          : 'No se ha podido guardar la fecha. Inténtalo de nuevo.',
      )
    } finally {
      setSaving(false)
    }
  }

  const saveTitle = async (title: string) => {
    if (!token || !task) return

    let saved
    try {
      saved = await api.updateTaskTitle(task.id, title, token)
    } catch (error: unknown) {
      if (isForbidden(error) && (await reloadTask())) return
      // El resto de fallos los pinta el editor junto al campo.
      if (!isNotFound(error)) throw error
      setGone(true)
      return
    }

    // La respuesta no trae vencimiento: se toma de ella solo lo que cambió.
    setTask(
      (current) =>
        current && {
          ...current,
          title: saved.title,
          updatedAt: saved.updatedAt,
        },
    )
  }

  const deleteTask = async () => {
    if (!token || !task) return

    try {
      await api.deleteTask(task.id, token)
    } catch (error: unknown) {
      if (isForbidden(error) && (await reloadTask())) return
      // El resto de fallos los pinta el panel, que permite reintentar.
      if (!isNotFound(error)) throw error
      setGone(true)
      return
    }

    // `replace` para que «Atrás» no regrese a la tarea borrada.
    navigate(listPath, { replace: true, state: { deletedTitle: task.title } })
  }

  const saveAssignee = async (assigneeId: number) => {
    if (!token || !task) return

    let saved
    try {
      saved = await api.updateTaskAssignee(task.id, assigneeId, token)
    } catch (error: unknown) {
      // El resto de fallos los pinta el selector, que permite reintentar.
      if (!isNotFound(error)) throw error
      setGone(true)
      return
    }

    // De la respuesta, solo lo que cambia. Con `assignee` se recalcula `isMine`.
    setTask(
      (current) =>
        current && {
          ...current,
          assignee: saved.assignee,
          updatedAt: saved.updatedAt,
        },
    )
    setDueDateError(null)
  }

  const handleDueDateChange = (value: string) => {
    setDueDateDraft(value)

    // Un campo de fecha a medio escribir vale exactamente lo mismo que uno
    // vacío. Si el vacío se guardara, teclear una fecha a medias borraría en
    // silencio la que había — justo lo que no debe pasar. Para quitarla está
    // el botón, que es explícito.
    if (!value) return

    return saveDueDate(value)
  }

  // Título, fecha y borrado son solo del responsable: en una tarea ajena no se
  // ofrece lo que la API va a rechazar. Quien protege es la API.
  const isMine = task !== null && task.assignee.id === user?.id

  return (
    <div className="bg-muted/40 min-h-svh">
      <header className="bg-background border-b">
        <div className="mx-auto flex max-w-3xl items-center gap-4 p-4">
          <Button variant="ghost" size="sm" asChild>
            <Link to={listPath}>
              <ArrowLeftIcon />
              Volver a las tareas
            </Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl p-4 sm:p-6">
        {isGone ? (
          // Sin el rojo de los errores: no es un fallo del sistema.
          <Alert>
            <InfoIcon />
            <AlertDescription className="flex flex-col items-start gap-3">
              <span>Esta tarea ya no existe</span>
              <Button variant="outline" size="sm" asChild>
                <Link to={listPath}>Volver a la lista</Link>
              </Button>
            </AlertDescription>
          </Alert>
        ) : loadError ? (
          <Alert variant="destructive">
            <AlertCircleIcon />
            <AlertDescription className="flex flex-col items-start gap-3">
              <span>{loadError}</span>
              <Button variant="outline" size="sm" asChild>
                <Link to={listPath}>Volver a la lista</Link>
              </Button>
            </AlertDescription>
          </Alert>
        ) : task === null ? (
          <div
            className="text-muted-foreground flex justify-center p-10"
            role="status"
            aria-live="polite"
          >
            <Loader2Icon className="size-6 animate-spin" />
            <span className="sr-only">Cargando la tarea…</span>
          </div>
        ) : (
          <Card>
            <CardHeader>
              {/* `key`: al perder o ganar el permiso se empieza de cero. Sin
                  ella seguiría en modo edición, que no mira `canEdit`. */}
              <TaskTitleEditor
                key={isMine ? 'mine' : 'theirs'}
                title={task.title}
                canEdit={isMine}
                onSave={saveTitle}
              />
              <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">
                <span
                  className="bg-muted flex size-6 items-center justify-center rounded-full text-xs font-medium"
                  aria-hidden="true"
                >
                  {task.assignee.initials}
                </span>
                <span>{task.assignee.fullName ?? 'Sin nombre'}</span>
                <span aria-hidden="true">·</span>
                <span>{TASK_STATUS_LABELS[task.status]}</span>
              </div>
              {/* Sin estilo de error: no ha fallado nada. */}
              {!isMine && (
                <p className="text-muted-foreground text-sm">
                  {api.NOT_ASSIGNEE_MESSAGE}
                </p>
              )}
            </CardHeader>

            <CardContent className="grid gap-4">
              {/* Sea suya o no: reasignar lo puede hacer cualquiera. */}
              <TaskAssigneeSelect
                key={`assignee-${task.id}`}
                assignee={task.assignee}
                onSave={saveAssignee}
              />

              {/* La señal de vencida lleva texto además de color: quien no
                  distinga colores tiene que poder saberlo igual. Y lo dice en
                  palabras para que nadie tenga que comparar con el día de hoy. */}
              {task.isOverdue && task.dueDate !== null && (
                <Alert variant="destructive">
                  <CalendarClockIcon />
                  <AlertDescription>
                    <strong>Vencida.</strong> El plazo terminó el{' '}
                    {formatDay(task.dueDate)} y la tarea sigue sin estar hecha.
                  </AlertDescription>
                </Alert>
              )}

              {isMine ? (
                <div className="grid gap-2">
                  <Label htmlFor="dueDate">Fecha de vencimiento</Label>
                  <div className="flex flex-wrap items-center gap-2">
                    <Input
                      id="dueDate"
                      name="dueDate"
                      type="date"
                      className="w-auto"
                      value={dueDateDraft}
                      disabled={isSaving}
                      aria-invalid={Boolean(dueDateError)}
                      aria-describedby={
                        dueDateError ? 'dueDate-error' : 'dueDate-hint'
                      }
                      onChange={(event) =>
                        handleDueDateChange(event.target.value)
                      }
                    />
                    {/* Solo cuando hay algo que quitar, y sin diálogo: quitar
                        una fecha se deshace en un gesto y confirmarlo sería
                        fricción gratuita. */}
                    {task.dueDate !== null && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isSaving}
                        onClick={() => saveDueDate(null)}
                      >
                        Quitar fecha
                      </Button>
                    )}
                  </div>

                  <FieldError
                    id="dueDate-error"
                    message={dueDateError ?? undefined}
                  />

                  {!dueDateError && (
                    <p
                      id="dueDate-hint"
                      className="text-muted-foreground text-sm"
                    >
                      {task.dueDate === null
                        ? // Sin aviso ni reproche: no tener fecha es lo normal.
                          'Esta tarea no tiene fecha de vencimiento.'
                        : `Vence el ${formatDay(task.dueDate)}. Se guarda sola, sin confirmar nada.`}
                    </p>
                  )}
                </div>
              ) : (
                // Texto y no un campo desactivado: aquí no hay nada que rellenar.
                <div className="grid gap-2">
                  <p className="text-sm font-medium">Fecha de vencimiento</p>
                  <p className="text-muted-foreground text-sm">
                    {task.dueDate === null
                      ? 'Esta tarea no tiene fecha de vencimiento.'
                      : `Vence el ${formatDay(task.dueDate)}.`}
                  </p>
                </div>
              )}

              {/* `key`: al cambiar de tarea se empieza de cero, sin arrastrar
                  ni los comentarios ni el texto sin enviar. */}
              <TaskComments key={task.id} taskId={task.id} onGone={markGone} />

              {isMine && (
                <TaskDeleteAction title={task.title} onDelete={deleteTask} />
              )}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
