const express = require('express');
const cors = require('cors');
const path = require('path');

const turnosRoutes = require('./routes/turnos');
const adminRoutes = require('./routes/admin');
const webhookRoutes = require('./routes/webhook');
const configRoutes = require('./routes/config');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, '..', 'frontend')));

// Públicos: configuración, servicios y recursos
app.use('/api', configRoutes);

app.use('/api/turnos', turnosRoutes);
app.use('/api/admin', adminRoutes);
app.use('/webhook', webhookRoutes);

app.get('/api/health', (req, res) => {
  res.json({ ok: true, ts: Date.now() });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

app.listen(PORT, () => {
  console.log(`\n  Flow Experience corriendo en http://localhost:${PORT}`);
  console.log(`  Cliente:  http://localhost:${PORT}/`);
  console.log(`  Admin:    http://localhost:${PORT}/admin.html\n`);
});
