# Flow Experience ✦

**Reservas para experiencias memorables.**

Aplicación web de reservas para negocios que venden experiencias, servicios o actividades con horario: cafés temáticos, barberías, centros de estética, gimnasios, consultorios, talleres, restaurantes, eventos privados y más.

- **Frontend**: HTML + CSS + JavaScript vanilla (sin frameworks)
- **Backend**: Node.js + Express
- **Persistencia**: archivos JSON locales (interfaz desacoplada para futura migración a SQLite/Postgres/Supabase)
- **Integración nativa** con Make / Zapier / WhatsApp vía webhook saliente

---

## Cómo correrlo

Requisitos: **Node.js 18+** (incluye `fetch` nativo).

```bash
cd backend
npm install
npm start
```

Después abrí en el navegador:

- **Cliente** → http://localhost:3001/
- **Admin**   → http://localhost:3001/admin.html

Credenciales por defecto del admin (editables en `backend/data/config.json`):

```
usuario:  admin
password: admin123
```

---

## Estructura del proyecto

```
backend/
  server.js                 # Express + sirve frontend estático + monta routers
  data/
    config.json             # Negocio, branding, mensajes, horarios, admin, webhook
    servicios.json          # Catálogo de experiencias / servicios
    recursos.json           # Espacios / mesas / anfitriones reservables
    turnos.json             # "Base de datos" de reservas
  routes/
    config.js               # GET /api/config · /api/servicios · /api/recursos
    turnos.js               # GET disponibilidad · POST reserva (público)
    admin.js                # CRUD reservas + resumen + detalle (auth)
    webhook.js              # Endpoint entrante para Make / Zapier
  utils/
    storage.js              # Capa de persistencia JSON (interfaz aislada)
    turnoLogic.js           # Slots, disponibilidad por servicio/recurso, estados, código
    clienteLogic.js         # Identificación de clientes e historial
  middleware/
    auth.js                 # Auth simple por token base64 (TODO: migrar a JWT)

frontend/
  index.html                # Flujo de reserva (7 pantallas)
  admin.html                # Centro de gestión
  css/styles.css            # Identidad visual cálida / boutique
  js/cliente.js             # State machine del flujo de reserva
  js/admin.js               # Panel admin + filtros + modal detalle
```

---

## Flujo de reserva (cliente)

7 pantallas con animación, indicador de progreso y botones Atrás / Continuar:

1. **Bienvenida** — copy cálido con CTA "Comenzar reserva"
2. **Experiencia** — grid de servicios con emoji, descripción, duración, capacidad y precio
3. **Espacio** — recursos disponibles para esa experiencia (se omite si `requiereRecurso: false`)
4. **Fecha** — selector con mínimo en hoy
5. **Horario** — slots disponibles considerando duración del servicio + recurso elegido
6. **Tus datos** — formulario con resumen de la experiencia + campos opcionales (personas, ocasión, notas)
7. **Confirmación** — ticket visual con código de reserva + aviso de WhatsApp

---

## Servicios y recursos

### Servicios (`backend/data/servicios.json`)

```json
{
  "id": "exp-merienda",
  "nombre": "Merienda temática",
  "descripcion": "Una experiencia especial para compartir algo dulce.",
  "duracion": 90,
  "precio": 12000,
  "capacidad": 4,
  "requiereRecurso": true,
  "emoji": "🍰",
  "activo": true
}
```

- `requiereRecurso: false` → el cliente salta el paso de elegir espacio (ej: gift cards).
- `precio: null` → se muestra "A consultar".

### Recursos (`backend/data/recursos.json`)

Pueden representar **espacios, sectores, mesas, salas, anfitriones, profesionales o entrenadores**:

```json
{
  "id": "salon-principal",
  "nombre": "Salón principal",
  "tipo": "espacio",
  "descripcion": "Ambiente principal con decoración cálida.",
  "servicios_asociados": ["exp-merienda", "mesa-dos"],
  "emoji": "🏛️",
  "activo": true
}
```

- `servicios_asociados: []` → recurso disponible para todos los servicios.

---

## Lógica de disponibilidad

Un slot está disponible cuando **todos** los slots base que cubre la `duracion` del servicio están libres en el `recurso` elegido.

**Estados que bloquean disponibilidad:**
- `pendiente`, `confirmado`, `completado`, `recordatorio_enviado`
- `reservado` (alias legacy compatible — se trata como `pendiente` en lectura)

**Estados que NO bloquean (el horario vuelve a estar disponible):**
- `cancelado`, `cancelado_por_admin`, `cancelado_por_cliente`, `no_asistio`

Las reservas legacy (`recursoId: null`) bloquean para todos los recursos por seguridad.

---

## Estados de reserva

Una reserva se crea como `pendiente`. El admin (o el flujo de WhatsApp vía Make) puede transicionar a:

| Estado                      | Bloquea | Significado |
|-----------------------------|---------|-------------|
| `pendiente`                 | sí      | Esperando confirmación |
| `confirmado`                | sí      | Cliente confirmó (típicamente por WhatsApp) |
| `completado`                | sí      | El cliente vivió la experiencia |
| `cancelado`                 | no      | Cancelada (libera el horario) |
| `cancelado_por_admin`       | no      | Cancelada por el negocio |
| `cancelado_por_cliente`     | no      | Cancelada por el cliente desde flujo externo |
| `recordatorio_enviado`      | sí      | Listo para futuras automatizaciones |
| `no_asistio`                | no      | Histórico, no bloquea |

---

## API · endpoints disponibles

### Públicos

