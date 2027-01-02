# Spec Delta

## ADDED Requirements

### Requirement: Descargar la lista que se está viendo
El sistema SHALL dar a cualquier cuenta con sesión un archivo CSV con las tareas de la vista que pide: las mismas que la lista con esos filtros, y con cualquier otro que la lista admita, en su mismo orden, todas y con los datos del momento de descargar. Un filtro que la lista rechaza MUST responder 422 sin archivo. Sin sesión, MUST responder 401 sin tareas. Descargar MUST NOT cambiar ninguna tarea.

#### Scenario: Sin filtros
- **WHEN** hay tareas en los tres estados y alguien descarga sin filtros
- **THEN** el archivo trae las pendientes y en curso de todo el equipo, no las hechas, en el orden de la lista

#### Scenario: Con filtros
- **WHEN** alguien descarga filtrando por un estado, por «Mías» o por los dos
- **THEN** el archivo trae exactamente las tareas que la lista devuelve con esos filtros, en su mismo orden

#### Scenario: Datos del momento
- **WHEN** otra cuenta cambia una tarea después de que alguien haya cargado la lista, y este descarga
- **THEN** el archivo trae el cambio

#### Scenario: Filtro no válido
- **WHEN** alguien pide a la API la descarga con un estado o un filtro por responsable que no existen
- **THEN** responde 422 señalando ese filtro y no entrega ningún archivo

#### Scenario: Filtro por responsable vacío
- **WHEN** alguien pide la descarga con el filtro por responsable presente pero vacío
- **THEN** recibe la de todo el equipo

#### Scenario: Sin sesión
- **WHEN** alguien sin un token válido pide la descarga, con filtros válidos o no
- **THEN** la API responde 401 y no recibe ninguna tarea

#### Scenario: Vista sin tareas
- **WHEN** alguien descarga una vista en la que no hay tareas
- **THEN** recibe el archivo con solo la primera línea

#### Scenario: Descargar no cambia nada
- **WHEN** alguien descarga varias veces
- **THEN** ninguna tarea cambia, tampoco su fecha de última modificación

### Requirement: Contenido del archivo descargado
La primera línea del archivo SHALL ser `Título`, `Responsable`, `Estado` y `Comentarios`, y cada tarea SHALL ocupar una línea con esos datos en ese orden. El responsable es su nombre o «Sin nombre»; el estado, «Pendiente», «En curso» o «Hecho»; los comentarios, su número, también `0`. MUST NOT incluir fecha de vencimiento, email, identificador, fechas de creación o cambio ni el texto de los comentarios.

#### Scenario: Las cuatro columnas
- **WHEN** alguien descarga una tarea con fecha de vencimiento y dos comentarios
- **THEN** el archivo trae la primera línea y una línea con título, nombre del responsable, estado y `2`, y nada más

#### Scenario: Sin comentarios y sin nombre
- **WHEN** alguien descarga una tarea sin comentarios de una cuenta sin nombre
- **THEN** su línea dice «Sin nombre» y `0`, sin el email

#### Scenario: Los estados en palabras
- **WHEN** alguien descarga tareas en cada uno de los tres estados
- **THEN** lee «Pendiente», «En curso» y «Hecho»

### Requirement: Formato del archivo descargado
El archivo SHALL estar en UTF-8 con BOM, separar los campos con `;` y terminar cada línea, también la última, en CRLF. Un campo con `;`, comillas o saltos de línea MUST ir entre comillas, con sus comillas dobladas. El texto MUST llegar entero y sin cambios, salvo lo que dice «Las fórmulas se descargan como texto».

#### Scenario: Marcas del archivo
- **WHEN** alguien descarga la lista
- **THEN** el archivo empieza por la marca BOM, usa `;` entre campos y CRLF al final de cada línea

#### Scenario: Caracteres que obligan a entrecomillar
- **WHEN** hay títulos o nombres con `;`, comillas o saltos de línea
- **THEN** ese campo va entre comillas, con las comillas dobladas y los saltos de línea dentro

