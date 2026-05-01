const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const TURNOS_PATH = path.join(DATA_DIR, 'turnos.json');
const CONFIG_PATH = path.join(DATA_DIR, 'config.json');
const SERVICIOS_PATH = path.join(DATA_DIR, 'servicios.json');
const RECURSOS_PATH = path.join(DATA_DIR, 'recursos.json');

// TODO: cuando migremos a SQLite/Postgres, reemplazar lecturas/escrituras por queries.

function leerJSONSeguro(filePath, fallback) {
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw || JSON.stringify(fallback));
  } catch (err) {
    if (err.code === 'ENOENT') return fallback;
    throw err;
  }
}

function escribirJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

function leerTurnos() {
  return leerJSONSeguro(TURNOS_PATH, []);
}

function guardarTurnos(turnos) {
  escribirJSON(TURNOS_PATH, turnos);
}

function leerConfig() {
  return leerJSONSeguro(CONFIG_PATH, {});
}

function leerConfigPublica() {
  const cfg = leerConfig();
  return {
    negocio: cfg.negocio || {},
    branding: cfg.branding || {},
    horarios: cfg.horarios || {},
    mensajes: cfg.mensajes || {},
  };
}

function leerServicios() {
  return leerJSONSeguro(SERVICIOS_PATH, []);
}

function guardarServicios(servicios) {
  escribirJSON(SERVICIOS_PATH, servicios);
}

function leerRecursos() {
  return leerJSONSeguro(RECURSOS_PATH, []);
}

function guardarRecursos(recursos) {
  escribirJSON(RECURSOS_PATH, recursos);
}

module.exports = {
  leerTurnos,
  guardarTurnos,
  leerConfig,
  leerConfigPublica,
  leerServicios,
  guardarServicios,
  leerRecursos,
  guardarRecursos,
};
