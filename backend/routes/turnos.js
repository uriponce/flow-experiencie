const express = require('express');
const router = express.Router();

const { leerTurnos, guardarTurnos, leerConfig } = require('../utils/storage');
const {
  obtenerDisponibilidad,
  esSlotValido,
  validarServicioRecurso,
  generarId,
  generarCodigoReserva,
} = require('../utils/turnoLogic');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TEL_RE = /^[\d+\-\s()]{6,20}$/;

router.get('/disponibilidad', (req, res) => {
  const { fecha, servicioId, recursoId } = req.query;
  if (!fecha || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    return res.status(400).json({ error: 'Formato de fecha inválido (YYYY-MM-DD)' });
  }

  const turnos = leerTurnos();
  const slots = obtenerDisponibilidad(fecha, turnos, { servicioId, recursoId });
  res.json({ fecha, servicioId: servicioId || null, recursoId: recursoId || null, slots });
});

router.post('/', async (req, res) => {
  const {
    nombre, email, telefono, fecha, hora, notas,
    servicioId, recursoId, personas, ocasion,
  } = req.body || {};

  if (!nombre || nombre.trim().length < 2) {
    return res.status(400).json({ error: 'Nombre inválido' });
  }
  if (!email || !EMAIL_RE.test(email)) {
    return res.status(400).json({ error: 'Email inválido' });
  }
  if (!telefono || !TEL_RE.test(telefono)) {
    return res.status(400).json({ error: 'Teléfono inválido' });
  }
  if (!fecha || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    return res.status(400).json({ error: 'Fecha inválida' });
  }
  if (!hora || !/^\d{2}:\d{2}$/.test(hora)) {
    return res.status(400).json({ error: 'Hora inválida' });
  }

  const validacion = validarServicioRecurso(servicioId, recursoId);
  if (!validacion.ok) {
    return res.status(400).json({ error: validacion.error });
  }
  const { servicio, recurso } = validacion;

  const hoy = new Date();
  const fechaTurno = new Date(`${fecha}T${hora}:00`);
  if (fechaTurno < hoy) {
    return res.status(400).json({ error: 'No se puede reservar en el pasado' });
  }

  if (!esSlotValido(fecha, hora)) {
    return res.status(400).json({ error: 'Horario fuera de la agenda' });
  }

  const turnos = leerTurnos();

  // Verificación de disponibilidad considerando duración del servicio y recurso
  const slots = obtenerDisponibilidad(fecha, turnos, { servicioId, recursoId: recurso?.id });
  const slotElegido = slots.find((s) => s.hora === hora);
  if (!slotElegido || !slotElegido.disponible) {
    return res.status(409).json({ error: 'Ese horario ya no está disponible' });
  }

  const ahora = new Date().toISOString();
  const nuevoTurno = {
    id: generarId(),
    codigo_reserva: generarCodigoReserva(),
    nombre: nombre.trim(),
    email: email.trim().toLowerCase(),
    telefono: telefono.trim(),
    fecha,
    hora,
    notas: (notas || '').toString().slice(0, 300),
    estado: 'pendiente',
    servicioId: servicio.id,
    servicio_nombre: servicio.nombre,
    recursoId: recurso ? recurso.id : null,
    recurso_nombre: recurso ? recurso.nombre : null,
    duracion: servicio.duracion,
    personas: Number.isInteger(personas) ? personas : (parseInt(personas, 10) || null),
    ocasion: (ocasion || '').toString().slice(0, 120) || null,
    creadoEn: ahora,
  };

  turnos.push(nuevoTurno);
  guardarTurnos(turnos);

  // Webhook saliente (Make / Zapier). Mantenemos shape original + campos nuevos dentro de turno.
  const { urlExterna } = leerConfig().webhook || {};
  if (urlExterna) {
    const payload = {
      evento: 'reserva.creada',
      turno: {
        // Campos originales (compatibilidad Make)
        id: nuevoTurno.id,
        nombre: nuevoTurno.nombre,
        email: nuevoTurno.email,
        telefono: nuevoTurno.telefono,
        fecha: nuevoTurno.fecha,
        hora: nuevoTurno.hora,
        notas: nuevoTurno.notas,
        estado: nuevoTurno.estado,
        creadoEn: nuevoTurno.creadoEn,
        // Campos nuevos
        codigo_reserva: nuevoTurno.codigo_reserva,
        servicio_id: nuevoTurno.servicioId,
        servicio_nombre: nuevoTurno.servicio_nombre,
        recurso_id: nuevoTurno.recursoId,
        recurso_nombre: nuevoTurno.recurso_nombre,
        duracion: nuevoTurno.duracion,
        personas: nuevoTurno.personas,
        ocasion: nuevoTurno.ocasion,
      },
    };
    fetch(urlExterna, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch((err) => console.error('Webhook externo falló:', err.message));
  }

  res.status(201).json({ ok: true, turno: nuevoTurno });
});

module.exports = router;
