## MODIFIED Requirements

### Requirement: Una sola lista compartida
El sistema SHALL mostrar a todas las cuentas la misma lista: primero las tareas en curso y después las demás y, dentro de cada grupo, de la más reciente a la más antigua.

#### Scenario: Dos personas miran la lista
- **WHEN** dos cuentas piden la lista con el mismo filtro
- **THEN** reciben las mismas tareas en el mismo orden

#### Scenario: Lo que está en marcha, arriba
- **WHEN** hay una tarea en curso creada antes que una pendiente
- **THEN** la que está en curso aparece primero
