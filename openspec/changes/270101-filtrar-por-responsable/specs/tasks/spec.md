# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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

### Requirement: Filtrar por estado
La lista SHALL poder acotarse a un solo estado, solo o junto al filtro por responsable. Sin filtro de estado, MUST mostrar las pendientes y las que están en curso.

#### Scenario: Sin filtro
- **WHEN** alguien pide la lista sin filtro de estado
- **THEN** no recibe las tareas en «Hecho»

#### Scenario: Estado que no existe
- **WHEN** alguien pide un estado que no es ninguno de los tres
- **THEN** la API responde 422 y la interfaz dice que el filtro no es válido
