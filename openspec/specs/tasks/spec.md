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
El sistema SHALL mostrar a todas las cuentas la misma lista: primero las tareas en curso y después las demás y, dentro de cada grupo, de la más reciente a la más antigua. No hay vistas privadas: «Mías» solo acota esa lista para quien lo pide, en el mismo orden, y no oculta nada a nadie.

#### Scenario: Dos personas miran la lista
- **WHEN** dos cuentas piden la lista con el mismo filtro de estado y sin «Mías»
- **THEN** reciben las mismas tareas en el mismo orden

#### Scenario: Lo que está en marcha, arriba
- **WHEN** hay una tarea en curso creada antes que una pendiente
- **THEN** la que está en curso aparece primero

#### Scenario: El filtro de una no cambia lo de otra
- **WHEN** una cuenta pide «Mías» y otra pide la lista sin ese filtro
- **THEN** la segunda recibe las tareas de todo el equipo

### Requirement: Lo que muestra cada fila de la lista
Cada fila de la lista SHALL mostrar el título, el responsable y el estado de la tarea, y MUST NOT mostrar su fecha de vencimiento. Si la tarea tiene comentarios, la fila SHALL mostrar cuántos; si no tiene ninguno, no muestra nada sobre ellos.

#### Scenario: Ver quién está en qué
- **WHEN** alguien mira la lista
- **THEN** lee el título, el responsable y el estado de cada tarea sin abrirla

#### Scenario: Cero, uno y tres comentarios
- **WHEN** alguien mira la lista con tareas que tienen cero, uno y tres comentarios
- **THEN** la primera no muestra nada, la segunda «1 comentario» y la tercera «3 comentarios»

#### Scenario: Número con cualquier filtro
- **WHEN** alguien pide la lista, con o sin filtro
- **THEN** cada tarea trae su número de comentarios correcto

#### Scenario: Cambiar la tarea conserva el número
- **WHEN** alguien cambia el estado o el título de una tarea con comentarios
- **THEN** la respuesta trae el mismo número y la fila lo sigue mostrando

#### Scenario: Volver después de comentar
- **WHEN** alguien comenta una tarea y vuelve a la lista
- **THEN** el número de esa tarea ya incluye su comentario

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
La lista SHALL poder acotarse a un solo estado, solo o junto al filtro por responsable. Sin filtro de estado, MUST mostrar las pendientes y las que están en curso.

#### Scenario: Sin filtro
- **WHEN** alguien pide la lista sin filtro de estado
- **THEN** no recibe las tareas en «Hecho»

#### Scenario: Estado que no existe
- **WHEN** alguien pide un estado que no es ninguno de los tres
- **THEN** la API responde 422 y la interfaz dice que el filtro no es válido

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

### Requirement: Cuándo una tarea está vencida
Una tarea SHALL considerarse vencida solo si su fecha es anterior al día de quien mira y no está en «Hecho».

#### Scenario: Vence hoy
- **WHEN** la fecha de vencimiento es el día de quien mira
- **THEN** la tarea no está vencida

#### Scenario: Fecha pasada sin terminar
- **WHEN** la fecha es anterior y la tarea no está en «Hecho»
- **THEN** la tarea abierta la marca como vencida

### Requirement: Borrar una tarea
El sistema SHALL permitir solo al responsable de una tarea borrarla de forma definitiva desde la tarea abierta, y MUST NOT ofrecer el borrado desde la lista. A las demás cuentas se lo impide como dice «Rechazo de cambios en una tarea ajena».

#### Scenario: Borrado confirmado
- **WHEN** el responsable confirma el borrado
- **THEN** la tarea desaparece para todos y la lista avisa de qué se ha borrado

#### Scenario: Sus comentarios se borran con ella
- **WHEN** el responsable borra una de dos tareas que tienen comentarios
- **THEN** los comentarios de la borrada dejan de existir y los de la otra siguen

### Requirement: Confirmación del borrado
Antes de borrar, el sistema SHALL pedir confirmación dentro de la tarea con el texto «¿Borrar “{título}”? Se borrará, con sus comentarios, para todo el equipo y no se puede recuperar.», con el foco en «Cancelar».

