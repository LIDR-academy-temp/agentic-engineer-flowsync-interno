import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { PencilIcon } from 'lucide-react'
import { ApiError } from '@/lib/api'
import { FieldError } from '@/components/field-error'
import { Button } from '@/components/ui/button'
import { CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type TaskTitleEditorProps = {
  title: string
  /** Sin él, el título solo se lee: es el caso de una tarea ajena. */
  canEdit: boolean
  /** Guarda el título. Si falla, lanza y el editor sigue abierto. */
  onSave: (title: string) => Promise<void>
}

/**
 * El título de la tarea abierta y, para su responsable, la edición. Se guarda
 * solo al confirmar (botón o Intro) y se abandona con «Cancelar» o Escape: la
 * lista la ve todo el equipo, así que un guardado automático convertiría un
 * descuido en un cambio para todos.
 */
export function TaskTitleEditor({
  title,
  canEdit,
  onSave,
}: TaskTitleEditorProps) {
  // `null` es que no se está editando.
  const [draft, setDraft] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setSaving] = useState(false)

  const close = () => {
    setDraft(null)
    setError(null)
  }

  if (draft === null) {
    return (
      <div className="flex items-start justify-between gap-3">
        <CardTitle className="text-2xl">{title}</CardTitle>
        {canEdit && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setDraft(title)}
          >
            <PencilIcon />
            Editar título
          </Button>
        )}
      </div>
    )
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setError(null)

    try {
      await onSave(draft)
      close()
    } catch (saveError: unknown) {
      setError(
        saveError instanceof ApiError
          ? (saveError.fieldErrors.title ?? saveError.message)
          : 'No se ha podido guardar el título. Inténtalo de nuevo.',
      )
    } finally {
      setSaving(false)
    }
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') close()
  }

  return (
    <form className="grid gap-2" onSubmit={submit} noValidate>
      <Label htmlFor="title">Título</Label>
      {/* Sin `maxLength`: el navegador recortaría en silencio lo pegado, y un
          título demasiado largo tiene que avisar, no perder texto. */}
      <Input
        id="title"
        name="title"
        autoFocus
        value={draft}
        readOnly={isSaving}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? 'title-error' : undefined}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
      />
      <FieldError id="title-error" message={error ?? undefined} />
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={isSaving}>
          Guardar
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isSaving}
          onClick={close}
        >
          Cancelar
        </Button>
      </div>
    </form>
  )
}
