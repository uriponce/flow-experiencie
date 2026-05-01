const { leerConfig } = require('../utils/storage');

function requireAdmin(req, res, next) {
  const token = req.headers['x-admin-token'];
  const { usuario, password } = leerConfig().admin;
  const expected = Buffer.from(`${usuario}:${password}`).toString('base64');

  if (!token || token !== expected) {
    return res.status(401).json({ error: 'No autorizado' });
  }
  next();
}

function generarToken(usuario, password) {
  return Buffer.from(`${usuario}:${password}`).toString('base64');
}

function validarCredenciales(usuario, password) {
  const cfg = leerConfig().admin;
  return usuario === cfg.usuario && password === cfg.password;
}

module.exports = { requireAdmin, generarToken, validarCredenciales };