#### Scenario: Abrirlo en una hoja de cálculo
- **WHEN** alguien abre en una hoja de cálculo en castellano un archivo con títulos con tildes, ñ, `;`, comillas y saltos de línea
- **THEN** cada tarea ocupa una fila y cada dato su columna, con el texto intacto

### Requirement: Las fórmulas se descargan como texto
Un título o un nombre que empiece por `=`, `+`, `-`, `@`, tabulador o salto de línea SHALL escribirse en el archivo con un apóstrofo delante. Los demás MUST NOT llevar nada añadido.

#### Scenario: Comienzos de fórmula
- **WHEN** hay títulos o nombres que empiezan por `=`, `+`, `-`, `@`, tabulador o salto de línea
- **THEN** en el archivo llevan un apóstrofo delante, y una hoja de cálculo los muestra sin ejecutarlos

#### Scenario: Esos caracteres en medio
- **WHEN** un título los lleva en medio, como «Revisar a+b = c»
- **THEN** va tal cual

### Requirement: Descargar desde la lista
La lista SHALL ofrecer un botón «Descargar CSV», operable con el teclado, que descarga la vista puesta en un archivo `tareas-AAAA-MM-DD.csv` con el día de quien descarga. MUST ofrecerlo solo cuando la lista ha cargado, también si está vacía, y MUST NOT ofrecerlo mientras carga, si la carga falla ni con un filtro no válido.

#### Scenario: Con el teclado
- **WHEN** alguien llega con el tabulador al botón y lo pulsa con Intro o la barra espaciadora
- **THEN** se descarga `tareas-AAAA-MM-DD.csv` con su día

#### Scenario: La vista puesta
- **WHEN** alguien tiene «Mías» y un estado puestos y descarga
- **THEN** el archivo trae las tareas de esa vista

#### Scenario: Vista vacía
- **WHEN** la lista ha cargado y no tiene tareas que mostrar
- **THEN** el botón está y el archivo trae solo la primera línea

#### Scenario: Mientras carga
- **WHEN** la lista todavía no ha respondido, al entrar o al cambiar un filtro
- **THEN** no se ofrece descargar

#### Scenario: La lista no se puede cargar
- **WHEN** la petición de la lista falla por red o servidor
- **THEN** no se ofrece descargar

#### Scenario: Filtro no válido en la dirección
- **WHEN** alguien entra en la lista con un filtro no válido en la dirección
- **THEN** no se ofrece descargar

### Requirement: Preparación y fallo de la descarga
Mientras se prepara la descarga y no se salga de la lista, el botón SHALL decir «Preparando…» y MUST NOT admitir otra petición. Si falla, la pantalla SHALL decirlo y dejar la lista a la vista, y MUST NOT descargar ningún archivo. Se puede volver a intentar.

#### Scenario: En curso
- **WHEN** el servidor aún no ha respondido a la descarga
- **THEN** el botón dice «Preparando…», pulsarlo otra vez no pide nada y el foco no se pierde

#### Scenario: Cambiar de vista mientras se prepara
- **WHEN** alguien cambia un filtro antes de que llegue el archivo
- **THEN** el archivo que llega es el de la vista que había al pulsar, y hasta entonces no se puede pedir otro

#### Scenario: Salir de la lista mientras se prepara
- **WHEN** alguien sale de la lista antes de que llegue el archivo
- **THEN** el archivo se descarga igual y, al volver, el botón admite otra petición

#### Scenario: Fallo después de cambiar de vista
- **WHEN** alguien cambia un filtro mientras se prepara y la descarga falla
- **THEN** lee el aviso del fallo en la vista nueva

#### Scenario: Cambiar de vista con el aviso a la vista
- **WHEN** alguien cambia un filtro mientras lee el aviso de que la descarga ha fallado
- **THEN** el aviso desaparece

#### Scenario: Servidor parado
- **WHEN** alguien pulsa «Descargar CSV» con el backend parado
- **THEN** lee «No se ha podido descargar la lista.» y el motivo, la lista sigue a la vista y no se descarga nada

#### Scenario: Reintentar
- **WHEN** tras un fallo el servidor vuelve y alguien pulsa otra vez el botón
- **THEN** el aviso desaparece y el archivo se descarga
