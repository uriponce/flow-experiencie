const express = require('express');
const router = express.Router();

const { leerConfigPublica, leerServicios, leerRecursos } = require('../utils/storage');

// Configuración pública (sin credenciales ni webhook)
router.get('/config', (req, res) => {
  res.json(leerConfigPublica());
});

// Servicios activos
router.get('/servicios', (req, res) => {
  const servicios = leerServicios().filter((s) => s.activo);
  res.json({ total: servicios.length, servicios });
});

// Recursos activos. Filtrable por servicio: ?servicioId=...
router.get('/recursos', (req, res) => {
  const { servicioId } = req.query;
  let recursos = leerRecursos().filter((r) => r.activo);
  if (servicioId) {
    recursos = recursos.filter(
      (r) => !r.servicios_asociados || r.servicios_asociados.length === 0 || r.servicios_asociados.includes(servicioId)
    );
  }
  res.json({ total: recursos.length, recursos });
});

module.exports = router;
