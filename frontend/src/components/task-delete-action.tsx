import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Trash2Icon } from 'lucide-react'
import { ApiError } from '@/lib/api'
import { FieldError } from '@/components/field-error'
import { Button } from '@/components/ui/button'

type TaskDeleteActionProps = {
  title: string
  /** Borra la tarea. Si falla, lanza y el panel sigue abierto. */
  onDelete: () => Promise<void>
}

/**
 * El borrado de la tarea abierta. Es la única acción irreversible del producto:
 * se confirma en un panel dentro de la propia tarea, con el foco en «Cancelar»
 * para que pulsar Intro dos veces no borre nada.
 */
export function TaskDeleteAction({ title, onDelete }: TaskDeleteActionProps) {
  const [isConfirming, setConfirming] = useState(false)
  // Solo después de haber abierto el panel: al entrar en la tarea, «Borrar» no
  // debe llevarse el foco.
  const [returnFocus, setReturnFocus] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isDeleting, setDeleting] = useState(false)
  const cancelRef = useRef<HTMLButtonElement>(null)

  // Tras un fallo el foco vuelve a la salida segura: los botones desactivados lo
  // han perdido, y reintentar tiene que ser un gesto deliberado.
  useEffect(() => {
    if (error) cancelRef.current?.focus()
  }, [error])

  const open = () => {
    setConfirming(true)
    setReturnFocus(true)
  }

  const close = () => {
    setConfirming(false)
    setError(null)
  }

  const confirm = async () => {
    setDeleting(true)
    setError(null)

    try {
      // Si sale bien, quien llama cambia de pantalla: no se anticipa nada.
      await onDelete()
    } catch (deleteError: unknown) {
      setError(
        `No se ha podido borrar la tarea. ${
          deleteError instanceof ApiError
            ? deleteError.message
            : 'Inténtalo de nuevo.'
        }`,
      )
      setDeleting(false)
    }
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && !isDeleting) close()
  }

  if (!isConfirming) {
    return (
      <div className="border-t pt-4">
        <Button
          type="button"
          variant="outline"
          size="sm"
          autoFocus={returnFocus}
          onClick={open}
        >
          <Trash2Icon />
          Borrar
        </Button>
      </div>
    )
  }

  return (
    <div className="border-t pt-4">
      {/* `tabIndex={-1}`: pulsar sobre el texto deja el foco dentro del panel, y
          Escape sigue funcionando. */}
      <div
        className="border-destructive/50 grid gap-3 rounded-lg border p-4 outline-none"
        role="alertdialog"
        aria-labelledby="delete-question"
        tabIndex={-1}
        onKeyDown={handleKeyDown}
      >
        <p id="delete-question" className="text-sm break-words">
          ¿Borrar “{title}”? Se borrará, con sus comentarios, para todo el
          equipo y no se puede recuperar.
        </p>
        <FieldError id="delete-error" message={error ?? undefined} />
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={isDeleting}
            onClick={confirm}
          >
            {isDeleting ? 'Borrando…' : 'Borrar definitivamente'}
          </Button>
          <Button
            ref={cancelRef}
            type="button"
            variant="outline"
            size="sm"
            autoFocus
            disabled={isDeleting}
            onClick={close}
          >
            Cancelar
          </Button>
        </div>
      </div>
    </div>
  )
}
