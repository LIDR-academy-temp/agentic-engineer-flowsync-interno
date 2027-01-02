# Spec Delta

## ADDED Requirements

### Requirement: Buscar una tarea por su título
El sistema SHALL permitir a cualquier cuenta con sesión acotar la lista a las tareas cuyo título contiene lo escrito, como un solo texto seguido, sin distinguir mayúsculas, tildes ni diéresis. La ñ MUST NOT igualarse a la n. Todos los caracteres son texto, sin comodines. Los espacios de los extremos se quitan y, si no queda nada, no se busca. Sin sesión, la API MUST responder 401 sin tareas. Buscar MUST NOT cambiar ninguna tarea.

#### Scenario: Parte del título, sin mayúsculas, tildes ni diéresis
- **WHEN** existen «Revisión del informe» y «Pingüino» y alguien busca «informe», «REVISION», «sión del» o «pinguino»
- **THEN** aparece en cada caso la que lo contiene

#### Scenario: La tilde puesta en lo buscado
- **WHEN** existe «REVISION ANUAL» y alguien busca «revisión»
- **THEN** aparece

#### Scenario: La ñ no es una n
- **WHEN** existen «Plan del año», «Plan anual» y «Año nuevo» y alguien busca «ano» o «an»
- **THEN** «ano» no devuelve «Plan del año» ni «Año nuevo», y «an» no devuelve «Año nuevo»

#### Scenario: La ñ en mayúscula
- **WHEN** existe «Plan del año» y alguien busca «AÑO»
- **THEN** aparece

#### Scenario: Solo se ignoran la tilde y la diéresis
- **WHEN** existe «Llamar a François» y alguien busca «francois»
- **THEN** no aparece

#### Scenario: Un solo texto seguido
- **WHEN** existe «Informe de ventas» y alguien busca «informe ventas»
- **THEN** no aparece

