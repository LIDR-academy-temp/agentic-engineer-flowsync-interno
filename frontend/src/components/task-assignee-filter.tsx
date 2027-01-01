import { Button } from '@/components/ui/button'

type TaskAssigneeFilterProps = {
  /**
   * El filtro por responsable tal y como sale de la URL, que puede ser cualquier
   * cosa: sin valor es todo el equipo, `me` son las mías y con cualquier otro no
   * se marca ninguna opción, porque lo que se muestra no es ninguna de ellas.
   */
  value: string | null
  onChange: (assignee: 'me' | null) => void
}

/**
 * «Todo el equipo» o «Mías», junto al filtro por estado y combinable con él. No
 * se puede elegir a otra persona. Botones nativos, como en `TaskFilter`, para que
 * se recorra y se accione con el teclado.
 */
export function TaskAssigneeFilter({
  value,
  onChange,
}: TaskAssigneeFilterProps) {
  const options = [
    { key: null, label: 'Todo el equipo', isActive: !value },
    { key: 'me', label: 'Mías', isActive: value === 'me' },
  ] as const

  return (
    <div
      className="flex flex-wrap gap-1"
      role="group"
      aria-label="Filtrar por responsable"
    >
      {options.map(({ key, label, isActive }) => (
        <Button
          key={key ?? 'sin-filtro'}
          type="button"
          size="sm"
          variant={isActive ? 'secondary' : 'ghost'}
          aria-pressed={isActive}
          onClick={() => onChange(key)}
        >
          {label}
        </Button>
      ))}
    </div>
  )
}