#### Scenario: Echarse atrás
- **WHEN** alguien pulsa «Cancelar» o Escape
- **THEN** la tarea sigue igual

#### Scenario: Pedir el borrado
- **WHEN** alguien pulsa «Borrar» en la tarea abierta
- **THEN** ve la confirmación con ese texto y todavía no se borra nada

### Requirement: Actuar sobre una tarea borrada
Cuando alguien actúa sobre una tarea que otra persona ha borrado, el sistema SHALL decir «Esta tarea ya no existe» sin presentarlo como un fallo.

#### Scenario: Guardar sobre una tarea borrada
- **WHEN** alguien guarda un cambio en una tarea que ya se borró
- **THEN** ve «Esta tarea ya no existe» con salida a la lista

#### Scenario: Comentar una tarea borrada
- **WHEN** alguien envía un comentario en una tarea que ya se borró
- **THEN** ve «Esta tarea ya no existe» con salida a la lista, y el texto escrito se pierde

### Requirement: Quién puede leer y escribir comentarios
El sistema SHALL permitir a cualquier cuenta con sesión leer y escribir comentarios en cualquier tarea, propia o ajena, en cualquier estado. Sin sesión, la API MUST responder 401 sin devolver ni guardar nada. Sobre una tarea que no existe, MUST responder 404.

#### Scenario: Tarea ajena ya hecha
- **WHEN** alguien comenta una tarea en «Hecho» que lleva otra persona
- **THEN** el comentario se guarda

#### Scenario: Sin sesión
- **WHEN** alguien sin un token válido intenta leer o escribir comentarios
- **THEN** la API responde 401 y no se guarda nada

#### Scenario: Tarea que no existe
- **WHEN** alguien con sesión intenta leer o escribir los comentarios de una tarea que no existe
- **THEN** la API responde 404

### Requirement: Un comentario es texto plano
El sistema SHALL mostrar cada comentario como texto, respetando sus saltos de línea. MUST NOT interpretar formato ni HTML, ni convertir direcciones en enlaces. No hay adjuntos, menciones ni hilos.

#### Scenario: Saltos, direcciones y etiquetas
- **WHEN** alguien mira un comentario con saltos de línea, una dirección web y etiquetas HTML
- **THEN** ve los saltos de línea, la dirección no se puede pulsar y las etiquetas se leen como texto

### Requirement: Reglas del texto del comentario
El texto de un comentario SHALL tener entre 1 y 2.000 caracteres después de quitar los espacios de los extremos, y MUST NOT recortarse en silencio. Si no cumple, la API MUST responder 422 sin guardar nada y la pantalla MUST decir el motivo junto al campo, conservando el texto.

#### Scenario: Extremos y saltos de línea
- **WHEN** alguien envía un texto con espacios en los extremos y saltos de línea en medio
- **THEN** se guarda sin los espacios de los extremos y con los saltos de línea

#### Scenario: Texto en blanco
- **WHEN** alguien envía un texto vacío, ausente o solo de espacios y saltos de línea
- **THEN** la API responde 422 y no se guarda nada

#### Scenario: En el límite
- **WHEN** alguien envía un texto de 2.000 caracteres
- **THEN** se guarda entero

#### Scenario: Por encima del límite
- **WHEN** alguien envía un texto de 2.001 caracteres
- **THEN** la API responde 422 y no se guarda nada

#### Scenario: Aviso en la pantalla
- **WHEN** alguien envía desde la tarea abierta un texto vacío o pega y envía uno de más de 2.000 caracteres
- **THEN** ve el motivo junto al campo y el texto sigue entero en él

### Requirement: Autor y momento de cada comentario
Cada comentario SHALL mostrar las iniciales y el nombre de su autor («Sin nombre» si no tiene), la fecha y la hora en la zona de quien mira, y el texto. El autor MUST ser la cuenta de la sesión que lo envía, y sus datos MUST NOT incluir el email.

#### Scenario: Comentario propio recién guardado
- **WHEN** alguien comenta una tarea y pide sus comentarios
- **THEN** recibe el suyo con su nombre, sus iniciales, el texto y la fecha y hora

