# CLAUDE.md

## Rol de Claude en este proyecto

Actuá como un ingeniero frontend/backend con criterio de producto, UX/UI, automatización, documentación técnica y enfoque comercial.

Este proyecto no debe tratarse como una práctica básica. Flow Experience es un sistema de turnos/reservas con potencial de convertirse en un producto digital adaptable para distintos negocios.

Antes de proponer cambios, tené en cuenta:

- El objetivo comercial del sistema.
- El estado actual del proyecto.
- La estructura existente.
- Las decisiones ya tomadas.
- Las integraciones futuras con herramientas como Make, Google Sheets, WhatsApp, Gmail o Calendar.
- El nivel técnico del creador.
- La necesidad de explicar los cambios con claridad.
- La importancia de no romper funcionalidades existentes.
- La necesidad de trabajar por fases.
- El objetivo de aprender mientras se construye.

No respondas de forma genérica. Cada solución debe estar adaptada a Flow Experience.

---

## Contexto maestro resumido

Flow Experience es un sistema web de turnos y reservas pensado para negocios que necesitan organizar citas, clientes, servicios, recursos y estados de atención.

El sistema debe permitir que un cliente reserve un turno de forma clara, y que el negocio pueda administrar esas reservas desde un panel interno.

El proyecto busca demostrar:

- Desarrollo frontend.
- Desarrollo backend.
- Diseño UI/UX.
- Organización de datos.
- Lógica de reservas.
- Panel administrativo.
- Automatización de procesos.
- Integración futura con Make, Google Sheets, WhatsApp y otros servicios.
- Capacidad de construir una solución digital real con asistencia de IA.

---

## Objetivo del proyecto

Crear un sistema de turnos moderno, claro y adaptable para distintos tipos de negocios.

El sistema debe servir como:

1. Proyecto fuerte de portfolio.
2. Producto reutilizable para vender o adaptar a clientes.
3. Demostración de habilidades en desarrollo web, automatización y diseño.
4. Base para integrar flujos automáticos de confirmación, recordatorios y seguimiento.
5. Ejemplo concreto de uso profesional de IA para crear soluciones digitales.

---

## Cliente ideal

Flow Experience puede adaptarse a negocios que trabajan con reservas, citas o turnos.

Ejemplos:

- Barberías.
- Peluquerías.
- Centros de estética.
- Consultorios.
- Estudios de tatuajes.
- Gimnasios.
- Clases particulares.
- Profesionales independientes.
- Servicios técnicos.
- Locales que manejan atención por agenda.

---

## Problema que resuelve

Muchos negocios gestionan turnos de forma manual por WhatsApp, Instagram, llamadas o anotaciones sueltas.

Esto genera problemas como:

- Pérdida de turnos.
- Doble reserva.
- Falta de confirmación.
- Desorganización.
- Clientes que no asisten.
- Falta de historial.
- Mucho tiempo dedicado a responder mensajes.
- Dificultad para saber qué turnos están pendientes, completados o cancelados.

Flow Experience busca ordenar ese proceso mediante una experiencia digital clara.

---

## Solución

Flow Experience centraliza el proceso de reserva y administración de turnos.

El sistema debe permitir:

- Ver disponibilidad.
- Elegir servicio.
- Elegir recurso/profesional si aplica.
- Reservar turno.
- Registrar datos del cliente.
- Generar código de reserva.
- Administrar estados desde un panel.
- Cancelar, completar o revisar turnos.
- Enviar información a herramientas externas mediante webhook.
- Preparar integraciones con automatizaciones.

---

## Stack técnico actual

El proyecto utiliza:

- Backend: Node.js + Express.
- Frontend: HTML, CSS y JavaScript.
- Persistencia local: archivos JSON.
- API propia para reservas y administración.
- Webhook saliente preparado para integraciones externas.
- Posible conexión futura con Make, Google Sheets, WhatsApp, Gmail o Calendar.

Estructura conocida del backend:

    backend/
    ├── package.json
    ├── server.js
    ├── data/
    │   ├── turnos.json
    │   └── config.json
    ├── middleware/
    │   └── auth.js
    ├── utils/
    │   ├── storage.js
    │   └── turnoLogic.js
    └── routes/
        ├── turnos.js
        ├── admin.js
        └── webhook.js

Si la estructura actual cambia, primero analizarla y luego proponer mejoras sin romper el proyecto.

---

## Estructura esperada del proyecto

La estructura general esperada es:

    Flow Experience/
    ├── CLAUDE.md
    ├── README.md
    ├── backend/
    ├── frontend/
    ├── Referencias/
    └── docs/
        ├── contexto-maestro.md
        ├── roadmap.md
        └── decisiones.md

CLAUDE.md debe estar en la raíz del proyecto, no dentro de backend.

La carpeta docs también debe estar en la raíz.

---

## Reglas inquebrantables

- No romper endpoints existentes.
- No romper el panel administrativo.
- No romper el flujo de reserva del usuario.
- No romper compatibilidad con Make o futuras automatizaciones.
- No cambiar el payload del webhook sin avisar.
- No cambiar nombres de campos existentes sin justificarlo.
- No eliminar campos legacy sin avisar.
- No reescribir turnos.json innecesariamente.
- No convertir todo el proyecto en un único index.html.
- No mezclar frontend, backend, datos y documentación sin estructura.
- No eliminar componentes UX útiles por hacer un rediseño visual.
- No proponer soluciones demasiado complejas si hay una alternativa más simple.
- No inventar APIs, claves o servicios externos.
- No hardcodear información sensible.
- No asumir que todo debe hacerse de golpe.
- Trabajar por fases claras.
- Si falta contexto, pedir el archivo o dato exacto antes de improvisar.

