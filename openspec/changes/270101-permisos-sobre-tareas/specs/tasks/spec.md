# Spec Delta

## ADDED Requirements

### Requirement: Rechazo de cambios en una tarea ajena
Si una cuenta que no es la responsable pide borrar una tarea, cambiar su título o poner, cambiar o quitar su fecha, la API MUST responder 403 con «Solo su responsable puede cambiar el título o la fecha, o borrarla» y MUST NOT cambiar nada. No hay roles ni excepciones, y la regla vale para todas las tareas, también las anteriores a ella.

#### Scenario: Borrar una tarea ajena
- **WHEN** una cuenta pide borrar una tarea con comentarios que lleva otra persona
- **THEN** recibe un 403 con ese texto, y la tarea y sus comentarios siguen

#### Scenario: Cambiar el título de una tarea ajena
- **WHEN** una cuenta pide cambiar el título de una tarea que lleva otra persona
- **THEN** recibe un 403 con ese texto y la tarea conserva su título

#### Scenario: Cambiar la fecha de una tarea ajena
- **WHEN** una cuenta pide poner, cambiar o quitar la fecha de una tarea que lleva otra persona
- **THEN** recibe un 403 con ese texto y la tarea conserva la fecha que tuviera, o sigue sin ella

### Requirement: Orden de las comprobaciones de un cambio restringido
Al borrar una tarea o cambiar su título o su fecha, la API SHALL comprobar, por este orden: la sesión (401), que la tarea existe (404), que quien pide es su responsable (403) y los datos (422). Responde con el primero que falle y MUST NOT cambiar nada.

#### Scenario: Sin sesión
- **WHEN** alguien sin un token válido pide borrar una tarea o cambiar su título o su fecha
- **THEN** la API responde 401 y nada cambia

#### Scenario: Tarea que no existe
- **WHEN** alguien con sesión pide borrar, o cambiar el título o la fecha de, una tarea que no existe
- **THEN** la API responde 404

#### Scenario: Valor no válido en una tarea ajena
- **WHEN** una cuenta envía un título o una fecha no válidos para una tarea que lleva otra persona
- **THEN** la API responde 403, no 422

### Requirement: Una tarea ajena abierta no ofrece lo que no se puede hacer
En la tarea abierta que lleva otra persona, el sistema MUST NOT ofrecer editar el título, cambiar o quitar la fecha ni borrar. SHALL mostrar la fecha como solo lectura y el texto «Solo su responsable puede cambiar el título o la fecha, o borrarla». La lista no cambia.

#### Scenario: Abrir una tarea ajena
- **WHEN** alguien abre una tarea que lleva otra persona
- **THEN** ve el título, el estado, la fecha (o que no tiene), si está vencida y ese texto, y no hay control para editar el título, cambiar o quitar la fecha ni borrarla

#### Scenario: Abrir una tarea propia
- **WHEN** alguien abre una tarea de la que es responsable
- **THEN** tiene los controles para editar el título, cambiar la fecha y borrarla, y no ve ese texto

#### Scenario: La lista con tareas propias y ajenas
- **WHEN** alguien mira la lista
- **THEN** todas las filas tienen los tres botones de estado

## MODIFIED Requirements

### Requirement: Editar el título
El sistema SHALL permitir solo al responsable de una tarea cambiar su título desde la tarea abierta, guardando de forma explícita. A las demás cuentas se lo impide como dice «Rechazo de cambios en una tarea ajena».

#### Scenario: Guardar un título
- **WHEN** el responsable cambia el título y lo guarda
- **THEN** la tarea pasa a llamarse así y su estado, responsable y fecha no cambian

#### Scenario: Abandonar la edición
- **WHEN** el responsable cancela o pulsa Escape
- **THEN** la tarea conserva el título anterior

### Requirement: Fecha de vencimiento opcional
El sistema SHALL permitir solo al responsable de una tarea poner, cambiar y quitar su fecha de vencimiento desde la tarea abierta. A las demás cuentas se lo impide como dice «Rechazo de cambios en una tarea ajena».

#### Scenario: Quitar la fecha
- **WHEN** el responsable quita la fecha de una tarea
- **THEN** la tarea queda sin fecha y deja de estar vencida

### Requirement: Borrar una tarea
El sistema SHALL permitir solo al responsable de una tarea borrarla de forma definitiva desde la tarea abierta, y MUST NOT ofrecer el borrado desde la lista. A las demás cuentas se lo impide como dice «Rechazo de cambios en una tarea ajena».

#### Scenario: Borrado confirmado
- **WHEN** el responsable confirma el borrado
- **THEN** la tarea desaparece para todos y la lista avisa de qué se ha borrado

#### Scenario: Sus comentarios se borran con ella
- **WHEN** el responsable borra una de dos tareas que tienen comentarios
- **THEN** los comentarios de la borrada dejan de existir y los de la otra siguen
