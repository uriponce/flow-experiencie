# Roadmap - Flow Experience



## Objetivo del roadmap



Este roadmap organiza la evolución de Flow Experience por fases.



La idea es evitar hacer todo de golpe, cuidar lo que ya funciona y avanzar de forma ordenada hacia un sistema de turnos más profesional, vendible y presentable en portfolio.



---



## Fase 0 - Orden y documentación del proyecto



### Objetivo



Dejar el proyecto preparado para trabajar con claridad, evitar pérdida de contexto y mejorar el trabajo con Claude Code.



### Tareas



- Crear `CLAUDE.md`.

- Crear carpeta `docs`.

- Crear `contexto-maestro.md`.

- Crear `roadmap.md`.

- Crear `decisiones.md`.

- Revisar estructura actual del proyecto.

- Confirmar existencia de `backend`.

- Confirmar existencia de `frontend`.

- Confirmar existencia de carpeta `Referencias`.

- Confirmar qué funcionalidades ya existen.

- Confirmar qué partes no se deben romper.



### Resultado esperado



El proyecto queda documentado y listo para seguir trabajando sin que Claude pierda contexto o modifique cosas sensibles sin criterio.



### Criterios de aceptación



- Existe `CLAUDE.md` en la raíz.

- Existe carpeta `docs`.

- Los documentos principales están creados.

- Claude puede entender qué es Flow Experience antes de tocar código.

- Quedan claras las reglas inquebrantables del proyecto.



---



## Fase 1 - Auditoría del estado actual



### Objetivo



Entender exactamente qué tiene Flow Experience hoy antes de rediseñar, refactorizar o agregar nuevas funcionalidades.



### Tareas



- Revisar estructura de carpetas.

- Revisar archivos principales del frontend.

- Revisar archivos principales del backend.

- Revisar `server.js`.

- Revisar rutas públicas de turnos.

- Revisar rutas de admin.

- Revisar webhook.

- Revisar `turnos.json`.

- Revisar `config.json`.

- Revisar lógica de disponibilidad.

- Revisar estados de turnos.

- Revisar autenticación admin.

- Revisar diseño actual.

- Revisar referencias visuales.

- Detectar problemas de UX.

- Detectar problemas de estructura.

- Detectar riesgos antes de tocar código.



### Resultado esperado



Tener un diagnóstico claro del proyecto actual.



### Criterios de aceptación



- Se sabe qué funciona.

- Se sabe qué está incompleto.

- Se sabe qué archivos son sensibles.

- Se sabe qué puede modificarse sin romper.

- Se identifican prioridades reales.



---



## Fase 2 - Consolidación funcional



### Objetivo



Asegurar que el sistema de turnos funcione correctamente antes de avanzar con mejoras visuales o integraciones.



### Tareas



- Validar creación de turnos.

- Validar disponibilidad.

- Validar estados.

- Validar cancelación.

- Validar completar turno.

- Validar login admin.

- Validar listado admin.

- Validar persistencia en JSON.

- Validar reservas legacy.

- Validar alias `reservado` como `pendiente` en lectura.

- Validar que no se reescriban datos legacy innecesariamente.

- Validar generación de código de reserva si ya existe.

- Revisar mensajes de error.



### Resultado esperado



El sistema queda estable en sus funciones principales.



### Criterios de aceptación



- Se puede crear una reserva.

- Se puede ver en admin.

- Se puede cancelar.

- Se puede completar.

- Los estados se interpretan correctamente.

- Las reservas legacy no rompen el sistema.

- No hay errores graves en consola o terminal.



---



## Fase 3 - Rediseño visual principal



### Objetivo



Mejorar la estética general de Flow Experience para que se vea como un producto digital moderno, cálido, profesional y adaptable.



### Tareas



- Revisar referencias visuales.

- Definir dirección visual.

- Mejorar pantalla inicial.

- Mejorar flujo de reserva.

- Mejorar cards de servicios.

