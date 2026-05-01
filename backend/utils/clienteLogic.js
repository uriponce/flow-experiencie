/**
 * Identifica clientes por teléfono o email y calcula historial básico.
 * No persiste nada: deriva todo desde el listado de turnos.
 */

function normalizarTelefono(tel) {
  return String(tel || '').replace(/\D/g, '');
}

function normalizarEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function mismoCliente(turno, { telefono, email }) {
  if (telefono && normalizarTelefono(turno.telefono) === normalizarTelefono(telefono)) return true;
  if (email && normalizarEmail(turno.email) === normalizarEmail(email)) return true;
  return false;
}

/**
 * Devuelve resumen del historial del cliente identificado por teléfono/email.
 * @param {Array} turnos
 * @param {{telefono?: string, email?: string}} identidad
 */
function obtenerHistorialCliente(turnos, identidad) {
  const propios = turnos.filter((t) => mismoCliente(t, identidad));
  const ordenados = [...propios].sort((a, b) =>
    (b.creadoEn || '').localeCompare(a.creadoEn || '')
  );

  const cuenta = (estado) =>
    propios.filter((t) => (t.estado === estado) || (estado === 'pendiente' && t.estado === 'reservado')).length;

  return {
    total: propios.length,
    pendientes: cuenta('pendiente'),
    confirmadas: cuenta('confirmado'),
    canceladas: cuenta('cancelado'),
    completadas: cuenta('completado'),
    ultimaReserva: ordenados[0] || null,
  };
}

module.exports = {
  obtenerHistorialCliente,
  mismoCliente,
  normalizarTelefono,
  normalizarEmail,
};
