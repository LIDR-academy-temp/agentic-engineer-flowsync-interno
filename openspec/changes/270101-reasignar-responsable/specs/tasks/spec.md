# Spec Delta

## ADDED Requirements

### Requirement: Reasignar el responsable de una tarea
El sistema SHALL permitir a cualquier cuenta con sesión cambiar el responsable de cualquier tarea, propia o ajena y en cualquier estado, a cualquier cuenta registrada, también a sí misma, sin confirmación ni advertencia. Toda tarea MUST tener siempre un responsable. Reasignar MUST NOT cambiar el título, el estado, la fecha de vencimiento ni los comentarios.

#### Scenario: Dar una tarea propia
- **WHEN** el responsable asigna su tarea a otra cuenta
- **THEN** queda a nombre de esa cuenta

#### Scenario: Cogerse una tarea ajena
- **WHEN** una cuenta se asigna una tarea que lleva otra persona
- **THEN** queda a su nombre y puede cambiar su título y su fecha, y borrarla

#### Scenario: Pasarla a una tercera
- **WHEN** una cuenta asigna a una tercera una tarea que lleva otra persona
- **THEN** queda a nombre de la tercera

#### Scenario: Quien la deja pierde el permiso
- **WHEN** quien era responsable pide cambiar el título o la fecha, o borrar la tarea que ya ha reasignado
- **THEN** recibe un 403 con «Solo su responsable puede cambiar el título o la fecha, o borrarla» y nada cambia

#### Scenario: Tarea en «Hecho»
- **WHEN** alguien reasigna una tarea en «Hecho»
- **THEN** el cambio se aplica

#### Scenario: Solo cambia el responsable
- **WHEN** alguien reasigna una tarea con fecha y comentarios
- **THEN** conserva su título, su estado, su fecha y sus comentarios

#### Scenario: Asignarla a quien ya la lleva
- **WHEN** alguien asigna una tarea a su responsable actual
- **THEN** no hay error y la tarea sigue igual, también su fecha de última modificación

#### Scenario: La lista muestra al nuevo responsable
- **WHEN** otra cuenta pide la lista después de una reasignación
- **THEN** la fila muestra el nombre y las iniciales del nuevo responsable

### Requirement: Orden de las comprobaciones al reasignar
Al reasignar, la API SHALL comprobar, por este orden: la sesión (401), que la tarea existe (404) y que la persona indicada es una cuenta registrada (422). Responde con el primero que falle y MUST NOT cambiar nada. No hay 403: cualquier cuenta con sesión puede reasignar.

#### Scenario: Sin sesión
- **WHEN** alguien sin un token válido pide reasignar una tarea
- **THEN** la API responde 401 y la tarea conserva su responsable

#### Scenario: Tarea que no existe
- **WHEN** alguien con sesión pide reasignar una tarea que no existe, con una persona válida o no
- **THEN** la API responde 404

#### Scenario: Persona que no existe
- **WHEN** alguien pide asignar una tarea a una cuenta que no existe
- **THEN** la API responde 422 y la tarea conserva su responsable

#### Scenario: Sin persona
- **WHEN** la petición no trae la persona, la trae vacía o nula, o trae algo que no es el identificador de una cuenta
- **THEN** la API responde 422 y la tarea conserva su responsable

### Requirement: Las personas a las que se puede asignar
El sistema SHALL dar a cualquier cuenta con sesión la lista de todas las cuentas registradas, también la suya, identificadas solo por su nombre y sus iniciales. MUST NOT incluir el email. Van por orden alfabético de nombre y, al final, las que no tienen nombre. Sin sesión, la API MUST responder 401 sin devolver ninguna.

#### Scenario: Todas las cuentas
- **WHEN** una cuenta pide la lista de personas y hay cuentas con nombre y sin él
- **THEN** recibe todas, también la suya, cada una con su identificador, su nombre (o ninguno) y sus iniciales, y sin su email

#### Scenario: Orden
- **WHEN** hay cuentas registradas en un orden distinto del alfabético, con mayúsculas, minúsculas y tildes, y alguna sin nombre
- **THEN** llegan ordenadas como en un diccionario en español, con las que no tienen nombre al final

#### Scenario: Sin sesión
- **WHEN** alguien sin un token válido pide la lista de personas
- **THEN** la API responde 401 y no recibe ninguna

### Requirement: Reasignar desde la tarea abierta
La tarea abierta, propia o ajena, SHALL ofrecer un selector «Responsable», con el actual elegido, y un botón «Guardar». Elegir MUST NOT cambiar nada hasta pulsarlo, y pulsarlo sin haber elegido a otra persona que la mostrada MUST NOT enviar nada. Se reasigna de una en una; la lista MUST NOT ofrecer reasignar.

#### Scenario: Las opciones del selector
- **WHEN** alguien despliega el selector y hay cuentas con nombre y sin él
- **THEN** están todas, también la suya, cada una con su nombre («Sin nombre» si no tiene) e iniciales, sin ningún email y sin ninguna opción para dejar la tarea sin responsable

