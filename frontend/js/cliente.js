// ============================================================
// Flow Experience · Cliente
// Flujo: bienvenida → servicio → recurso → fecha → horario → datos → confirmación
// ============================================================

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

// ---------- Estado del flujo ----------
const state = {
  step: 1,
  config: null,
  servicios: [],
  recursos: [],
  servicio: null,
  recurso: null,
  fecha: null,
  hora: null,
  reserva: null,
};

// ---------- API helpers ----------
const api = {
  get: async (path) => {
    const res = await fetch(path);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error de red');
    return data;
  },
  post: async (path, body) => {
    const res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error');
    return data;
  },
};

// ---------- UI helpers ----------
function toast(msg, tipo = '') {
  const el = $('#toast');
  el.textContent = msg;
  el.className = `toast ${tipo}`;
  el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.hidden = true; }, 3500);
}

function escapeHTML(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function formatFechaLarga(iso) {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString('es-AR', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
  });
}

function formatPrecio(num) {
  if (num == null) return 'A consultar';
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(num);
}

// ---------- Navegación entre pasos ----------
function goStep(n) {
  state.step = n;
  $$('.screen').forEach((sec) => {
    sec.hidden = parseInt(sec.dataset.step, 10) !== n;
  });
  const nav = $('#stepsNav');
  nav.hidden = n === 1 || n === 7;
  nav.querySelectorAll('li').forEach((li) => {
    const step = parseInt(li.dataset.step, 10);
    li.classList.toggle('active', step === n);
    li.classList.toggle('done', step < n);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ---------- Carga inicial ----------
async function bootstrap() {
  try {
    const [config, servicios] = await Promise.all([
      api.get('/api/config'),
      api.get('/api/servicios'),
    ]);
    state.config = config;
    state.servicios = servicios.servicios || [];
    aplicarBranding(config);
    renderServicios();
  } catch (err) {
    toast('No se pudo cargar la configuración: ' + err.message, 'error');
  }
}

function aplicarBranding(config) {
  const { negocio = {}, branding = {}, mensajes = {} } = config;
  if (negocio.nombre) {
    document.title = `${negocio.nombre} · Reservá tu próxima experiencia`;
    $('#brandName').textContent = negocio.nombre;
    $('#footerName').textContent = negocio.nombre;
  }
  if (mensajes.bienvenida_titulo) $('#welcomeTitle').textContent = mensajes.bienvenida_titulo;
  if (mensajes.bienvenida_subtitulo) $('#welcomeSubtitle').textContent = mensajes.bienvenida_subtitulo;
  if (mensajes.bienvenida_cta) $('#btnStart').textContent = mensajes.bienvenida_cta;
  if (mensajes.paso_servicio) $('#titleServicio').textContent = mensajes.paso_servicio;
  if (mensajes.paso_recurso) $('#titleRecurso').textContent = mensajes.paso_recurso;
  if (mensajes.confirmacion_whatsapp) {
    $('#whatsappNote').innerHTML = mensajes.confirmacion_whatsapp
      .replace('SI', '<strong>SI</strong>').replace('NO', '<strong>NO</strong>');
  }
  if (branding.tagline) $('#welcomeTagline').textContent = branding.tagline;
  if (branding.colorPrimario) {
    document.documentElement.style.setProperty('--brand-primary', branding.colorPrimario);
  }
  if (branding.colorSecundario) {
    document.documentElement.style.setProperty('--brand-secondary', branding.colorSecundario);
  }
  if (branding.colorAcento) {
    document.documentElement.style.setProperty('--brand-accent', branding.colorAcento);
  }
}

// ---------- Render: Servicios ----------
function renderServicios() {
  const grid = $('#serviciosGrid');
  grid.innerHTML = '';
  state.servicios.forEach((s) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'experience-card';
    const sticker = s.precio == null ? '<span class="sticker">A consultar</span>' : '';
    card.innerHTML = `
      ${sticker}
      <div class="experience-body">
        <div class="experience-emoji">${escapeHTML(s.emoji || '✦')}</div>
        <h3>${escapeHTML(s.nombre)}</h3>
        <p>${escapeHTML(s.descripcion || '')}</p>
        <div class="experience-meta">
          <span class="meta-chip">${s.duracion} min</span>
          ${s.capacidad ? `<span class="meta-chip">hasta ${s.capacidad}</span>` : ''}
          <span class="meta-chip price">${formatPrecio(s.precio)}</span>
        </div>
      </div>
      <div class="experience-cta">
        <span class="welcome-cta-hint">Disponible</span>
        <span class="experience-cta-pill">Reservar →</span>
      </div>
    `;
    card.addEventListener('click', () => seleccionarServicio(s));
    grid.appendChild(card);
  });
}

async function seleccionarServicio(servicio) {
  state.servicio = servicio;
  state.recurso = null;
  state.fecha = null;
  state.hora = null;

  if (!servicio.requiereRecurso) {
    // Saltamos el paso de recurso
    goStep(4);
    initFechaPicker();
    return;
  }

  goStep(3);
  await cargarRecursos(servicio.id);
}

// ---------- Render: Recursos ----------
async function cargarRecursos(servicioId) {
  const grid = $('#recursosGrid');
  const vacio = $('#recursosVacio');
  grid.innerHTML = '';
  vacio.hidden = true;

  try {
    const data = await api.get(`/api/recursos?servicioId=${encodeURIComponent(servicioId)}`);
    state.recursos = data.recursos || [];
    if (state.recursos.length === 0) {
      vacio.hidden = false;
      return;
    }
    state.recursos.forEach((r) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'experience-card';
      card.innerHTML = `
        <div class="experience-body">
          <div class="experience-emoji">${escapeHTML(r.emoji || '🏛️')}</div>
          <h3>${escapeHTML(r.nombre)}</h3>
          <p>${escapeHTML(r.descripcion || '')}</p>
          <div class="experience-meta">
            <span class="meta-chip">${escapeHTML(r.tipo)}</span>
          </div>
        </div>
        <div class="experience-cta">
          <span class="welcome-cta-hint">Espacio disponible</span>
          <span class="experience-cta-pill">Elegir →</span>
        </div>
      `;
      card.addEventListener('click', () => seleccionarRecurso(r));
      grid.appendChild(card);
    });
  } catch (err) {
    toast(err.message, 'error');
  }
}

function seleccionarRecurso(recurso) {
  state.recurso = recurso;
  goStep(4);
  initFechaPicker();
}

// ---------- Render: Fecha ----------
function initFechaPicker() {
  const input = $('#inputFecha');
  const hoyISO = new Date().toISOString().slice(0, 10);
  input.min = hoyISO;
  if (!input.value) input.value = hoyISO;
  state.fecha = input.value;
  $('#btnFechaContinuar').disabled = !input.value;
}

$('#inputFecha').addEventListener('change', (e) => {
  state.fecha = e.target.value || null;
  $('#btnFechaContinuar').disabled = !state.fecha;
});

$('#btnFechaContinuar').addEventListener('click', async () => {
  if (!state.fecha) return;
  goStep(5);
  $('#horarioFechaSel').textContent = `Para el ${formatFechaLarga(state.fecha)}`;
  await cargarHorarios();
});

// ---------- Render: Horarios ----------
async function cargarHorarios() {
  const grid = $('#slotsGrid');
  const loader = $('#slotsLoader');
  const vacio = $('#slotsVacio');
  grid.innerHTML = '';
  vacio.hidden = true;
  loader.hidden = false;

  try {
    const params = new URLSearchParams({ fecha: state.fecha });
    if (state.servicio) params.set('servicioId', state.servicio.id);
    if (state.recurso) params.set('recursoId', state.recurso.id);
    const data = await api.get(`/api/turnos/disponibilidad?${params}`);

    if (!data.slots || data.slots.length === 0) {
      vacio.hidden = false;
      return;
    }
    const algunoDisponible = data.slots.some((s) => s.disponible);
    if (!algunoDisponible) {
      vacio.hidden = false;
      return;
    }

    data.slots.forEach((s) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slot' + (s.disponible ? '' : ' ocupado');
      btn.textContent = s.hora;
      btn.disabled = !s.disponible;
      btn.addEventListener('click', () => seleccionarHora(s.hora));
      grid.appendChild(btn);
    });
  } catch (err) {
    toast(err.message, 'error');
  } finally {
    loader.hidden = true;
  }
}