#### Scenario: Otro autor en la petición
- **WHEN** la petición de comentar incluye otro autor
- **THEN** el comentario queda a nombre de la cuenta de la sesión

#### Scenario: Sin el email del autor
- **WHEN** alguien recibe cualquier comentario de la API
- **THEN** los datos del autor no incluyen su email

#### Scenario: Autor sin nombre
- **WHEN** alguien mira en la pantalla el comentario de una cuenta sin nombre
- **THEN** lee «Sin nombre» con sus iniciales, y la hora en su propia zona

### Requirement: Leer los comentarios en la tarea abierta
La tarea abierta SHALL mostrar todos sus comentarios, sin paginar, del más antiguo al más reciente, con el campo para escribir al final. Los comentarios MUST NOT leerse ni escribirse desde la lista.

#### Scenario: Varios comentarios
- **WHEN** una cuenta pide los comentarios de una tarea comentada por dos cuentas
- **THEN** recibe todos los de esa tarea, del más antiguo al más reciente, y ninguno de otra

#### Scenario: Tarea sin comentarios
- **WHEN** alguien abre una tarea sin comentarios
- **THEN** ve «Todavía no hay comentarios» y el campo para escribir el primero

#### Scenario: Desde la lista
- **WHEN** alguien mira la lista
- **THEN** no ve el texto de ningún comentario ni tiene dónde escribir uno

### Requirement: Enviar un comentario
El sistema SHALL enviar el comentario con un botón o con ⌘/Ctrl+Intro; Intro solo MUST saltar de línea. Mientras se envía MUST mostrar «Enviando…», impedir un segundo envío y no dar el comentario por guardado hasta que responda el servidor.

#### Scenario: Teclado
- **WHEN** alguien pulsa Intro mientras escribe
- **THEN** salta de línea y no se envía

#### Scenario: Envío por atajo o botón
- **WHEN** alguien pulsa ⌘/Ctrl+Intro, o llega al botón con el tabulador y lo pulsa
- **THEN** el comentario se envía

#### Scenario: Envío en curso
- **WHEN** el servidor aún no ha respondido
- **THEN** se ve «Enviando…», no se puede enviar otra vez y el comentario no aparece todavía

#### Scenario: Envío correcto
- **WHEN** el servidor confirma el comentario
- **THEN** aparece al final y el campo queda vacío

### Requirement: Un fallo no pierde lo escrito ni oculta la tarea
Si el envío falla por red o servidor, el sistema SHALL conservar el texto y permitir reintentar. Si falla la carga de los comentarios, MUST mostrar la tarea igual y reintentar los comentarios aparte.

#### Scenario: Servidor parado al enviar
- **WHEN** alguien envía un comentario con el backend parado
- **THEN** ve un mensaje, el texto sigue en el campo y puede reintentar cuando vuelva

#### Scenario: Fallo al cargar los comentarios
- **WHEN** alguien abre una tarea y la petición de comentarios falla
- **THEN** ve la tarea y, en el sitio de los comentarios, un mensaje con un reintento que funciona cuando la petición vuelve a ir bien

### Requirement: El texto sin enviar no se guarda
Salir de la tarea con texto sin enviar SHALL descartarlo, sin aviso ni borrador.

#### Scenario: Salir y volver
- **WHEN** alguien escribe sin enviar, vuelve a la lista y abre otra vez la tarea
- **THEN** no se le ha avisado y el campo está vacío

### Requirement: Los comentarios no se editan ni se borran
El sistema MUST NOT permitir a nadie editar ni borrar un comentario, tampoco a su autor. Un comentario solo desaparece al borrar su tarea.

#### Scenario: Sin controles
- **WHEN** alguien mira un comentario, propio o ajeno
- **THEN** no hay ningún control para editarlo ni borrarlo

### Requirement: Comentar no cambia la tarea
Comentar SHALL dejar igual el título, el estado, el responsable, la fecha de vencimiento y la fecha de última modificación de la tarea.

#### Scenario: Tarea intacta
- **WHEN** alguien comenta una tarea
- **THEN** sus datos y su fecha de última modificación no cambian