| Método | Path | Descripción |
|--------|------|-------------|
| GET | `/api/config` | Branding, horarios y mensajes (sin secrets) |
| GET | `/api/servicios` | Servicios activos |
| GET | `/api/recursos?servicioId=...` | Recursos activos (filtrable por servicio) |
| GET | `/api/turnos/disponibilidad?fecha=YYYY-MM-DD&servicioId=...&recursoId=...` | Slots y disponibilidad |
| POST | `/api/turnos` | Crear reserva |
| GET | `/api/health` | Health check |

### Admin (header `X-Admin-Token`)

| Método | Path | Descripción |
|--------|------|-------------|
| POST   | `/api/admin/login` | Devuelve token base64 |
| GET    | `/api/admin/resumen` | Cards: hoy, pendientes, confirmadas, canceladas, completadas |
| GET    | `/api/admin/turnos?fecha&estado&servicioId&recursoId&q` | Listado filtrado/buscado |
| GET    | `/api/admin/turnos/:id` | Detalle + historial del cliente |
| PATCH  | `/api/admin/turnos/:id` | Actualizar estado |
| PATCH  | `/api/admin/turnos/:id/estado` | Alias semántico |
| DELETE | `/api/admin/turnos/:id` | Eliminar definitivamente |

### Webhook (entrante)

| Método | Path | Descripción |
|--------|------|-------------|
| POST | `/webhook/reserva` | Echo (preparado para crear/cancelar desde Make) |
| GET  | `/webhook/turnos`  | Export completo |

---

## Reservar desde la API (ejemplo)

```bash
curl -X POST http://localhost:3001/api/turnos \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Ana Pérez",
    "email": "ana@example.com",
    "telefono": "+54 11 5555-1234",
    "fecha": "2026-05-04",
    "hora": "10:30",
    "servicioId": "exp-merienda",
    "recursoId": "salon-principal",
    "personas": 2,
    "ocasion": "Aniversario"
  }'
```

---

## Integración con Make / WhatsApp

Configurá la URL de Make en `backend/data/config.json`:

```json
"webhook": {
  "urlExterna": "https://hook.eu1.make.com/XXXXX"
}
```

Al crear una reserva, el backend hace `POST` con este payload (campos viejos preservados para no romper escenarios existentes):

```json
{
  "evento": "reserva.creada",
  "turno": {
    "id": "T-MOLOJ49C-IYT2V",
    "nombre": "Ana Pérez",
    "email": "ana@example.com",
    "telefono": "+54 11 5555-1234",
    "fecha": "2026-05-04",
    "hora": "10:30",
    "notas": "",
    "estado": "pendiente",
    "creadoEn": "2026-04-30T16:09:38.640Z",
    "codigo_reserva": "FX-22EUK",
    "servicio_id": "exp-merienda",
    "servicio_nombre": "Merienda temática",
    "recurso_id": "salon-principal",
    "recurso_nombre": "Salón principal",
    "duracion": 90,
    "personas": 2,
    "ocasion": "Aniversario"
  }
}
```

**Flujo recomendado en Make:**
1. Webhook recibe `reserva.creada` → graba en Google Sheets.
2. WhatsApp Cloud API envía mensaje al cliente con el `codigo_reserva` y pregunta SI/NO.
3. Cuando el cliente responde, Make hace `PATCH /api/admin/turnos/:id/estado` con `{"estado": "confirmado"}` o `{"estado": "cancelado_por_cliente"}` usando el header `X-Admin-Token`.

---

## Configuración del negocio (`backend/data/config.json`)

```json
{
  "negocio": {
    "nombre": "Flow Experience",
    "subtitulo": "Reservas para experiencias memorables",
    "descripcion": "Elegí tu experiencia, reservá tu horario y confirmá tu visita.",
    "zonaHoraria": "America/Argentina/Buenos_Aires",
    "moneda": "ARS",
    "whatsapp": "+54 9 11 0000-0000"
  },
  "branding": {
    "colorPrimario": "#c97b50",
    "colorSecundario": "#f5e6d3",
    "colorAcento": "#3a5a40",
    "tagline": "Donde cada visita se siente como una experiencia"
  },
  "horarios": {
    "horaInicio": "09:00",
    "horaFin": "18:00",
    "duracionTurnoMin": 30,
    "diasLaborales": [1, 2, 3, 4, 5, 6]
  },
  "mensajes": {
    "bienvenida_titulo": "...",
    "bienvenida_subtitulo": "...",
    "bienvenida_cta": "...",
    "confirmacion_whatsapp": "..."
  },
  "admin": { "usuario": "admin", "password": "admin123" },
  "webhook": { "urlExterna": "" }
}
```

`diasLaborales`: 0 = domingo, 1 = lunes, …, 6 = sábado.

El frontend lee `branding.colorPrimario`, `branding.colorSecundario` y `branding.colorAcento` para repintar la UI dinámicamente.

---

## Próximos pasos sugeridos (Fase 2)

- **DB real**: migrar `utils/storage.js` a SQLite (sin tocar el resto).
- **Auth segura**: reemplazar token base64 por JWT firmado (TODO marcado en `routes/admin.js`).
- **Panel de configuración visual**: editar `config.json`, servicios y recursos desde la UI admin.
- **Multi-tenant**: que `config.json` viva por negocio (subdominio o `?biz=`).
- **Recordatorios automáticos**: cron que dispare webhook N horas antes (estado `recordatorio_enviado` ya está reservado).
- **Variables de entorno**: mover credenciales de admin y webhook URL a `.env`.
- **Tests con `node:test`**: cobertura mínima en `turnoLogic.js` (disponibilidad, doble reserva, alias legacy).