function seleccionarHora(hora) {
  state.hora = hora;
  goStep(6);
  renderResumen();
}

// ---------- Render: Resumen + Datos ----------
function renderResumen() {
  const card = $('#resumenCard');
  card.innerHTML = `
    <div class="resumen-row">
      <span class="resumen-label">Experiencia</span>
      <span class="resumen-value">${escapeHTML(state.servicio?.emoji || '✦')} ${escapeHTML(state.servicio?.nombre || '')}</span>
    </div>
    ${state.recurso ? `
    <div class="resumen-row">
      <span class="resumen-label">Espacio</span>
      <span class="resumen-value">${escapeHTML(state.recurso.emoji || '🏛️')} ${escapeHTML(state.recurso.nombre)}</span>
    </div>` : ''}
    <div class="resumen-row">
      <span class="resumen-label">Cuándo</span>
      <span class="resumen-value">${escapeHTML(formatFechaLarga(state.fecha))} · ${escapeHTML(state.hora)}</span>
    </div>
  `;
}

// ---------- Submit reserva ----------
$('#formReserva').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const payload = {
    nombre: fd.get('nombre'),
    email: fd.get('email'),
    telefono: fd.get('telefono'),
    notas: fd.get('notas') || '',
    personas: fd.get('personas') ? parseInt(fd.get('personas'), 10) : null,
    ocasion: fd.get('ocasion') || null,
    fecha: state.fecha,
    hora: state.hora,
    servicioId: state.servicio?.id,
    recursoId: state.recurso?.id || null,
  };

  const btn = $('#btnConfirmar');
  btn.disabled = true;
  btn.textContent = 'Reservando…';

  try {
    const data = await api.post('/api/turnos', payload);
    state.reserva = data.turno;
    mostrarConfirmacion(data.turno);
  } catch (err) {
    toast(err.message, 'error');
    if (/disponible|ocupado/i.test(err.message)) {
      // Volver al paso de horario y refrescar
      goStep(5);
      cargarHorarios();
    }
  } finally {
    btn.disabled = false;
    btn.textContent = 'Confirmar reserva';
  }
});