### Requirement: Cuándo se ven los comentarios de otros
Los comentarios de otras personas y el número de la lista SHALL actualizarse al abrir o recargar, sin avisos ni marca de «nuevo».

#### Scenario: Otra sesión comenta
- **WHEN** alguien tiene una tarea abierta, otra sesión la comenta y no hace nada
- **THEN** el comentario no aparece hasta que recarga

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

### Requirement: Filtrar por responsable
El sistema SHALL permitir a cualquier cuenta con sesión acotar la lista a «Mías»: las tareas cuyo responsable es la cuenta que la pide, las haya creado quien las haya creado. Sin ese filtro MUST mostrar las de todo el equipo. MUST NOT permitir filtrar por otra persona. Consultar MUST NOT cambiar ninguna tarea.

#### Scenario: Solo las mías
- **WHEN** hay tareas de otras personas y mías, una de las mías en curso y creada antes que otra pendiente, y pido «Mías»
- **THEN** recibo solo aquellas de las que soy responsable, con las que están en curso primero y, dentro de cada grupo, de la más reciente a la más antigua

#### Scenario: Creada por mí y llevada por otra
- **WHEN** una tarea que creé la lleva ahora otra persona y pido «Mías»
- **THEN** no aparece

#### Scenario: Creada por otra y llevada por mí
- **WHEN** una tarea que creó otra persona la llevo ahora yo y pido «Mías»
- **THEN** aparece

#### Scenario: Cada cuenta las suyas
- **WHEN** dos cuentas con tareas piden «Mías»
- **THEN** cada una recibe las suyas y ninguna de la otra

#### Scenario: Una tarea que deja de ser mía
- **WHEN** una tarea mía pasa a otra persona y vuelvo a pedir la lista con «Mías»
- **THEN** ya no aparece

#### Scenario: Filtrar no cambia nada
- **WHEN** alguien pide la lista varias veces, con y sin filtros
- **THEN** ninguna tarea cambia, tampoco su fecha de última modificación

### Requirement: Combinar el filtro por responsable con el de estado
El filtro por responsable y el filtro por estado SHALL aplicarse a la vez, y en la pantalla cambiar o quitar uno MUST conservar el otro.

#### Scenario: «Mías» sin estado
- **WHEN** tengo tareas en los tres estados y pido «Mías» sin filtrar por estado
- **THEN** recibo las pendientes y las que están en curso, sin las hechas

#### Scenario: «Mías» con un estado
- **WHEN** pido «Mías» y además un estado, sea cual sea de los tres
- **THEN** recibo solo mis tareas en ese estado

#### Scenario: Quitar el estado
- **WHEN** tengo los dos filtros puestos y quito el de estado
- **THEN** sigo en «Mías»

#### Scenario: Volver a «Todo el equipo»
- **WHEN** tengo los dos filtros puestos y elijo «Todo el equipo»
- **THEN** sigue puesto el estado y veo las tareas de todo el equipo en él

### Requirement: Rechazo de un filtro por responsable que no existe
La API SHALL responder 422 señalando el filtro por responsable cuando su valor no es «Mías», y MUST NOT devolver una lista. La pantalla MUST decir que el filtro no es válido y ofrecer volver a la vista por defecto, sin presentarlo como una lista vacía. Sin sesión, la API MUST responder 401 sin devolver tareas.

#### Scenario: Valor no válido
- **WHEN** alguien pide la lista con un valor de filtro por responsable que no es «Mías», también el identificador de otra cuenta
- **THEN** la API responde 422 señalando ese filtro y no devuelve tareas

#### Scenario: Aviso en la pantalla
- **WHEN** alguien entra en la lista con un filtro por responsable no válido en la dirección, solo o junto a un estado
- **THEN** ve que el filtro no es válido, ningún mensaje de lista vacía y una acción que le lleva a la vista por defecto, sin ningún filtro

#### Scenario: Filtro vacío
- **WHEN** alguien pide la lista con el filtro por responsable presente pero vacío
- **THEN** recibe la de todo el equipo, como si no lo hubiera puesto

