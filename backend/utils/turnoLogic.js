const { leerConfig, leerServicios, leerRecursos } = require('./storage');

// Estados que bloquean disponibilidad (no incluye 'cancelado' ni 'no_asistio')
const ESTADOS_BLOQUEAN = new Set([
  'pendiente',
  'reservado', // alias legacy: equivale a pendiente
  'confirmado',
  'completado',
  'recordatorio_enviado',
]);

const ESTADOS_VALIDOS = [
  'pendiente',
  'confirmado',
  'cancelado',
  'completado',
  'recordatorio_enviado',
  'no_asistio',
  'cancelado_por_admin',
  'cancelado_por_cliente',
];

// Estado legacy: 'reservado' se trata como 'pendiente' en lectura, sin reescribir el JSON.
function estadoEfectivo(estado) {
  if (estado === 'reservado') return 'pendiente';
  return estado || 'pendiente';
}

function pad(n) {
  return n.toString().padStart(2, '0');
}

function minutosDesdeHora(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function horaDesdeMinutos(min) {
  return `${pad(Math.floor(min / 60))}:${pad(min % 60)}`;
}

function generarSlotsDelDia(fechaISO) {
  const config = leerConfig();
  const { horaInicio, horaFin, duracionTurnoMin, diasLaborales } = config.horarios;

  const fecha = new Date(`${fechaISO}T00:00:00`);
  if (Number.isNaN(fecha.getTime())) return [];

  const dia = fecha.getDay();
  if (!diasLaborales.includes(dia)) return [];

  const slots = [];
  const inicio = minutosDesdeHora(horaInicio);
  const fin = minutosDesdeHora(horaFin);

  for (let m = inicio; m + duracionTurnoMin <= fin; m += duracionTurnoMin) {
    slots.push(horaDesdeMinutos(m));
  }
  return slots;
}

/**
 * Devuelve disponibilidad considerando: servicio (duración), recurso, estado.
 * Una reserva con estado bloqueante ocupa todos los slots dentro de [hora, hora + duracion).
 *
 * @param {string} fechaISO YYYY-MM-DD
 * @param {Array} turnos lista completa de turnos
 * @param {object} opts { servicioId?, recursoId? }
 */
function obtenerDisponibilidad(fechaISO, turnos, opts = {}) {
  const { servicioId, recursoId } = opts;
  const slots = generarSlotsDelDia(fechaISO);
  if (slots.length === 0) return [];

  const config = leerConfig();
  const intervalo = config.horarios.duracionTurnoMin;

  // Duración en minutos del servicio elegido (si hay), o duración base del slot
  let duracionServicio = intervalo;
  if (servicioId) {
    const servicio = leerServicios().find((s) => s.id === servicioId);
    if (servicio && servicio.duracion) duracionServicio = servicio.duracion;
  }

  // Slots ocupados: cada turno bloqueante marca todos los slots que cubre
  const bloqueados = new Set();
  turnos
    .filter((t) => t.fecha === fechaISO && ESTADOS_BLOQUEAN.has(t.estado))
    .filter((t) => {
      // Si filtramos por recurso: sólo bloquean los que comparten recurso
      // Las reservas legacy (recursoId null) bloquean para todos los recursos por seguridad
      if (!recursoId) return true;
      if (!t.recursoId) return true;
      return t.recursoId === recursoId;
    })
    .forEach((t) => {
      const dur = obtenerDuracionTurno(t);
      const inicio = minutosDesdeHora(t.hora);
      for (let m = inicio; m < inicio + dur; m += intervalo) {
        bloqueados.add(horaDesdeMinutos(m));
      }
    });

  // Para cada slot, está disponible sólo si TODOS los slots requeridos por el servicio están libres
  const finJornada = minutosDesdeHora(config.horarios.horaFin);
  return slots.map((hora) => {
    const inicio = minutosDesdeHora(hora);
    const fin = inicio + duracionServicio;
    let disponible = fin <= finJornada;
    for (let m = inicio; m < fin && disponible; m += intervalo) {
      if (bloqueados.has(horaDesdeMinutos(m))) disponible = false;
    }
    return { hora, disponible };
  });
}

function obtenerDuracionTurno(turno) {
  const config = leerConfig();
  const intervalo = config.horarios.duracionTurnoMin;
  if (!turno.servicioId) return intervalo;
  const servicio = leerServicios().find((s) => s.id === turno.servicioId);
  return (servicio && servicio.duracion) || intervalo;
}

function esSlotValido(fechaISO, hora) {
  const slots = generarSlotsDelDia(fechaISO);
  return slots.includes(hora);
}

/**
 * Verifica que un servicio y recurso sean compatibles entre sí y estén activos.
 * Devuelve { ok: true, servicio, recurso } o { ok: false, error }.
 * recursoId puede ser null si servicio.requiereRecurso === false.
 */
function validarServicioRecurso(servicioId, recursoId) {
  if (!servicioId) return { ok: false, error: 'Servicio requerido' };

  const servicio = leerServicios().find((s) => s.id === servicioId && s.activo);
  if (!servicio) return { ok: false, error: 'Servicio inválido o inactivo' };

  if (!servicio.requiereRecurso) {
    return { ok: true, servicio, recurso: null };
  }

  if (!recursoId) return { ok: false, error: 'Este servicio requiere elegir un espacio o anfitrión' };

  const recurso = leerRecursos().find((r) => r.id === recursoId && r.activo);
  if (!recurso) return { ok: false, error: 'Recurso inválido o inactivo' };

  if (recurso.servicios_asociados && recurso.servicios_asociados.length > 0) {
    if (!recurso.servicios_asociados.includes(servicioId)) {
      return { ok: false, error: 'El recurso no está disponible para este servicio' };
    }
  }

  return { ok: true, servicio, recurso };
}

function generarId() {
  return (
    'T-' +
    Date.now().toString(36).toUpperCase() +
    '-' +
    Math.random().toString(36).slice(2, 7).toUpperCase()
  );
}

// Código corto, legible y compartible: FX-XXXXX (5 chars, sin caracteres ambiguos)
function generarCodigoReserva() {
  const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let codigo = 'FX-';
  for (let i = 0; i < 5; i++) {
    codigo += ALFABETO[Math.floor(Math.random() * ALFABETO.length)];
  }
  return codigo;
}

module.exports = {
  generarSlotsDelDia,
  obtenerDisponibilidad,
  esSlotValido,
  validarServicioRecurso,
  obtenerDuracionTurno,
  estadoEfectivo,
  generarId,
  generarCodigoReserva,
  ESTADOS_VALIDOS,
  ESTADOS_BLOQUEAN,
};
