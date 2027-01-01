import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import { AlertCircleIcon, Loader2Icon } from 'lucide-react'
import * as api from '@/lib/api'
import { ApiError } from '@/lib/api'
import { useAuth } from '@/auth/use-auth'
import { FieldError } from '@/components/field-error'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import type { TaskComment } from '@/lib/types'

// Sin `timeZone`: la fecha y la hora salen en la zona de quien mira.
const dateTimeFormatter = new Intl.DateTimeFormat('es-ES', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

type TaskCommentsProps = {
  taskId: number
  /** La tarea ya no existe: otra persona la ha borrado mientras se miraba. */
  onGone: () => void
}

/**
 * Los comentarios de la tarea abierta. Cargan aparte de la tarea, así que un
 * fallo aquí no la oculta. No se actualizan solos: lo de otras personas se ve al
 * abrir o recargar.
 */
export function TaskComments({ taskId, onGone }: TaskCommentsProps) {
  const { token } = useAuth()

  // `null` es que todavía no han llegado.
  const [comments, setComments] = useState<TaskComment[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  // Cada reintento vuelve a lanzar la carga.
  const [attempt, setAttempt] = useState(0)
  // Lo escrito y sin enviar. No se guarda en ningún otro sitio: salir lo descarta.
  const [draft, setDraft] = useState('')
  const [sendError, setSendError] = useState<string | null>(null)
  const [isSending, setSending] = useState(false)
  const fieldRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (!token) return

    let cancelled = false

    api
      .listTaskComments(taskId, token)
      .then((loaded) => {
        if (!cancelled) setComments(loaded)
      })
      .catch((error: unknown) => {
        if (cancelled) return

        if (error instanceof ApiError && error.status === 404) {
          onGone()
          return
        }

        setLoadError(
          error instanceof ApiError
            ? error.message
            : 'Inténtalo de nuevo en un momento.',
        )
      })

    return () => {
      cancelled = true
    }
  }, [taskId, token, attempt, onGone])

  const retry = () => {
    setLoadError(null)
    setAttempt((current) => current + 1)
  }

  const send = async () => {
    // El botón desactivado no frena el atajo de teclado.
    if (!token || isSending) return

    setSending(true)
    setSendError(null)

    try {
      // Sin validar ni recortar aquí: el motivo de un rechazo lo da el servidor.
      // Y nada se añade a la lista hasta que responde.
      const created = await api.createTaskComment(taskId, draft, token)
      setComments((current) => [...(current ?? []), created])
      setDraft('')
    } catch (error: unknown) {
      if (error instanceof ApiError && error.status === 404) {
        onGone()
        return
      }

      setSendError(
        error instanceof ApiError
          ? (error.fieldErrors.body ?? error.message)
          : 'No se ha podido enviar el comentario. Inténtalo de nuevo.',
      )
    } finally {
      setSending(false)
    }

    // El botón desactivado ha podido perder el foco.
    fieldRef.current?.focus()
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    return send()
  }

  // Intro a secas salta de línea; solo con ⌘ o Ctrl se envía.
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault()
      return send()
    }
  }

  return (
    <section
      className="grid gap-3 border-t pt-4"
      aria-labelledby="comments-heading"
    >
      <h3 id="comments-heading" className="font-medium">
        Comentarios
      </h3>

      {loadError ? (
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertDescription className="flex flex-col items-start gap-3">
            <span>No hemos podido cargar los comentarios. {loadError}</span>
            <Button type="button" variant="outline" size="sm" onClick={retry}>
              Reintentar
            </Button>
          </AlertDescription>
        </Alert>
      ) : comments === null ? (
        <div
          className="text-muted-foreground flex justify-center p-4"
          role="status"
          aria-live="polite"
        >
          <Loader2Icon className="size-5 animate-spin" />
          <span className="sr-only">Cargando comentarios…</span>
        </div>
      ) : comments.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          Todavía no hay comentarios
        </p>
      ) : (
        <ul className="grid gap-4">
          {comments.map((comment) => (
            <li key={comment.id} className="flex gap-3">
              <span
                className="bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-medium"
                aria-hidden="true"
              >
                {comment.author.initials}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm break-words">
                  <span className="font-medium">
                    {comment.author.fullName ?? 'Sin nombre'}
                  </span>{' '}
                  <time
                    className="text-muted-foreground"
                    dateTime={comment.createdAt}
                  >
                    {dateTimeFormatter.format(new Date(comment.createdAt))}
                  </time>
                </p>
                {/* Como texto y nada más: ni HTML ni enlaces. Los saltos de
                    línea se respetan. */}
                <p className="text-sm break-words whitespace-pre-wrap">
                  {comment.body}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Solo con los comentarios cargados: no se escribe sobre una lista que no
          se ve. */}
      {comments !== null && (
        <form className="grid gap-2" onSubmit={handleSubmit} noValidate>
          <Label htmlFor="comment">Nuevo comentario</Label>
          {/* Sin `maxLength`: el navegador recortaría en silencio lo pegado. */}
          <textarea
            ref={fieldRef}
            id="comment"
            name="body"
            className="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 dark:bg-input/30 min-h-24 w-full min-w-0 rounded-md border bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] md:text-sm"
            value={draft}
            readOnly={isSending}
            aria-invalid={Boolean(sendError)}
            aria-describedby={sendError ? 'comment-error' : undefined}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
          />
          <FieldError id="comment-error" message={sendError ?? undefined} />
          <Button
            type="submit"
            size="sm"
            className="justify-self-start"
            disabled={isSending}
          >
            {isSending ? 'Enviando…' : 'Comentar'}
          </Button>
        </form>
      )}
    </section>
  )
}
