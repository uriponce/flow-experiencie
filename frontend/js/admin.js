// ============================================================
// Flow Experience · Admin
// ============================================================

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const TOKEN_KEY = 'flow_admin_token';
let token = localStorage.getItem(TOKEN_KEY);

const refs = {
  login: $('#seccionLogin'),
  panel: $('#seccionPanel'),
  formLogin: $('#formLogin'),
  summaryGrid: $('#summaryGrid'),
  filtroFecha: $('#filtroFecha'),
  filtroEstado: $('#filtroEstado'),
  filtroServicio: $('#filtroServicio'),
  filtroRecurso: $('#filtroRecurso'),
  filtroBuscar: $('#filtroBuscar'),
  btnLimpiar: $('#btnLimpiar'),
  btnRefrescar: $('#btnRefrescar'),
  btnLogout: $('#btnLogout'),
  tbody: document.querySelector('#tablaTurnos tbody'),
  vacio: $('#vacioTabla'),
  toast: $('#toast'),
  modal: $('#modalDetalle'),
  modalTitulo: $('#modalTitulo'),
  modalSub: $('#modalSub'),
  modalLista: $('#modalLista'),
  modalHistorial: $('#modalHistorial'),
  modalAcciones: $('#modalAcciones'),
};

// ---------- API ----------
async function apiAuth(path, init = {}) {
  const res = await fetch(path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers || {}),
      'X-Admin-Token': token,
    },
  });
  if (res.status === 401) {
    localStorage.removeItem(TOKEN_KEY);
    token = null;
    mostrarLogin();
    throw new Error('Sesión expirada');
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error');
  return data;
}

// ---------- UI helpers ----------
function toast(msg, tipo = '') {
  refs.toast.textContent = msg;
  refs.toast.className = `toast ${tipo}`;
  refs.toast.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { refs.toast.hidden = true; }, 3500);
}

function escapeHTML(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function formatFechaCorta(iso) {
  if (!iso) return '—';
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: '2-digit' });
}

function formatFechaLarga(iso) {
  if (!iso) return '—';
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString('es-AR', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
  });
}

function badgeHTML(estadoEfectivo, esLegacy) {
  const labels = {
    pendiente: 'Pendiente',
    confirmado: 'Confirmado',
    cancelado: 'Cancelado',
    cancelado_por_admin: 'Cancelado',
    cancelado_por_cliente: 'Cancelado',
    completado: 'Completado',
    no_asistio: 'No asistió',
  };
  const label = labels[estadoEfectivo] || estadoEfectivo;
  return `<span class="badge ${escapeHTML(estadoEfectivo)}">${escapeHTML(label)}</span>${
    esLegacy ? ' <span class="badge legacy" title="Reserva creada antes del rediseño">legacy</span>' : ''
  }`;
}

// ---------- Login / Logout ----------
function mostrarPanel() {
  refs.login.hidden = true;
  refs.panel.hidden = false;
  bootstrapPanel();
}
function mostrarLogin() {
  refs.panel.hidden = true;
  refs.login.hidden = false;
  refs.tbody.innerHTML = '';
}

refs.formLogin.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(refs.formLogin);
  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario: fd.get('usuario'), password: fd.get('password') }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error');
    token = data.token;
    localStorage.setItem(TOKEN_KEY, token);
    refs.formLogin.reset();
    mostrarPanel();
  } catch (err) {
    toast(err.message, 'error');
  }
});

refs.btnLogout.addEventListener('click', () => {
  localStorage.removeItem(TOKEN_KEY);
  token = null;
  mostrarLogin();
});

// ---------- Bootstrap del panel ----------
async function bootstrapPanel() {
  try {
    const [servicios, recursos] = await Promise.all([
      fetch('/api/servicios').then((r) => r.json()),
      fetch('/api/recursos').then((r) => r.json()),
    ]);
    poblarSelect(refs.filtroServicio, servicios.servicios, 'id', 'nombre');
    poblarSelect(refs.filtroRecurso, recursos.recursos, 'id', 'nombre');
    await Promise.all([cargarResumen(), cargarTurnos()]);
  } catch (err) {
    toast('Error al cargar el panel: ' + err.message, 'error');
  }
}

function poblarSelect(select, items, valueKey, labelKey) {
  // Mantener primera opción "Todos"
  while (select.options.length > 1) select.remove(1);
  (items || []).forEach((it) => {
    const opt = document.createElement('option');
    opt.value = it[valueKey];
    opt.textContent = it[labelKey];
    select.appendChild(opt);
  });
}

// ---------- Resumen ----------
async function cargarResumen() {
  try {
    const data = await apiAuth('/api/admin/resumen');
    refs.summaryGrid.innerHTML = `
      ${cardResumen('Hoy', data.hoy, 'primary')}
      ${cardResumen('Pendientes', data.pendientes, 'warn')}
      ${cardResumen('Confirmadas', data.confirmadas, 'success')}
      ${cardResumen('Completadas', data.completadas, 'info')}
      ${cardResumen('Canceladas', data.canceladas, 'danger')}
    `;
  } catch (err) {
    if (err.message !== 'Sesión expirada') toast(err.message, 'error');
  }
}
function cardResumen(label, value, accent) {
  return `<div class="summary-card accent-${accent}"><p class="label">${escapeHTML(label)}</p><p class="value">${value ?? 0}</p></div>`;
}