// ---------- Confirmación ----------
function mostrarConfirmacion(turno) {
  goStep(7);
  $('#successLead').textContent = `¡Gracias, ${turno.nombre.split(' ')[0]}! Te esperamos.`;
  $('#ticketCard').innerHTML = `
    <div class="ticket-row"><span>Experiencia</span><strong>${escapeHTML(turno.servicio_nombre || '—')}</strong></div>
    ${turno.recurso_nombre ? `<div class="ticket-row"><span>Espacio</span><strong>${escapeHTML(turno.recurso_nombre)}</strong></div>` : ''}
    <div class="ticket-row"><span>Fecha</span><strong>${escapeHTML(formatFechaLarga(turno.fecha))}</strong></div>
    <div class="ticket-row"><span>Horario</span><strong>${escapeHTML(turno.hora)}</strong></div>
    <div class="ticket-row"><span>Estado</span><span class="badge pendiente">Pendiente de confirmación</span></div>
    <div class="ticket-row ticket-code"><span>Código</span><code>${escapeHTML(turno.codigo_reserva || turno.id)}</code></div>
  `;
}

// ---------- Listeners globales ----------
$('#btnStart').addEventListener('click', () => goStep(2));

document.addEventListener('click', (e) => {
  const back = e.target.closest('[data-back-to]');
  if (back) {
    goStep(parseInt(back.dataset.backTo, 10));
    return;
  }
  const fwd = e.target.closest('[data-go-to]');
  if (fwd) {
    goStep(parseInt(fwd.dataset.goTo, 10));
  }
});

$('#btnNueva').addEventListener('click', () => {
  state.servicio = null;
  state.recurso = null;
  state.fecha = null;
  state.hora = null;
  state.reserva = null;
  $('#formReserva').reset();
  goStep(1);
});

// ---------- Inicio ----------
bootstrap();
goStep(1);