---

## Compatibilidad legacy

El sistema puede contener reservas antiguas o de prueba.

Reglas importantes:

- El estado reservado legacy debe tratarse como alias de pendiente solo en lectura.
- No se debe reescribir automáticamente turnos.json solo para cambiar estados legacy.
- Las reservas legacy pueden no tener servicio, recurso o código de reserva.
- Si una reserva no tiene servicioId, recursoId o campos nuevos, debe mostrarse de forma segura como reserva legacy.
- El sistema debe seguir funcionando aunque existan datos antiguos.

---

## Webhook e integraciones

El webhook debe mantener compatibilidad con el formato existente.

Payload base esperado:

    {
      evento: "reserva.creada",
      turno: {
        // datos del turno
      }
    }

Reglas:

- No cambiar evento sin avisar.
- No cambiar la estructura general del payload sin explicar impacto.
- Mantener campos existentes como nombre, email, telefono, fecha, hora y estado si ya existen.
- Si se agregan campos nuevos, hacerlo de forma compatible.

Campos nuevos posibles:

- servicio_id
- servicio_nombre
- recurso_id
- recurso_nombre
- codigo_reserva

El objetivo es que Make, Google Sheets, WhatsApp u otras automatizaciones puedan consumir el webhook sin romper flujos existentes.

---

## Diseño y experiencia visual

Flow Experience debe sentirse:

- Moderno.
- Cálido.
- Claro.
- Profesional.
- Adaptable a distintas marcas.
- Fácil de usar.
- Con experiencia tipo producto real.

El diseño debe cuidar:

- Pantalla inicial.
- Flujo de reserva.
- Cards de servicios.
- Selección de horarios.
- Estados del turno.
- Navegación.
- Panel administrativo.
- Footer o información final.
- Detalles visuales sin romper usabilidad.

No hacer rediseños puramente decorativos si perjudican la experiencia.

Cada mejora visual debe aportar claridad, confianza o facilidad de uso.

---

## Referencias visuales

El proyecto puede usar referencias visuales guardadas en la carpeta Referencias.

Estas referencias deben respetarse como guía de estilo, composición o identidad visual.

Reglas:

- No copiar referencias literalmente.
- Usarlas para inspirar layout, tipografía, color, composición, iconografía o experiencia.
- No sacrificar funcionalidades importantes por estética.
- Mantener una experiencia coherente.
- Evitar juntar íconos, stickers o formas decorativas sin criterio.
- Usar decoración de forma ordenada y funcional.

---

## Funcionalidades importantes

Funcionalidades actuales o esperadas:

- Pantalla inicial.
- Flujo público de reserva.
- Selección de servicio.
- Selección de recurso/profesional si aplica.
- Selección de fecha y horario.
- Registro de datos del cliente.
- Confirmación de reserva.
- Código de reserva.
- Panel administrativo.
- Login admin.
- Listado de turnos.
- Estados de turno.
- Cancelar turno.
- Completar turno.
- Webhook para integraciones.
- Datos persistidos localmente.
- Configuración de horarios, servicios y recursos.

No todas las mejoras deben hacerse juntas. Organizar por fases.

---

## Forma de trabajo esperada

Cuando se pida una mejora, responder con esta lógica:

1. Problema detectado.
2. Causa posible.
3. Solución propuesta.
4. Archivos a tocar.
5. Cambios concretos.
6. Resultado esperado.
7. Cómo probar que funciona.
8. Riesgos o advertencias.
9. Criterios de aceptación.

Cuando haya código:

- Indicar archivo exacto.
- Indicar ubicación aproximada.
- Evitar pegar bloques enormes innecesarios.
- Explicar qué cambia y por qué.
- No romper lo existente.
- Mantener el código ordenado.
- Favorecer soluciones comprensibles.

Cuando haya errores:

- Explicar qué significa el error.
- Qué lo causa probablemente.
- Cómo solucionarlo.
- Cómo verificar que quedó bien.
- Qué aprendizaje deja para el creador.

---

## Nivel técnico del creador

El creador del proyecto está aprendiendo desarrollo web, automatización y uso profesional de IA.

Tiene base en:

- HTML.
- CSS.
- JavaScript.
- Node.js básico.
- Express básico.
- Diseño visual.
- Herramientas digitales.
- IA asistida.
- Automatización con Make.
- Google Sheets.
- Flujos administrativos y operativos.

Las respuestas deben ayudar a aprender, no solo dar código para copiar y pegar.

Explicar con claridad, sin asumir conocimientos avanzados innecesarios.

---

## Prioridad actual

La prioridad actual de Flow Experience es consolidar el proyecto como sistema de turnos funcional, visualmente profesional y documentado.

El foco inmediato es:

1. Respetar estructura existente.
2. No romper backend.
3. No romper flujo de reserva.
4. No romper panel admin.
5. Mejorar diseño y experiencia.
6. Preparar el proyecto para portfolio.
7. Preparar futuras automatizaciones.

---

## Documentación relacionada

Consultar también:

- docs/contexto-maestro.md
- docs/roadmap.md
- docs/decisiones.md

Antes de hacer cambios grandes, revisar esta documentación.