#### Scenario: Los signos son texto
- **WHEN** hay títulos con y sin `%`, `_`, `\` o una coma y alguien busca uno de esos caracteres
- **THEN** recibe solo los que lo contienen

#### Scenario: Una coma sin codificar
- **WHEN** alguien pide a la API una búsqueda con una coma escrita tal cual en la dirección
- **THEN** busca el texto entero, coma incluida, y no responde 422

#### Scenario: Espacios en los extremos
- **WHEN** alguien busca un texto con espacios en los extremos
- **THEN** recibe lo mismo que sin ellos

#### Scenario: Búsqueda vacía
- **WHEN** alguien pide la lista con la búsqueda vacía o solo de espacios
- **THEN** recibe la lista sin buscar, sin error

#### Scenario: Tareas de cualquiera
- **WHEN** coinciden tareas de varias cuentas, creadas antes de que se pudiera buscar o después
- **THEN** quien busca sin «Mías» las recibe todas

#### Scenario: Mismo orden y mismas filas
- **WHEN** coinciden varias tareas, una de ellas en curso y más antigua que otra pendiente
- **THEN** salen en el orden de la lista, con los mismos datos por tarea que sin buscar

#### Scenario: Sin sesión
- **WHEN** alguien sin un token válido pide una búsqueda, válida o no
- **THEN** la API responde 401 y no recibe ninguna tarea

#### Scenario: Buscar no cambia nada
- **WHEN** alguien busca varias veces
- **THEN** ninguna tarea cambia, tampoco su fecha de última modificación

### Requirement: Longitud y forma de la búsqueda
La búsqueda SHALL admitir como mucho 200 caracteres, quitados los extremos. Por encima, o si no es un único texto, la API MUST responder 422 señalando la búsqueda, sin devolver tareas. La pantalla MUST decirlo junto al campo, conservar lo escrito y MUST NOT mostrar lista ni mensaje de lista vacía. El campo MUST NOT recortar.

#### Scenario: En el límite
- **WHEN** alguien envía una búsqueda de 200 caracteres, con o sin espacios en los extremos
- **THEN** se busca

#### Scenario: Por encima del límite
- **WHEN** alguien envía a la API una búsqueda de 201 caracteres
- **THEN** responde 422 señalando la búsqueda y no devuelve tareas

#### Scenario: No es un único texto
- **WHEN** alguien envía a la API la búsqueda repetida o con estructura de lista u objeto
- **THEN** responde 422 señalando la búsqueda y no devuelve tareas

#### Scenario: Aviso en la pantalla
- **WHEN** alguien pega 201 caracteres en el buscador y los envía
- **THEN** lee junto al campo «La búsqueda no puede superar los 200 caracteres.», los 201 siguen escritos, puede quitar la búsqueda y no ve lista ni mensaje de que no haya tareas

#### Scenario: Con un filtro no válido además
- **WHEN** la dirección trae un filtro no válido y una búsqueda demasiado larga
- **THEN** ve el aviso del filtro y el de la búsqueda, sin lista

#### Scenario: Crear con la búsqueda rechazada
- **WHEN** alguien crea una tarea, sin filtro de estado o filtrando por «Pendiente», mientras la pantalla muestra que la búsqueda no es válida
- **THEN** la tarea se crea, el campo del título queda vacío, el aviso de la búsqueda sigue, no aparece ninguna lista y no hay ningún aviso sobre si coincide o no se ha podido comprobar

#### Scenario: Crear con la búsqueda rechazada y el estado que la deja fuera
- **WHEN** alguien crea una tarea filtrando por «En curso» o «Hecho», sin filtro por responsable no válido, mientras la pantalla muestra que la búsqueda no es válida
- **THEN** lee solo el aviso de que se ha creado como pendiente, además del de la búsqueda

#### Scenario: Crear con un filtro por responsable no válido y una búsqueda
- **WHEN** alguien crea una tarea con una búsqueda puesta mientras la pantalla muestra que el filtro por responsable no es válido
- **THEN** la tarea se crea, sigue el aviso del filtro y no se añade ningún otro

### Requirement: La búsqueda se suma a los filtros
La búsqueda SHALL aplicarse a la vez que los filtros de estado y de responsable. En la pantalla, buscar, quitar la búsqueda o cambiar un filtro MUST conservar lo demás. «Volver a la vista por defecto», ante un filtro no válido, MUST quitarlo todo, también la búsqueda.

#### Scenario: Sin filtro de estado
- **WHEN** coinciden tareas en los tres estados y alguien busca sin filtro de estado
- **THEN** recibe las pendientes y en curso, no las hechas

#### Scenario: Las hechas
- **WHEN** alguien busca con el filtro «Hecho»
- **THEN** recibe solo las hechas que coinciden

#### Scenario: Con «Mías»
- **WHEN** coinciden tareas propias y ajenas y alguien busca con «Mías», con o sin estado
- **THEN** recibe solo las suyas que cumplen también el estado

#### Scenario: Cambiar uno conserva los otros
- **WHEN** alguien con una búsqueda y filtros puestos busca otra cosa, cambia un filtro o quita la búsqueda
- **THEN** lo demás sigue puesto

#### Scenario: Volver a la vista por defecto
- **WHEN** hay un filtro no válido y una búsqueda, y alguien pulsa «Volver a la vista por defecto»
- **THEN** ve la lista sin filtros ni búsqueda y el campo de búsqueda vacío

### Requirement: Buscar desde la lista
La lista SHALL ofrecer un campo de búsqueda y un botón «Buscar», operables solo con el teclado. Se busca al pulsar Intro o el botón y MUST NOT buscarse mientras se escribe. Con una búsqueda puesta SHALL ofrecer «Quitar búsqueda»; enviar el campo vacío hace lo mismo. La búsqueda MUST vivir en la dirección, en `q`, y el campo MUST mostrar la que está puesta.

#### Scenario: Escribir sin enviar
- **WHEN** alguien escribe en el buscador y no pulsa Intro ni «Buscar»
- **THEN** la lista no cambia

#### Scenario: Enviar
- **WHEN** alguien escribe y pulsa Intro o «Buscar»
- **THEN** la lista se acota, la dirección lleva la búsqueda sin espacios en los extremos y el campo la muestra igual

#### Scenario: Quitar la búsqueda
- **WHEN** alguien con una búsqueda puesta pulsa «Quitar búsqueda» o envía el campo vacío o solo con espacios
- **THEN** ve la lista sin buscar, con el campo vacío

#### Scenario: Solo con el teclado
- **WHEN** alguien usa solo el tabulador, Intro y la barra espaciadora
- **THEN** puede buscar y quitar la búsqueda, y al quitarla el foco queda en el campo de búsqueda

#### Scenario: Recargar
- **WHEN** alguien recarga con una búsqueda puesta
- **THEN** sigue puesta y escrita en el campo

#### Scenario: Atrás
- **WHEN** alguien ha buscado y pulsa «Atrás» en el navegador
- **THEN** vuelve lo anterior, en la lista y en el campo

#### Scenario: Repetir la misma búsqueda
- **WHEN** alguien envía otra vez la búsqueda que ya está puesta
- **THEN** no se añade otra entrada al historial

#### Scenario: Entrar limpio
- **WHEN** alguien entra en `/tasks`
- **THEN** no hay búsqueda y el campo está vacío

### Requirement: Lista vacía al buscar
Con una búsqueda puesta y sin tareas que mostrar, la pantalla SHALL decir el mensaje que corresponde a los filtros, citando lo buscado, y ofrecer «Quitar búsqueda». MUST NOT afirmar que el espacio está vacío ni que no queda nada. Sin filtro de estado SHALL añadir «Las hechas quedan fuera: elige «Hecho» para buscar en ellas.» Si la lista no se puede cargar, MUST mostrar el fallo y ningún mensaje de lista vacía.

#### Scenario: Sin filtros
- **WHEN** alguien busca «xyz» sin filtros y no coincide ninguna pendiente ni en curso, haya o no hechas que coincidan
- **THEN** lee «No hay ninguna tarea pendiente ni en curso con “xyz” en el título», la frase sobre las hechas y «Quitar búsqueda»

#### Scenario: Con un estado
- **WHEN** alguien busca «xyz» filtrando por un estado sin coincidencias
- **THEN** lee «No hay ninguna tarea en «{estado}» con “xyz” en el título», sin la frase sobre las hechas

#### Scenario: Con «Mías»
- **WHEN** alguien busca «xyz» con «Mías», sin estado, y ninguna suya coincide
- **THEN** lee «No tienes ninguna tarea pendiente ni en curso con “xyz” en el título» y la frase sobre las hechas

#### Scenario: Con «Mías» y estado
- **WHEN** alguien busca «xyz» con «Mías» y un estado, sin coincidencias
- **THEN** lee «No tienes ninguna tarea en «{estado}» con “xyz” en el título», sin la frase sobre las hechas

#### Scenario: La última coincidencia sale de la vista
- **WHEN** con una búsqueda puesta alguien cambia de estado la única tarea que coincide y sale de la vista
- **THEN** ve el aviso de que ha pasado a ese estado y el mensaje sin resultados de esa búsqueda

#### Scenario: La lista no se puede cargar
- **WHEN** la petición de la lista falla por red o servidor con una búsqueda puesta, con o sin filtros
- **THEN** ve el mensaje del fallo y no se le dice que no haya resultados

### Requirement: Crear una tarea con una búsqueda puesta
Al crear una tarea con una búsqueda válida puesta y sin un filtro por responsable no válido, la pantalla SHALL mostrarla si coincide según la API. Si no coincide, MUST NOT mostrarla y SHALL avisar «“{título}” se ha creado, pero no coincide con la búsqueda, así que no aparece en esta vista.» Si además la deja fuera el filtro de estado, SHALL dar solo el aviso de que se ha creado como pendiente. Los demás casos están en «Longitud y forma de la búsqueda».

#### Scenario: Coincide
- **WHEN** alguien crea, con una búsqueda puesta, una tarea cuyo título coincide y el estado no la deja fuera
- **THEN** aparece en la lista, en su sitio, sin aviso

#### Scenario: No coincide
- **WHEN** alguien crea, con una búsqueda puesta, una tarea cuyo título no coincide y el estado no la deja fuera
- **THEN** no aparece y lee el aviso de que no coincide con la búsqueda

#### Scenario: El estado la deja fuera
- **WHEN** alguien crea una tarea con una búsqueda puesta y filtrando por «En curso» o «Hecho», coincida o no
- **THEN** lee solo el aviso de que se ha creado como pendiente

#### Scenario: No se puede comprobar si coincide
- **WHEN** la tarea se crea pero la comprobación de si coincide falla por red o servidor
- **THEN** el campo del título queda vacío, la lista sigue como estaba y lee «“{título}” se ha creado, pero no se ha podido comprobar si coincide con la búsqueda.», sin que se presente como un fallo al crear

#### Scenario: La vista cambia mientras se comprueba
- **WHEN** alguien cambia la búsqueda o un filtro antes de que termine la comprobación
- **THEN** la vista nueva no recibe de ella ni filas ni avisos

## MODIFIED Requirements

### Requirement: Una sola lista compartida
El sistema SHALL mostrar a todas las cuentas la misma lista: primero las tareas en curso y después las demás y, dentro de cada grupo, de la más reciente a la más antigua. No hay vistas privadas: «Mías» y la búsqueda solo acotan esa lista para quien lo pide, en el mismo orden, y no ocultan nada a nadie.

#### Scenario: Dos personas miran la lista
- **WHEN** dos cuentas piden la lista con el mismo filtro de estado, la misma búsqueda o ninguna, y sin «Mías»
- **THEN** reciben las mismas tareas en el mismo orden

#### Scenario: Lo que está en marcha, arriba
- **WHEN** hay una tarea en curso creada antes que una pendiente
- **THEN** la que está en curso aparece primero

#### Scenario: El filtro de una no cambia lo de otra
- **WHEN** una cuenta pide «Mías» y otra pide la lista sin ese filtro
- **THEN** la segunda recibe las tareas de todo el equipo

### Requirement: Filtrar por estado
La lista SHALL poder acotarse a un solo estado, solo o junto al filtro por responsable y a la búsqueda. Sin filtro de estado, MUST mostrar las pendientes y las que están en curso, también al buscar.

#### Scenario: Sin filtro
- **WHEN** alguien pide la lista sin filtro de estado
- **THEN** no recibe las tareas en «Hecho»

#### Scenario: Estado que no existe
- **WHEN** alguien pide un estado que no es ninguno de los tres
- **THEN** la API responde 422 y la interfaz dice que el filtro no es válido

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
- **WHEN** alguien crea una tarea con «Mías» puesto, sin búsqueda, y sin estado o filtrando por «Pendiente»
- **THEN** la tarea aparece en la vista

#### Scenario: Crear y que el estado la deje fuera
- **WHEN** alguien crea una tarea con «Mías» puesto y filtrando por «En curso» o «Hecho»
- **THEN** no aparece y se le avisa de que se ha creado como pendiente

#### Scenario: Reasignada por otra sesión
- **WHEN** alguien tiene «Mías» a la vista, otra sesión reasigna una de sus tareas y no vuelve a pedir la lista
- **THEN** la fila sigue a la vista hasta que la pide de nuevo

### Requirement: Lista vacía con «Mías»
Con «Mías» puesto, sin búsqueda y sin tareas que mostrar, la pantalla SHALL decir que quien mira no tiene ninguna en ese alcance y que es por el filtro. MUST NOT afirmar nada sobre las tareas del equipo ni sobre si el espacio está vacío. Con una búsqueda puesta rige «Lista vacía al buscar».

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
Desde la tarea abierta, toda vuelta a la lista que ofrece la pantalla SHALL conservar los filtros y la búsqueda con los que se abrió la tarea, también la que ocurre sola al borrarla.

#### Scenario: Volver a la lista
- **WHEN** alguien abre una tarea con filtros o búsqueda puestos y vuelve con el enlace de la pantalla
- **THEN** siguen puestos

#### Scenario: Volver tras recargar la tarea
- **WHEN** alguien abre una tarea con filtros o búsqueda, recarga la tarea abierta y vuelve a la lista
- **THEN** siguen puestos

#### Scenario: Borrar la tarea
- **WHEN** alguien abre una tarea con filtros o búsqueda puestos y la borra
- **THEN** vuelve a la lista con ellos puestos y el aviso de qué se ha borrado

#### Scenario: La tarea ya no existe
- **WHEN** la tarea abierta con filtros o búsqueda ya no existe o no se puede cargar, y alguien pulsa la salida a la lista
- **THEN** siguen puestos
