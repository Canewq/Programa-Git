/* ui.js - Funciones de ayuda: dibujan piezas de la interfaz (tarjetas, etiquetas, ventanas, avisos) */
const $ = (s, r = document) => r.querySelector(s)
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const ic = (n, s = 20) => `<span class="ic" style="width:${s}px;height:${s}px">${ICONOS[n]}</span>`
const pct = (a, b, vs) => (b > 0 ? `${a >= b ? '↑ +' : '↓ '}${Math.round(((a - b) / b) * 100)}% ${vs}` : 'Sin datos previos')

const COLOR = { Pendiente: 'warn', 'En preparación': 'yel', Entregado: 'ok', Disponible: 'ok', Inactivo: 'gray', 'Stock normal': 'ok', 'Stock bajo': 'warn', Agotado: 'bad', Ingredientes: 'ok', Transporte: 'yel', 'Otros gastos': 'gray' }
const badge = (t, extra = '') => `<span class="badge ${COLOR[t]}" ${extra}>${t}</span>`
const head = (titulo, sub, derecha = '') => `<div class="head"><div><h1 class="page-title">${titulo}</h1><p class="page-sub">${sub}</p></div><div class="head-r">${derecha}</div></div>`
const stat = (icono, tono, etiqueta, valor, sub, subTono = 'm') =>
  `<div class="stat"><div class="stat-top"><span class="ico ${tono}">${ic(icono)}</span><span>${etiqueta}</span></div><b>${valor}</b><small class="${String(sub).startsWith('Sin datos') ? 'm' : subTono}">${sub}</small></div>`
const tabs = (items, valor, accion) => `<div class="tabs">${items.map(([k, l]) => `<button type="button" class="pill${valor === k ? ' on' : ''}" data-a="${accion}" data-v="${k}">${l}</button>`).join('')}</div>`
const campo = (etiqueta, error, interior) => `<div class="field"><label>${etiqueta}</label>${interior}${error ? `<span class="msg-err">${error}</span>` : ''}</div>`
const interruptor = (activo, accion, id = '') => `<button type="button" role="switch" aria-checked="${activo}" class="sw${activo ? ' on' : ''}" data-a="${accion}" data-id="${id}"><i></i></button>`

/* Avisos (aparecen abajo a la derecha y se van solos) */
function toast(msg, tipo = 'ok') {
  const t = document.createElement('div'); t.className = 'toast ' + tipo; t.textContent = msg
  $('#toasts').appendChild(t); setTimeout(() => t.remove(), 3200)
}

/* Ventanas emergentes */
let _siConfirmar = null
function abrirModal(titulo, sub, cuerpo, ancho = 560) {
  $('#modal-root').innerHTML = `<div class="overlay"><div class="modal" style="width:${ancho}px" role="dialog" aria-modal="true" aria-label="${titulo}" tabindex="-1">
    <div class="m-head"><div><h2>${titulo}</h2><p>${sub}</p></div><button type="button" class="x" aria-label="Cerrar" data-a="cerrar">${ic('x', 18)}</button></div>${cuerpo}</div></div>`
  $('#modal-root .modal').focus()
}
const cerrarModal = () => { $('#modal-root').innerHTML = '' }
function confirmar(titulo, texto, textoBoton, fn) {
  _siConfirmar = fn
  abrirModal(titulo, texto, `<div class="m-foot"><button type="button" class="btn-sec" data-a="cerrar">Cancelar</button><button type="button" class="btn-danger" data-a="confirmarSi">${textoBoton}</button></div>`, 440)
}

/* Acciones comunes a todas las pantallas (cada botón dice qué hacer con data-a="nombre") */
const ACC = {
  cerrar: cerrarModal,
  confirmarSi: () => { const f = _siConfirmar; cerrarModal(); f && f() },
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#modal-root').innerHTML) cerrarModal() })

/* Rellena los íconos que están escritos en el HTML con data-ic="nombre" */
document.querySelectorAll('[data-ic]').forEach((el) => { el.innerHTML = ICONOS[el.dataset.ic] })
