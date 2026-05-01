const express = require('express');
const router = express.Router();

const { leerTurnos } = require('../utils/storage');

/**
 * Webhook entrante para integraciones tipo Make / Zapier.
 * Recibe un payload con datos de reserva y los registra en logs.
 * En el MVP solo responde con eco; se puede ampliar para crear/cancelar turnos.
 */
router.post('/reserva', (req, res) => {
  const payload = req.body || {};
  console.log('[WEBHOOK] reserva recibida:', JSON.stringify(payload));

  res.status(200).json({
    ok: true,
    recibidoEn: new Date().toISOString(),
    eco: payload,
  });
});

router.get('/turnos', (req, res) => {
  res.json({
    ok: true,
    turnos: leerTurnos(),
    generadoEn: new Date().toISOString(),
  });
});

module.exports = router;