#### Scenario: Guardar sin elegir
- **WHEN** otra sesión ha reasignado la tarea abierta y alguien pulsa «Guardar» sin haber elegido a otra persona, o tras volver a elegir la que se muestra
- **THEN** no se envía nada y la tarea conserva el responsable que le puso la otra sesión

#### Scenario: Elegir sin guardar
- **WHEN** alguien elige otra persona en el selector usando solo el teclado y no pulsa «Guardar»
- **THEN** el responsable no cambia

#### Scenario: Guardar con el teclado
- **WHEN** alguien llega con el tabulador al selector, elige otra persona, llega a «Guardar» y lo pulsa
- **THEN** ve el nombre y las iniciales del nuevo responsable, sin recargar la página, y el foco sigue en «Guardar»

#### Scenario: Los controles siguen al responsable
- **WHEN** alguien guarda un responsable nuevo
- **THEN** sin recargar, los controles de título, fecha y borrado aparecen si ahora es suya y desaparecen, con el aviso de tarea ajena, si ya no lo es

#### Scenario: Guardado en curso
- **WHEN** el servidor aún no ha respondido al guardar
- **THEN** ve «Guardando…», no puede enviarlo otra vez y el responsable mostrado todavía es el anterior

#### Scenario: Tarea borrada por otra sesión
- **WHEN** alguien reasigna una tarea abierta que otra persona ha borrado
- **THEN** ve «Esta tarea ya no existe» con salida a la lista

#### Scenario: Desde la lista
- **WHEN** alguien mira la lista
- **THEN** no hay ningún control para reasignar

### Requirement: Un fallo al reasignar no oculta la tarea
Si falla la carga de las personas, la tarea abierta SHALL mostrarse igual, con un mensaje y un reintento en el sitio del selector. Si falla el guardado por red o servidor, MUST mostrar un mensaje junto al selector, conservar la persona elegida y el responsable anterior, y permitir reintentar.

#### Scenario: Fallo al cargar las personas
- **WHEN** alguien abre una tarea y la petición de personas falla
- **THEN** ve la tarea con su responsable y, en el sitio del selector, un mensaje con un reintento que funciona cuando la petición vuelve a ir bien

#### Scenario: Servidor parado al guardar
- **WHEN** alguien pulsa «Guardar» con el backend parado
- **THEN** ve un mensaje junto al selector, la persona elegida sigue elegida, el foco sigue en «Guardar» y puede reintentar cuando vuelva

### Requirement: Actuar cuando la tarea ya se ha reasignado
Quien tiene la tarea a la vista SHALL enterarse de que otra sesión la ha reasignado al recargar, o al cambiar el título o la fecha o borrarla, no antes; entre dos reasignaciones gana la última. Si pide cambiar el título o la fecha, o borrarla, cuando ya no es suya, la pantalla MUST recargar la tarea y mostrar «Solo su responsable puede cambiar el título o la fecha, o borrarla», el responsable actual y ninguno de esos controles. No hay notificaciones ni histórico.

#### Scenario: Cambiar el título de una tarea que ya no es suya
- **WHEN** alguien guarda un título en una tarea abierta que otra sesión ha reasignado
- **THEN** el título no cambia y ve el mensaje de permiso, el responsable actual y ningún control de título, fecha ni borrado

#### Scenario: Cambiar o quitar la fecha cuando ya no es suya
- **WHEN** alguien cambia o quita la fecha de una tarea abierta que otra sesión ha reasignado
- **THEN** la fecha que ve vuelve a ser la guardada, como texto, con el mensaje de permiso y el responsable actual

#### Scenario: Borrar cuando ya no es suya
- **WHEN** alguien confirma el borrado de una tarea abierta que otra sesión ha reasignado
- **THEN** la tarea no se borra y ve el mensaje de permiso, el responsable actual y ningún control de título, fecha ni borrado

#### Scenario: Dos reasignaciones
- **WHEN** dos cuentas reasignan la misma tarea a personas distintas, una después de otra
- **THEN** queda a nombre de la que eligió la última

## MODIFIED Requirements

### Requirement: Una tarea ajena abierta no ofrece lo que no se puede hacer
En la tarea abierta que lleva otra persona, el sistema MUST NOT ofrecer editar el título, cambiar o quitar la fecha ni borrar. SHALL mostrar la fecha como solo lectura y el texto «Solo su responsable puede cambiar el título o la fecha, o borrarla». Reasignarla sí se ofrece. La lista no cambia.

#### Scenario: Abrir una tarea ajena
- **WHEN** alguien abre una tarea que lleva otra persona
- **THEN** ve el título, el estado, la fecha (o que no tiene), si está vencida y ese texto, y no hay control para editar el título, cambiar o quitar la fecha ni borrarla

#### Scenario: Abrir una tarea propia
- **WHEN** alguien abre una tarea de la que es responsable
- **THEN** tiene los controles para editar el título, cambiar la fecha y borrarla, y no ve ese texto

#### Scenario: La lista con tareas propias y ajenas
- **WHEN** alguien mira la lista
- **THEN** todas las filas tienen los tres botones de estado