// ---------- Tabla de turnos ----------
async function cargarTurnos() {
  const params = new URLSearchParams();
  if (refs.filtroFecha.value) params.set('fecha', refs.filtroFecha.value);
  if (refs.filtroEstado.value) params.set('estado', refs.filtroEstado.value);
  if (refs.filtroServicio.value) params.set('servicioId', refs.filtroServicio.value);
  if (refs.filtroRecurso.value) params.set('recursoId', refs.filtroRecurso.value);
  if (refs.filtroBuscar.value) params.set('q', refs.filtroBuscar.value);

  try {
    const data = await apiAuth('/api/admin/turnos?' + params);
    renderTabla(data.turnos);
  } catch (err) {
    if (err.message !== 'Sesión expirada') toast(err.message, 'error');
  }
}

function renderTabla(turnos) {
  refs.tbody.innerHTML = '';
  if (!turnos.length) {
    refs.vacio.hidden = false;
    return;
  }
  refs.vacio.hidden = true;
  const frag = document.createDocumentFragment();

  turnos.forEach((t) => {
    const esLegacy = !t.servicioId;
    const efectivo = t.estadoEfectivo || t.estado;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td data-label="Fecha">${formatFechaCorta(t.fecha)}</td>
      <td data-label="Hora">${escapeHTML(t.hora || '—')}</td>
      <td data-label="Cliente">
        <div><strong>${escapeHTML(t.nombre)}</strong></div>
        <small style="color:var(--muted)">${escapeHTML(t.telefono || '')}</small>
      </td>
      <td data-label="Experiencia">${esLegacy ? '—' : escapeHTML(t.servicio_nombre || '—')}</td>
      <td data-label="Espacio">${t.recurso_nombre ? escapeHTML(t.recurso_nombre) : '—'}</td>
      <td data-label="Estado">${badgeHTML(efectivo, esLegacy)}</td>
      <td data-label="Código"><code style="font-size:0.85rem;">${escapeHTML(t.codigo_reserva || t.id)}</code></td>
      <td data-label="Acciones">
        <div class="acciones">
          <button class="btn btn-ghost btn-sm" data-act="ver" data-id="${t.id}">Ver</button>
          ${accionesRapidas(efectivo, t.id)}
        </div>
      </td>
    `;
    frag.appendChild(tr);
  });
  refs.tbody.appendChild(frag);
}

function accionesRapidas(efectivo, id) {
  if (efectivo === 'pendiente') {
    return `
      <button class="btn btn-success btn-sm" data-act="confirmar" data-id="${id}">Confirmar</button>
      <button class="btn btn-danger btn-sm" data-act="cancelar" data-id="${id}">Cancelar</button>
    `;
  }
  if (efectivo === 'confirmado') {
    return `
      <button class="btn btn-success btn-sm" data-act="completar" data-id="${id}">Completar</button>
      <button class="btn btn-danger btn-sm" data-act="cancelar" data-id="${id}">Cancelar</button>
    `;
  }
  if (efectivo === 'cancelado' || efectivo === 'completado' || efectivo === 'no_asistio') {
    return `<button class="btn btn-ghost btn-sm" data-act="reabrir" data-id="${id}">Reabrir</button>`;
  }
  return '';
}

// ---------- Acciones en tabla ----------
refs.tbody.addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-act]');
  if (!btn) return;
  const { act, id } = btn.dataset;
  try {
    if (act === 'ver') return verDetalle(id);
    const mapeo = {
      confirmar: 'confirmado',
      completar: 'completado',
      cancelar: 'cancelado',
      reabrir: 'pendiente',
    };
    const nuevoEstado = mapeo[act];
    if (!nuevoEstado) return;
    if (act === 'cancelar' && !confirm('¿Cancelar esta reserva? El horario quedará disponible nuevamente.')) return;
    await actualizarEstado(id, nuevoEstado);
    toast('Estado actualizado', 'ok');
    await Promise.all([cargarResumen(), cargarTurnos()]);
  } catch (err) {
    toast(err.message, 'error');
  }
});

async function actualizarEstado(id, estado) {
  return apiAuth(`/api/admin/turnos/${id}/estado`, {
    method: 'PATCH',
    body: JSON.stringify({ estado }),
  });
}

// ---------- Detalle ----------
async function verDetalle(id) {
  try {
    const { turno, historial } = await apiAuth(`/api/admin/turnos/${id}`);
    const efectivo = turno.estadoEfectivo || turno.estado;
    const esLegacy = !turno.servicioId;

    refs.modalTitulo.textContent = `Reserva ${turno.codigo_reserva || turno.id}`;
    refs.modalSub.innerHTML = `${badgeHTML(efectivo, esLegacy)}`;
    refs.modalLista.innerHTML = `
      <div class="row"><span>Cliente</span><span>${escapeHTML(turno.nombre)}</span></div>
      <div class="row"><span>Email</span><span>${escapeHTML(turno.email)}</span></div>
      <div class="row"><span>Teléfono</span><span>${escapeHTML(turno.telefono)}</span></div>
      <div class="row"><span>Experiencia</span><span>${esLegacy ? 'Reserva legacy' : escapeHTML(turno.servicio_nombre || '—')}</span></div>
      <div class="row"><span>Espacio</span><span>${turno.recurso_nombre ? escapeHTML(turno.recurso_nombre) : '—'}</span></div>
      <div class="row"><span>Fecha</span><span>${escapeHTML(formatFechaLarga(turno.fecha))}</span></div>
      <div class="row"><span>Horario</span><span>${escapeHTML(turno.hora)}</span></div>
      ${turno.duracion ? `<div class="row"><span>Duración</span><span>${turno.duracion} min</span></div>` : ''}
      ${turno.personas ? `<div class="row"><span>Personas</span><span>${turno.personas}</span></div>` : ''}
      ${turno.ocasion ? `<div class="row"><span>Ocasión</span><span>${escapeHTML(turno.ocasion)}</span></div>` : ''}
      ${turno.notas ? `<div class="row"><span>Notas</span><span>${escapeHTML(turno.notas)}</span></div>` : ''}
      <div class="row"><span>Creada</span><span>${new Date(turno.creadoEn).toLocaleString('es-AR')}</span></div>
      ${turno.actualizadoEn ? `<div class="row"><span>Actualizada</span><span>${new Date(turno.actualizadoEn).toLocaleString('es-AR')}</span></div>` : ''}
    `;

    refs.modalHistorial.innerHTML = `
      <h4>Historial del cliente</h4>
      <div class="stats">
        <span>Total: <strong>${historial.total}</strong></span>
        <span>Pendientes: <strong>${historial.pendientes}</strong></span>
        <span>Confirmadas: <strong>${historial.confirmadas}</strong></span>
        <span>Canceladas: <strong>${historial.canceladas}</strong></span>
        <span>Completadas: <strong>${historial.completadas}</strong></span>
      </div>
    `;

    refs.modalAcciones.innerHTML = `
      ${botonesEstado(efectivo, turno.id)}
      <button class="btn btn-ghost" data-cerrar>Cerrar</button>
    `;
    refs.modal.hidden = false;
  } catch (err) {
    toast(err.message, 'error');
  }
}

function botonesEstado(efectivo, id) {
  const opts = [];
  if (efectivo !== 'pendiente') opts.push(`<button class="btn btn-ghost btn-sm" data-modal-act="pendiente" data-id="${id}">Marcar pendiente</button>`);
  if (efectivo !== 'confirmado') opts.push(`<button class="btn btn-success btn-sm" data-modal-act="confirmado" data-id="${id}">Confirmar</button>`);
  if (efectivo !== 'completado') opts.push(`<button class="btn btn-success btn-sm" data-modal-act="completado" data-id="${id}">Completar</button>`);
  if (efectivo !== 'cancelado') opts.push(`<button class="btn btn-danger btn-sm" data-modal-act="cancelado" data-id="${id}">Cancelar</button>`);
  return opts.join('');
}

refs.modal.addEventListener('click', async (e) => {
  if (e.target === refs.modal || e.target.dataset.cerrar !== undefined) {
    refs.modal.hidden = true;
    return;
  }
  const btn = e.target.closest('button[data-modal-act]');
  if (!btn) return;
  const { modalAct, id } = btn.dataset;
  try {
    await actualizarEstado(id, modalAct);
    toast('Estado actualizado', 'ok');
    refs.modal.hidden = true;
    await Promise.all([cargarResumen(), cargarTurnos()]);
  } catch (err) {
    toast(err.message, 'error');
  }
});

// ---------- Filtros ----------
[refs.filtroFecha, refs.filtroEstado, refs.filtroServicio, refs.filtroRecurso].forEach((el) =>
  el.addEventListener('change', cargarTurnos)
);
let buscarTimer;
refs.filtroBuscar.addEventListener('input', () => {
  clearTimeout(buscarTimer);
  buscarTimer = setTimeout(cargarTurnos, 250);
});
refs.btnRefrescar.addEventListener('click', () => {
  cargarResumen();
  cargarTurnos();
});
refs.btnLimpiar.addEventListener('click', () => {
  refs.filtroFecha.value = '';
  refs.filtroEstado.value = '';
  refs.filtroServicio.value = '';
  refs.filtroRecurso.value = '';
  refs.filtroBuscar.value = '';
  cargarTurnos();
});

// ---------- Inicio ----------
if (token) mostrarPanel(); else mostrarLogin();
