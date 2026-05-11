# Decisiones del proyecto - Flow Experience

Este documento registra decisiones importantes tomadas durante el desarrollo de Flow Experience.

La idea es evitar perder contexto, mantener claridad sobre por qué se tomaron ciertas decisiones y ayudar a que Claude Code trabaje sin romper funcionalidades existentes.

---

## 2026-05-11 - Documentación base del proyecto

### Decisión

Se creó documentación interna para trabajar mejor con Claude Code y evitar pérdida de contexto.

Archivos creados:

- CLAUDE.md
- docs/contexto-maestro.md
- docs/roadmap.md
- docs/decisiones.md

### Motivo

El proyecto necesita una base clara para que la IA no responda de forma genérica, no mezcle conceptos y no rompa decisiones ya tomadas.

### Resultado esperado

Claude Code debe poder entender:

- Qué es Flow Experience.
- Qué problema resuelve.
- Qué tipo de producto es.
- Qué estructura técnica tiene.
- Qué reglas debe respetar.
- Qué funcionalidades son sensibles.
- Qué fases vienen después.
- Cómo debe explicar cambios y errores.

---

## 2026-05-11 - Flow Experience como producto digital, no práctica básica

### Decisión

Flow Experience debe tratarse como un producto digital en desarrollo, no como una práctica aislada de programación.

### Motivo

El objetivo del proyecto es construir un sistema de turnos funcional, visualmente profesional y adaptable para clientes reales.

También debe servir como proyecto fuerte de portfolio para demostrar habilidades en desarrollo web, diseño, automatización e IA aplicada.

### Resultado esperado

Cada mejora debe aportar a que Flow Experience pueda mostrarse en:

- Portfolio.
- CV.
- LinkedIn.
- Upwork.
- Entrevistas.
- Presentaciones a posibles clientes.
- Servicios freelance de automatización.

---

## 2026-05-11 - Sistema adaptable para distintos negocios

### Decisión

Flow Experience debe pensarse como una base adaptable para diferentes rubros, no como un sistema fijo para un único negocio.

### Motivo

El proyecto tiene potencial para aplicarse a negocios que gestionan turnos, reservas o citas.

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

### Resultado esperado

La estructura debe permitir adaptar:

- Servicios.
- Horarios.
- Recursos o profesionales.
- Textos.
- Marca.
- Estilo visual.
- Automatizaciones.

---

## 2026-05-11 - No romper funcionalidades existentes

### Decisión

Toda mejora debe respetar lo que ya funciona.

No se deben eliminar funciones, archivos, endpoints o lógica existente sin explicar el impacto.

### Motivo

En proyectos asistidos por IA existe el riesgo de que una mejora visual o refactor rompa partes sensibles del sistema.

En Flow Experience son especialmente sensibles:

- Flujo público de reserva.
- Panel administrativo.
- Login admin.
- Rutas del backend.
- Persistencia en JSON.
- Webhook.
- Estados de turnos.
- Compatibilidad con reservas legacy.

### Resultado esperado

Cada cambio debe hacerse con cuidado, explicando:

- Qué se modifica.
- Por qué se modifica.
- Qué puede verse afectado.
- Qué archivos se tocan.
- Cómo probar que sigue funcionando.

---

## 2026-05-11 - Mantener frontend, backend y documentación separados

### Decisión

Flow Experience no debe convertirse en un único archivo index.html.

Debe mantener una estructura clara y modular.

### Motivo

El objetivo es aprender estructura real de proyectos y construir una solución presentable.

Una estructura desordenada dificulta:

- Mantener el proyecto.
- Escalar funcionalidades.
- Entender errores.
- Mostrarlo profesionalmente.
- Trabajar con Claude Code sin confusión.

### Resultado esperado

El proyecto debe separar correctamente:

- Frontend.
- Backend.
- Rutas.
- Utilidades.
- Middleware.
- Datos.
- Assets.
- Documentación.

---

## 2026-05-11 - Compatibilidad con datos legacy

### Decisión

El sistema debe mantener compatibilidad con reservas antiguas o de prueba.

El estado reservado legacy debe tratarse como alias de pendiente solo en lectura.

### Motivo

Ya existen o pueden existir reservas creadas antes de las mejoras actuales.

No conviene reescribir automáticamente turnos.json solo para adaptar estados antiguos, porque eso puede generar pérdida de control o errores innecesarios.

### Resultado esperado

Las reservas legacy deben:

- Seguir mostrándose.
- No romper el panel admin.
- Contarse correctamente como pendientes si corresponde.
- Poder convivir con reservas nuevas.
- Mostrarse de forma segura aunque no tengan campos nuevos.

---

## 2026-05-11 - Mantener compatibilidad del webhook

### Decisión

El webhook debe conservar el formato base:

    {
      evento: "reserva.creada",
      turno: {
        // datos del turno
      }
    }

