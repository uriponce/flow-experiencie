const express = require('express');
const router = express.Router();

const { leerTurnos, guardarTurnos } = require('../utils/storage');
const {
  requireAdmin,
  generarToken,
  validarCredenciales,
} = require('../middleware/auth');
const { ESTADOS_VALIDOS, estadoEfectivo } = require('../utils/turnoLogic');
const { obtenerHistorialCliente } = require('../utils/clienteLogic');

router.post('/login', (req, res) => {
  const { usuario, password } = req.body || {};
  if (!validarCredenciales(usuario, password)) {
    return res.status(401).json({ error: 'Credenciales incorrectas' });
  }
  // TODO: migrar a JWT firmado en Fase 2 de seguridad
  return res.json({ token: generarToken(usuario, password) });
});

router.get('/turnos', requireAdmin, (req, res) => {
  const { fecha, estado, servicioId, recursoId, q } = req.query;
  let turnos = leerTurnos();

  if (fecha) turnos = turnos.filter((t) => t.fecha === fecha);
  if (estado) {
    turnos = turnos.filter((t) => estadoEfectivo(t.estado) === estado);
  }
  if (servicioId) turnos = turnos.filter((t) => t.servicioId === servicioId);
  if (recursoId) turnos = turnos.filter((t) => t.recursoId === recursoId);
  if (q) {
    const needle = q.toLowerCase();
    turnos = turnos.filter((t) =>
      [t.nombre, t.email, t.telefono, t.codigo_reserva, t.id]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(needle))
    );
  }

  turnos.sort((a, b) =>
    a.fecha === b.fecha ? a.hora.localeCompare(b.hora) : a.fecha.localeCompare(b.fecha)
  );

  // Enriquecer salida con estado efectivo (para que el frontend no tenga que mapear)
  const enriquecidos = turnos.map((t) => ({ ...t, estadoEfectivo: estadoEfectivo(t.estado) }));

  res.json({ total: enriquecidos.length, turnos: enriquecidos });
});

router.get('/turnos/:id', requireAdmin, (req, res) => {
  const turnos = leerTurnos();
  const turno = turnos.find((t) => t.id === req.params.id);
  if (!turno) return res.status(404).json({ error: 'Turno no encontrado' });

  const historial = obtenerHistorialCliente(turnos, {
    telefono: turno.telefono,
    email: turno.email,
  });

  res.json({
    turno: { ...turno, estadoEfectivo: estadoEfectivo(turno.estado) },
    historial,
  });
});

router.get('/resumen', requireAdmin, (req, res) => {
  const turnos = leerTurnos();
  const hoyISO = new Date().toISOString().slice(0, 10);

  const cuenta = (filtro) => turnos.filter(filtro).length;

  res.json({
    total: turnos.length,
    hoy: cuenta((t) => t.fecha === hoyISO),
    pendientes: cuenta((t) => estadoEfectivo(t.estado) === 'pendiente'),
    confirmadas: cuenta((t) => estadoEfectivo(t.estado) === 'confirmado'),
    canceladas: cuenta((t) => ['cancelado', 'cancelado_por_admin', 'cancelado_por_cliente'].includes(estadoEfectivo(t.estado))),
    completadas: cuenta((t) => estadoEfectivo(t.estado) === 'completado'),
    noAsistio: cuenta((t) => estadoEfectivo(t.estado) === 'no_asistio'),
  });
});

function actualizarEstadoTurno(req, res) {
  const { id } = req.params;
  const { estado } = req.body || {};

  if (!ESTADOS_VALIDOS.includes(estado)) {
    return res.status(400).json({ error: 'Estado inválido' });
  }

  const turnos = leerTurnos();
  const idx = turnos.findIndex((t) => t.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Turno no encontrado' });
  }

  turnos[idx].estado = estado;
  turnos[idx].actualizadoEn = new Date().toISOString();
  guardarTurnos(turnos);

  res.json({ ok: true, turno: { ...turnos[idx], estadoEfectivo: estadoEfectivo(turnos[idx].estado) } });
}

router.patch('/turnos/:id', requireAdmin, actualizarEstadoTurno);
// Alias semántico para integraciones externas
router.patch('/turnos/:id/estado', requireAdmin, actualizarEstadoTurno);

router.delete('/turnos/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const turnos = leerTurnos();
  const idx = turnos.findIndex((t) => t.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Turno no encontrado' });
  }
  const eliminado = turnos.splice(idx, 1)[0];
  guardarTurnos(turnos);
  res.json({ ok: true, eliminado });
});

module.exports = router;