- Mejorar selección de fecha y hora.

- Mejorar estados visuales.

- Mejorar navegación.

- Mejorar footer o información final.

- Mejorar componentes decorativos sin desordenar la interfaz.

- Mejorar panel administrativo.

- Mejorar tipografías.

- Mejorar colores.

- Mejorar espaciados.

- Mejorar diseño responsive.



### Resultado esperado



Flow Experience se ve más profesional, consistente y presentable.



### Criterios de aceptación



- La app se ve moderna.

- La experiencia sigue siendo clara.

- No se rompió el flujo de reserva.

- No se rompió el panel admin.

- La estética acompaña la funcionalidad.

- Las referencias visuales se usaron con criterio.

- El proyecto queda más fuerte para portfolio.



---



## Fase 4 - Mejora de experiencia de usuario



### Objetivo



Hacer que reservar un turno sea simple, claro y confiable para el cliente.



### Tareas



- Mejorar microcopy.

- Mejorar feedback visual.

- Agregar estados de carga si aplica.

- Agregar estados vacíos.

- Mejorar mensajes de confirmación.

- Mejorar mensajes de error.

- Mejorar claridad del paso actual.

- Mejorar selección de servicio.

- Mejorar selección de recurso/profesional.

- Mejorar selección de horario.

- Mostrar resumen antes de confirmar.

- Mostrar confirmación final clara.

- Mostrar código de reserva de forma visible.



### Resultado esperado



El usuario entiende en todo momento qué está haciendo y cómo confirmar su turno.



### Criterios de aceptación



- El flujo se entiende sin explicación externa.

- El usuario sabe qué servicio eligió.

- El usuario sabe qué día y horario eligió.

- El usuario recibe confirmación clara.

- Los errores se entienden.

- El sistema transmite confianza.



---



## Fase 5 - Mejora del panel administrativo



### Objetivo



Hacer que el panel admin sea útil para operar turnos de forma real.



### Tareas



- Mejorar listado de turnos.

- Mejorar filtros por estado.

- Mejorar visualización por fecha.

- Mejorar acciones de cancelar y completar.

- Mostrar datos importantes del cliente.

- Mostrar servicio.

- Mostrar recurso/profesional si aplica.

- Mostrar código de reserva.

- Diferenciar estados visualmente.

- Mejorar responsive del panel.

- Evitar saturación visual.

- Agregar mensajes de confirmación para acciones sensibles si aplica.



### Resultado esperado



El administrador puede gestionar turnos con claridad y rapidez.



### Criterios de aceptación



- Se identifican turnos pendientes.

- Se identifican turnos completados.

- Se identifican turnos cancelados.

- Las acciones son claras.

- Los datos importantes están visibles.

- El panel se siente usable, no solo funcional.



---



## Fase 6 - Webhook e integraciones



### Objetivo



Preparar Flow Experience para conectarse con automatizaciones externas sin romper compatibilidad.



### Tareas



- Revisar endpoint de webhook.

- Revisar payload actual.

- Mantener formato `{ evento, turno }`.

- Confirmar campos existentes.

- Agregar campos nuevos de forma compatible si hace falta.

- Preparar integración con Make.

- Preparar flujo hacia Google Sheets.

- Preparar flujo hacia WhatsApp.

- Preparar flujo hacia Gmail.

- Preparar flujo hacia Google Calendar.

- Documentar payload.

- Documentar ejemplos de uso.



### Resultado esperado



El sistema queda preparado para disparar automatizaciones cuando se crea una reserva.



### Criterios de aceptación



- El webhook funciona.

- El payload mantiene compatibilidad.

- No se rompen flujos existentes o futuros.

- Make puede recibir el evento.

- Los campos importantes están disponibles.

- El comportamiento queda documentado.



---



## Fase 7 - Automatizaciones



### Objetivo



Construir flujos automáticos que reduzcan trabajo manual del negocio.



### Tareas