### Motivo

El webhook puede conectarse con Make, Google Sheets, WhatsApp, Gmail, Calendar u otras automatizaciones.

Si se cambia el formato sin cuidado, podrían romperse flujos externos.

### Resultado esperado

El webhook debe:

- Mantener evento.
- Mantener estructura con evento y turno.
- Mantener campos existentes.
- Agregar campos nuevos de forma compatible.
- Documentar cualquier cambio.

Campos nuevos posibles:

- servicio_id
- servicio_nombre
- recurso_id
- recurso_nombre
- codigo_reserva

---

## 2026-05-11 - Diseño visual sin sacrificar UX

### Decisión

El rediseño visual debe mejorar la experiencia, no destruirla.

### Motivo

En iteraciones con IA puede pasar que una mejora estética elimine partes útiles del flujo o haga más confusa la experiencia.

Flow Experience necesita verse bien, pero también debe ser simple para reservar.

### Resultado esperado

El diseño debe cuidar:

- Pantalla inicial.
- Flujo de reserva.
- Navegación.
- Estados.
- Selección de servicio.
- Selección de horario.
- Confirmación.
- Panel admin.
- Footer o información final.
- Responsive.

Cada mejora visual debe aportar claridad, confianza o facilidad de uso.

---

## 2026-05-11 - Uso ordenado de referencias visuales

### Decisión

La carpeta Referencias debe usarse como guía visual, no como copia literal.

### Motivo

Las referencias ayudan a definir estilo, composición, iconografía, tono y experiencia.

Pero copiarlas sin criterio puede generar un diseño inconsistente o poco funcional.

### Resultado esperado

Las referencias deben servir para inspirar:

- Layout.
- Jerarquía.
- Tipografía.
- Colores.
- Cards.
- Navegación.
- Iconografía.
- Decoraciones.
- Sensación general del producto.

No se deben usar elementos decorativos sueltos sin función.

---

## 2026-05-11 - Trabajo por fases

### Decisión

El proyecto debe avanzar por fases claras.

### Motivo

Intentar hacer todo al mismo tiempo puede generar errores, pérdida de contexto, sobrecarga y cambios difíciles de revisar.

### Resultado esperado

Prioridades actuales:

1. Documentación.
2. Auditoría del estado actual.
3. Consolidación funcional.
4. Rediseño visual.
5. Mejora de UX.
6. Mejora del panel admin.
7. Webhook e integraciones.
8. Automatizaciones.
9. Portfolio.
10. Deploy.

---

## 2026-05-11 - Aprendizaje activo

### Decisión

Las respuestas de Claude deben ayudar al creador a entender el proyecto, no solo copiar y pegar código.

### Motivo

Uno de los objetivos principales es aprender desarrollo web, automatización, backend básico, frontend y uso profesional de IA.

### Resultado esperado

Las explicaciones deben incluir:

- Problema.
- Causa.
- Solución.
- Resultado esperado.
- Archivos a tocar.
- Cómo probar.
- Riesgos.
- Criterios de aceptación.
- Qué se aprende.

---

## 2026-05-11 - Uso profesional de IA

### Decisión

La IA debe usarse como asistente de construcción, documentación, análisis y mejora del proyecto, no como generador aleatorio de código.

### Motivo

El objetivo es desarrollar una forma de trabajo más profesional, clara y reutilizable.

Flow Experience debe poder convertirse en una base para proyectos futuros y posibles clientes.

### Resultado esperado

Cada prompt o interacción con Claude debe partir del contexto del proyecto y respetar:

- CLAUDE.md.
- docs/contexto-maestro.md.
- docs/roadmap.md.
- docs/decisiones.md.

---

## 2026-05-11 - Preparación para portfolio y venta futura

### Decisión

Flow Experience debe prepararse para ser mostrado profesionalmente y, a futuro, poder venderse o adaptarse a clientes.

### Motivo

El proyecto conecta con el objetivo del creador de trabajar con herramientas digitales, automatización, IA y soluciones web.

### Resultado esperado

El proyecto debe poder explicar claramente:

- Qué problema resuelve.
- Para quién sirve.
- Qué funcionalidades tiene.
- Qué tecnologías usa.
- Qué automatizaciones permite.
- Qué valor aporta a un negocio.
- Qué rol tuvo el creador.
- Cómo podría adaptarse a otro cliente.

---

## 2026-05-11 - Frase guía del proyecto

### Decisión

La frase guía del proyecto será:

“Flow Experience no es solo una web para reservar turnos. Es un sistema para ordenar reservas, reducir trabajo manual y convertir la gestión de turnos en una experiencia más profesional.”

### Motivo

Esta frase resume el objetivo funcional, comercial y de portfolio del proyecto.

### Resultado esperado

Todas las mejoras futuras deben alinearse con esta idea.