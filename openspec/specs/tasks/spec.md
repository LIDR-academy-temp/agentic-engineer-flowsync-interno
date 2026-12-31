# tasks

## Purpose

La lista de trabajo compartida del equipo: qué hay, quién lo lleva y en qué estado está, sin preguntar a nadie. Esta spec describe cómo se comporta FlowSync hoy. Hay una desviación conocida en «Cuándo una tarea está vencida», anotada en `docs/backlog.md`.

## Requirements

### Requirement: Las tareas exigen sesión
El sistema SHALL exigir una sesión válida para ver o modificar cualquier tarea.

#### Scenario: Petición sin sesión
- **WHEN** alguien sin un token válido pide o modifica una tarea
- **THEN** la API responde 401 y nada cambia

### Requirement: Una sola lista compartida
El sistema SHALL mostrar a todas las cuentas la misma lista, de la tarea más reciente a la más antigua.

#### Scenario: Dos personas miran la lista
- **WHEN** dos cuentas piden la lista con el mismo filtro
- **THEN** reciben las mismas tareas en el mismo orden

### Requirement: Lo que muestra cada fila de la lista
Cada fila de la lista SHALL mostrar el título, el responsable y el estado de la tarea, y MUST NOT mostrar su fecha de vencimiento.

#### Scenario: Ver quién está en qué
- **WHEN** alguien mira la lista
- **THEN** lee el título, el responsable y el estado de cada tarea sin abrirla

### Requirement: Datos visibles del responsable
El sistema SHALL identificar al responsable de una tarea solo por su nombre y sus iniciales, y MUST NOT exponer su email.

#### Scenario: Cuenta sin nombre
- **WHEN** el responsable se registró sin nombre
- **THEN** se muestra «Sin nombre» con sus iniciales, sin el email

### Requirement: Crear una tarea con solo el título
El sistema SHALL crear una tarea pidiendo únicamente un título, a nombre de quien la crea y en estado «Pendiente».

#### Scenario: Tarea nueva
- **WHEN** alguien envía un título
- **THEN** la tarea queda en «Pendiente» y a su nombre

### Requirement: Reglas del título
El título SHALL tener entre 1 y 200 caracteres después de quitar los espacios de los extremos, al crear y al editar, y MUST NOT recortarse en silencio.

#### Scenario: Título en blanco
- **WHEN** alguien envía un título vacío o solo con espacios
- **THEN** se rechaza con un mensaje junto al campo

#### Scenario: Título demasiado largo
- **WHEN** alguien envía un título de más de 200 caracteres
- **THEN** se rechaza y no se guarda una versión recortada

### Requirement: Cambiar el estado desde la lista
El sistema SHALL permitir a cualquier cuenta cambiar el estado de cualquier tarea entre «Pendiente», «En curso» y «Hecho», en cualquier dirección.

#### Scenario: Tarea ajena
- **WHEN** alguien cambia el estado de una tarea que lleva otra persona
- **THEN** el cambio se aplica sin confirmación

### Requirement: Filtrar por estado
La lista SHALL poder acotarse a un solo estado. Sin filtro, MUST mostrar las pendientes y las que están en curso.

#### Scenario: Sin filtro
- **WHEN** alguien pide la lista sin filtro
- **THEN** no recibe las tareas en «Hecho»

#### Scenario: Estado que no existe
- **WHEN** alguien pide un estado que no es ninguno de los tres
- **THEN** la API responde 422 y la interfaz dice que el filtro no es válido

### Requirement: Editar el título
El sistema SHALL permitir a cualquier cuenta cambiar el título de cualquier tarea desde la tarea abierta, guardando de forma explícita.

#### Scenario: Guardar un título
- **WHEN** alguien cambia el título y lo guarda
- **THEN** la tarea pasa a llamarse así y su estado, responsable y fecha no cambian

#### Scenario: Abandonar la edición
- **WHEN** alguien cancela o pulsa Escape
- **THEN** la tarea conserva el título anterior

### Requirement: Fecha de vencimiento opcional
El sistema SHALL permitir poner, cambiar y quitar una fecha de vencimiento desde la tarea abierta.

#### Scenario: Quitar la fecha
- **WHEN** alguien quita la fecha de una tarea
- **THEN** la tarea queda sin fecha y deja de estar vencida

### Requirement: Cuándo una tarea está vencida
Una tarea SHALL considerarse vencida solo si su fecha es anterior al día de quien mira y no está en «Hecho».

#### Scenario: Vence hoy
- **WHEN** la fecha de vencimiento es el día de quien mira
- **THEN** la tarea no está vencida

#### Scenario: Fecha pasada sin terminar
- **WHEN** la fecha es anterior y la tarea no está en «Hecho»
- **THEN** la tarea abierta la marca como vencida

### Requirement: Borrar una tarea
El sistema SHALL permitir a cualquier cuenta borrar de forma definitiva cualquier tarea desde la tarea abierta, y MUST NOT ofrecer el borrado desde la lista.

#### Scenario: Borrado confirmado
- **WHEN** alguien confirma el borrado
- **THEN** la tarea desaparece para todos y la lista avisa de qué se ha borrado

### Requirement: Confirmación del borrado
Antes de borrar, el sistema SHALL pedir confirmación dentro de la tarea con el texto «¿Borrar “{título}”? Se borrará para todo el equipo y no se puede recuperar.», con el foco en «Cancelar».

#### Scenario: Echarse atrás
- **WHEN** alguien pulsa «Cancelar» o Escape
- **THEN** la tarea sigue igual

### Requirement: Actuar sobre una tarea borrada
Cuando alguien actúa sobre una tarea que otra persona ha borrado, el sistema SHALL decir «Esta tarea ya no existe» sin presentarlo como un fallo.

#### Scenario: Guardar sobre una tarea borrada
- **WHEN** alguien guarda un cambio en una tarea que ya se borró
- **THEN** ve «Esta tarea ya no existe» con salida a la lista