- Enviar nueva reserva a Google Sheets.

- Enviar confirmación por WhatsApp.

- Enviar recordatorio antes del turno.

- Marcar recordatorio enviado.

- Enviar email de confirmación si aplica.

- Crear evento en Google Calendar si aplica.

- Notificar al administrador.

- Registrar estado de automatización.

- Evitar mensajes duplicados.

- Documentar flujos.



### Resultado esperado



Flow Experience se conecta con herramientas externas y empieza a funcionar como un sistema operativo para reservas.



### Criterios de aceptación



- Una reserva puede registrarse automáticamente en Sheets.

- Se puede enviar una confirmación.

- Se puede enviar un recordatorio.

- Se evitan duplicados.

- Los datos llegan ordenados.

- El flujo puede explicarse a un cliente.



---



## Fase 8 - Configuración por negocio



### Objetivo



Hacer que Flow Experience sea más adaptable a distintos clientes o rubros.



### Tareas



- Mejorar configuración de servicios.

- Mejorar configuración de recursos/profesionales.

- Mejorar configuración de horarios.

- Permitir textos editables.

- Permitir datos del negocio.

- Permitir personalización visual básica.

- Evaluar marca, logo, colores y tono.

- Preparar estructura para distintos rubros.

- Evitar hardcodear datos del negocio.



### Resultado esperado



El sistema puede adaptarse más fácilmente a distintos negocios.



### Criterios de aceptación



- Los servicios no dependen de código rígido.

- Los horarios pueden configurarse.

- Los recursos pueden ser opcionales.

- El sistema puede explicar cómo adaptarse a otro cliente.

- La personalización no rompe la lógica.



---



## Fase 9 - Preparación para portfolio



### Objetivo



Preparar Flow Experience para mostrarlo profesionalmente.



### Tareas



- Mejorar README.

- Agregar descripción clara del proyecto.

- Explicar problema y solución.

- Explicar stack técnico.

- Explicar funcionalidades.

- Explicar rol del creador.

- Explicar automatizaciones posibles.

- Agregar capturas.

- Agregar demo o video si es posible.

- Preparar texto para LinkedIn.

- Preparar texto para Upwork.

- Preparar texto para CV.

- Revisar diseño final.

- Revisar errores antes de mostrar.



### Resultado esperado



Flow Experience puede presentarse como proyecto real en perfiles digitales.



### Criterios de aceptación



- El README es claro.

- El proyecto tiene explicación vendible.

- Se entiende qué problema resuelve.

- Se entiende qué tecnologías usa.

- Se entiende qué automatizaciones permite.

- Hay capturas o demo.

- El proyecto puede compartirse en portfolio, CV o LinkedIn.



---



## Fase 10 - Deploy



### Objetivo



Publicar Flow Experience para que pueda probarse desde un link.



### Tareas



- Revisar variables de entorno.

- Revisar datos sensibles.

- Revisar dependencias.

- Elegir plataforma de deploy.

- Deploy frontend.

- Deploy backend.

- Probar endpoints.

- Probar flujo de reserva.

- Probar panel admin.

- Probar responsive.

- Probar webhook si aplica.

- Agregar link al README y portfolio.



### Resultado esperado



Flow Experience queda accesible públicamente y puede mostrarse a terceros.



### Criterios de aceptación



- La app abre desde un link.

- El flujo de reserva funciona.

- El panel admin funciona.

- No hay errores graves.

- No hay claves sensibles expuestas.

- El diseño se ve bien en desktop y mobile.

- El link puede compartirse profesionalmente.



---



## Prioridad actual



La prioridad actual es avanzar en este orden:



1\. Documentación base.

2\. Auditoría del estado actual.

3\. Consolidación funcional.

4\. Rediseño visual.

5\. Mejora de UX.

6\. Preparación para portfolio.

7\. Automatizaciones.

8\. Deploy.



No avanzar con integraciones complejas antes de confirmar que la base funcional y visual está sólida.