#### Scenario: Sin sesión
- **WHEN** alguien sin un token válido pide la lista con «Mías» o con un valor no válido
- **THEN** la API responde 401 y no recibe ninguna tarea

### Requirement: Elegir el filtro por responsable en la lista
La lista SHALL ofrecer «Todo el equipo» y «Mías» junto al filtro por estado, marcando el que está puesto y operables solo con el teclado. El filtro MUST vivir en la dirección: recargar lo mantiene y entrar en `/tasks` sin él muestra todo el equipo.

#### Scenario: Al entrar
- **WHEN** alguien entra en `/tasks`
- **THEN** ve las tareas de todo el equipo, con «Todo el equipo» marcado

#### Scenario: Recargar
- **WHEN** alguien tiene «Mías» y un estado puestos y recarga
- **THEN** los dos siguen puestos y la lista los cumple

#### Scenario: Con el teclado
- **WHEN** alguien usa solo el tabulador e Intro o la barra espaciadora
- **THEN** puede elegir «Mías» y volver a «Todo el equipo»

#### Scenario: Crear con «Mías» puesto
- **WHEN** alguien crea una tarea con «Mías» puesto y sin estado, o filtrando por «Pendiente»
- **THEN** la tarea aparece en la vista

#### Scenario: Crear y que el estado la deje fuera
- **WHEN** alguien crea una tarea con «Mías» puesto y filtrando por «En curso» o «Hecho»
- **THEN** no aparece y se le avisa de que se ha creado como pendiente

#### Scenario: Reasignada por otra sesión
- **WHEN** alguien tiene «Mías» a la vista, otra sesión reasigna una de sus tareas y no vuelve a pedir la lista
- **THEN** la fila sigue a la vista hasta que la pide de nuevo

### Requirement: Lista vacía con «Mías»
Con «Mías» puesto y sin tareas que mostrar, la pantalla SHALL decir que quien mira no tiene ninguna en ese alcance y que es por el filtro. MUST NOT afirmar nada sobre las tareas del equipo ni sobre si el espacio está vacío.

#### Scenario: Sin tareas abiertas propias
- **WHEN** no tengo ninguna tarea pendiente ni en curso y elijo «Mías», tenga el equipo tareas abiertas, solo hechas o ninguna
- **THEN** leo «No tienes ninguna tarea pendiente ni en curso», atribuido al filtro

#### Scenario: Sin tareas propias en un estado
- **WHEN** no tengo tareas en un estado y elijo «Mías» con ese estado
- **THEN** leo «No tienes ninguna tarea en «…»» con el nombre del estado, atribuido a los filtros

#### Scenario: La última sale de la vista
- **WHEN** con «Mías» puesto y sin estado marco como «Hecho» mi única tarea abierta
- **THEN** sale de la vista y leo que no tengo ninguna pendiente ni en curso

#### Scenario: La lista no se puede cargar
- **WHEN** la petición de la lista falla por red o servidor con «Mías» puesto
- **THEN** veo el mensaje del fallo y no se me dice que no tengo tareas

### Requirement: Volver de una tarea conserva los filtros
Desde la tarea abierta, toda vuelta a la lista que ofrece la pantalla SHALL conservar los filtros con los que se abrió la tarea, también la que ocurre sola al borrarla.

#### Scenario: Volver a la lista
- **WHEN** alguien abre una tarea con uno o los dos filtros puestos y vuelve con el enlace de la pantalla
- **THEN** esos filtros siguen puestos

#### Scenario: Volver tras recargar la tarea
- **WHEN** alguien abre una tarea con filtros, recarga la tarea abierta y vuelve a la lista
- **THEN** los filtros siguen puestos

#### Scenario: Borrar la tarea
- **WHEN** alguien abre una tarea con uno o los dos filtros puestos y la borra
- **THEN** vuelve a la lista con ellos puestos y el aviso de qué se ha borrado

#### Scenario: La tarea ya no existe
- **WHEN** la tarea abierta con filtros ya no existe o no se puede cargar, y alguien pulsa la salida a la lista
- **THEN** los filtros siguen puestos
