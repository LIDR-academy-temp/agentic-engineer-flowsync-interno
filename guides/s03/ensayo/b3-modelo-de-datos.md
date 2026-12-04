# Modelo de datos

```mermaid
erDiagram
    users ||--o{ tasks : "es responsable de"
    users ||--o{ auth_access_tokens : "posee"

    users {
        integer id PK
        varchar(255) full_name "nulable"
        varchar(254) email UK
        varchar(255) password "hash"
        timestamptz created_at
        timestamptz updated_at "nulable"
    }

    auth_access_tokens {
        integer id PK
        integer tokenable_id FK "users.id, ON DELETE CASCADE"
        varchar(255) type
        varchar(255) name "nulable"
        varchar(255) hash
        text abilities
        timestamptz created_at "nulable"
        timestamptz updated_at "nulable"
        timestamptz last_used_at "nulable"
        timestamptz expires_at "nulable"
    }

    tasks {
        integer id PK
        varchar(200) title
        varchar(255) status "por defecto pending"
        integer assignee_id FK "users.id, ON DELETE CASCADE"
        date due_date "nulable"
        timestamptz created_at
        timestamptz updated_at "nulable"
        timestamptz deleted_at "nulable, PENDIENTE DE MIGRACION"
    }
```

- Cada tarea y cada token pertenecen a exactamente un usuario; un usuario puede tener cero o muchos de cada uno.
- `deleted_at` (pendiente de migración): `NULL` es tarea activa; con valor, está en la papelera ([ADR 0003](adr/0003-borrado-logico-de-tareas.md)).
- No se añaden `deleted_by` ni tablas nuevas: la papelera son las tareas con `deleted_at` y restaurar es volverlo a `NULL`.
- Toda lectura o cambio de tareas activas tendrá que excluir las que tengan `deleted_at`.
- La cascada desde `users` sigue siendo un borrado físico, también de las tareas en la papelera.
