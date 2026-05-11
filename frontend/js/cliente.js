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
  espacios: [],
  anfitriones: [],
  servicio: null,
  recurso: null,
  anfitrion: null,
  fecha: null,
  hora: null,
  reserva: null,
};

// Copy contextual del campo "ocasion" según el servicio elegido.
// Se aplica al entrar al paso 6. NO renombra el campo `ocasion`.
const OCASION_COPY = {
  cumpleanos: {
    label: '¿Querés contarnos algo para personalizar tu cumpleaños?',
    placeholder: 'Nombre del cumpleañero/a, edad, preferencias, temática, alergias…',
  },
  'mesa-dos': {
    label: '¿Es una ocasión especial?',
    placeholder: 'Aniversario, primera cita, sorpresa…',
  },
  taller: {
    label: '¿Hay algo que debamos saber antes del taller?',
    placeholder: 'Nivel de experiencia, preferencias, consultas…',
  },
  'evento-privado': {
    label: '¿Cómo imaginás tu evento?',
    placeholder: 'Tipo de evento, cantidad estimada, preferencias…',
  },
  'exp-merienda': {
    label: '¿Algo que quieras pedirnos para tu merienda?',
    placeholder: 'Alergias, preferencias dulces/saladas, motivo del encuentro…',
  },
  'gift-card': {
    label: '¿Querés dejar un mensaje para quien la reciba?',
    placeholder: 'Dedicatoria, ocasión del regalo, indicaciones…',
  },
};
const OCASION_DEFAULT = {
  label: '¿Es una ocasión especial?',
  placeholder: 'Cumpleaños, aniversario, primera vez…',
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
// `n` puede ser un número entero (1..7) o "3b" para el paso opcional de anfitrión.
function goStep(n) {
  state.step = n;
  const target = String(n);
  $$('.screen').forEach((sec) => {
    sec.hidden = sec.dataset.step !== target;
  });
  const nav = $('#stepsNav');
  nav.hidden = n === 1 || n === 7;
  // Para sub-pasos (ej. "3b") el stepper sigue indicando el paso entero más cercano.
  const navStep = (typeof n === 'number') ? n : parseInt(target, 10);
  nav.querySelectorAll('li').forEach((li) => {
    const step = parseInt(li.dataset.step, 10);
    li.classList.toggle('active', step === navStep);
    li.classList.toggle('done', step < navStep);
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
  state.anfitrion = null;
  state.espacios = [];
  state.anfitriones = [];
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

// ---------- Render: Espacios físicos ----------
// Sólo muestra recursos con tipo "espacio" o "sector".
// Los recursos con tipo "anfitrion" se renderizan después, en un paso aparte y opcional.
async function cargarRecursos(servicioId) {
  const grid = $('#recursosGrid');
  const vacio = $('#recursosVacio');
  grid.innerHTML = '';
  vacio.hidden = true;

  try {
    const data = await api.get(`/api/recursos?servicioId=${encodeURIComponent(servicioId)}`);
    state.recursos = data.recursos || [];
    state.espacios = state.recursos.filter((r) => r.tipo === 'espacio' || r.tipo === 'sector');
    state.anfitriones = state.recursos.filter((r) => r.tipo === 'anfitrion');

    if (state.espacios.length === 0) {
      vacio.hidden = false;
      return;
    }
    state.espacios.forEach((r) => {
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
  // Si hay anfitriones para esta experiencia, paramos en el paso opcional.
  if (state.anfitriones && state.anfitriones.length > 0) {
    renderAnfitriones();
    goStep('3b');
    return;
  }
  goStep(4);
  initFechaPicker();
}

// ---------- Render: Anfitriones (paso opcional) ----------
function renderAnfitriones() {
  const grid = $('#anfitrionesGrid');
  grid.innerHTML = '';
  state.anfitriones.forEach((a) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'experience-card';
    card.innerHTML = `
      <div class="experience-body">
        <div class="experience-emoji">${escapeHTML(a.emoji || '👤')}</div>
        <h3>${escapeHTML(a.nombre)}</h3>
        <p>${escapeHTML(a.descripcion || '')}</p>
        <div class="experience-meta">
          <span class="meta-chip">Anfitrión/a</span>
        </div>
      </div>
      <div class="experience-cta">
        <span class="welcome-cta-hint">Acompaña tu experiencia</span>
        <span class="experience-cta-pill">Sumar →</span>
      </div>
    `;
    card.addEventListener('click', () => seleccionarAnfitrion(a));
    grid.appendChild(card);
  });
}

function seleccionarAnfitrion(anfitrion) {
  state.anfitrion = anfitrion;
  goStep(4);
  initFechaPicker();
}

function continuarSinAnfitrion() {
  state.anfitrion = null;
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

  // Ajustar "Volver" para que regrese al paso anterior real:
  // 3b si hay anfitriones, 3 si solo hubo espacio, 1 si la experiencia no requiere recurso.
  const backBtn = $('#screen-4 [data-back-to]');
  if (backBtn) {
    if (!state.servicio?.requiereRecurso) {
      backBtn.dataset.backTo = '2';
    } else if (state.anfitriones && state.anfitriones.length > 0) {
      backBtn.dataset.backTo = '3b';
    } else {
      backBtn.dataset.backTo = '3';
    }
  }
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
  aplicarCopyOcasion();
  renderResumen();
}

// Aplica label/placeholder contextual al campo `ocasion` según el servicio elegido.
// No renombra el campo: el submit sigue mandando `ocasion` exactamente como antes.
function aplicarCopyOcasion() {
  const id = state.servicio?.id;
  const copy = (id && OCASION_COPY[id]) || OCASION_DEFAULT;
  const label = $('#ocasionLabel');
  const input = $('#ocasionInput');
  if (label) label.textContent = copy.label;
  if (input) input.placeholder = copy.placeholder;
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
    ${state.anfitrion ? `
    <div class="resumen-row">
      <span class="resumen-label">Anfitrión/a</span>
      <span class="resumen-value">${escapeHTML(state.anfitrion.emoji || '👤')} ${escapeHTML(state.anfitrion.nombre)}</span>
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

  // Si el cliente sumó una anfitriona, la prependeamos a `notas` para que
  // viaje al webhook sin tocar el contrato del backend (recurso_id/recurso_nombre
  // siguen siendo los del ESPACIO físico).
  const notasUsuario = (fd.get('notas') || '').toString().trim();
  let notasFinal = notasUsuario;
  if (state.anfitrion) {
    const prefijo = `Anfitrión/a: ${state.anfitrion.nombre}`;
    notasFinal = notasUsuario ? `${prefijo} · ${notasUsuario}` : prefijo;
  }

  const payload = {
    nombre: fd.get('nombre'),
    email: fd.get('email'),
    telefono: fd.get('telefono'),
    notas: notasFinal,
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
    ${state.anfitrion ? `<div class="ticket-row"><span>Anfitrión/a</span><strong>${escapeHTML(state.anfitrion.nombre)}</strong></div>` : ''}
    <div class="ticket-row"><span>Fecha</span><strong>${escapeHTML(formatFechaLarga(turno.fecha))}</strong></div>
    <div class="ticket-row"><span>Horario</span><strong>${escapeHTML(turno.hora)}</strong></div>
    <div class="ticket-row"><span>Estado</span><span class="badge pendiente">Pendiente de confirmación</span></div>
    <div class="ticket-row ticket-code"><span>Código</span><code>${escapeHTML(turno.codigo_reserva || turno.id)}</code></div>
  `;
}

// ---------- Listeners globales ----------
$('#btnStart').addEventListener('click', () => goStep(2));
$('#btnSkipAnfitrion').addEventListener('click', continuarSinAnfitrion);

// Resolver pasos: soporta enteros ("1".."7") y sub-pasos como "3b".
function parseStep(raw) {
  if (raw == null) return null;
  if (/^\d+$/.test(raw)) return parseInt(raw, 10);
  return raw; // ej: "3b"
}

document.addEventListener('click', (e) => {
  const back = e.target.closest('[data-back-to]');
  if (back) {
    const target = parseStep(back.dataset.backTo);
    // Si volvemos a 3b pero no hay anfitriones (caso defensivo), seguimos a 3.
    if (target === '3b' && (!state.anfitriones || state.anfitriones.length === 0)) {
      goStep(3);
    } else {
      goStep(target);
    }
    return;
  }
  const fwd = e.target.closest('[data-go-to]');
  if (fwd) {
    goStep(parseStep(fwd.dataset.goTo));
  }
});

$('#btnNueva').addEventListener('click', () => {
  state.servicio = null;
  state.recurso = null;
  state.anfitrion = null;
  state.espacios = [];
  state.anfitriones = [];
  state.fecha = null;
  state.hora = null;
  state.reserva = null;
  $('#formReserva').reset();
  goStep(1);
});

// ---------- Inicio ----------
bootstrap();
goStep(1);
