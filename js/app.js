/* app.js - Arranque de la aplicación: sesión, menú, navegación, notificaciones y eventos */

// Estado de la pantalla (lo que el usuario está viendo o escribiendo)
const ui = { seccion: 'inicio', q: '', tabPed: 'Todos', rango: '7', tabProd: 'Todos', periodo: 'M', form: null, libro: null, notif: false }
const SECCIONES = [['inicio', 'Inicio', 'casa'], ['pedidos', 'Pedidos', 'bolsa'], ['productos', 'Productos', 'paquete'], ['inventario', 'Inventario', 'lista'],
  ['ingresos', 'Ingresos', 'tendencia'], ['gastos', 'Gastos', 'cartera'], ['informes', 'Informes', 'grafico']]
const PAGINAS = { inicio: pInicio, pedidos: pPedidos, productos: pProductos, inventario: pInventario, ingresos: () => pLibro('ingresos'), gastos: () => pLibro('gastos'), informes: pInformes }

/* Dibuja el menú y la sección activa */
function render() {
  $('#menu').innerHTML = SECCIONES.map(([id, l, i]) => `<button type="button" class="nav-item${ui.seccion === id ? ' active' : ''}" data-a="irA" data-v="${id}"${ui.seccion === id ? ' aria-current="page"' : ''}>${ic(i)} ${l}</button>`).join('')
  $('#contenido').innerHTML = PAGINAS[ui.seccion]()
  actualizarCampana()
}
suscribir(() => { if (!$('#app').hidden) render() })

/* Menú lateral en celular y tablet */
function menu(abierto) { $('#sidebar').classList.toggle('open', abierto); $('#scrim').classList.toggle('show', abierto); $('#burger').setAttribute('aria-expanded', abierto) }

/* Notificaciones reales: pedidos pendientes e ingredientes con poco stock o agotados */
function notificaciones() {
  const pend = S.pedidos.filter((p) => p.estado === 'Pendiente')
  const l = pend.slice(0, 3).map((p) => ({ tipo: 'ped', t: `Pedido #${p.num} pendiente`, d: esc(p.cliente), ir: 'pedidos' }))
  if (pend.length > 3) l.push({ tipo: 'ped', t: `${pend.length - 3} pedidos pendientes más`, d: `Hay ${pend.length} pedidos pendientes en total`, ir: 'pedidos' })
  S.ingredientes.filter((i) => estadoStock(i) !== 'Stock normal').forEach((i) => l.push({ tipo: 'stock', t: `${i.nombre}: ${estadoStock(i) === 'Agotado' ? 'agotado' : 'stock bajo'}`, d: `Quedan ${i.cant} ${i.unidad} (mínimo ${i.min})`, ir: 'inventario' }))
  return l
}
function pintarNotif() {
  const l = notificaciones()
  $('#notif').innerHTML = !ui.notif ? '' : `<div class="notif" role="region" aria-label="Notificaciones"><h3>Notificaciones${l.length ? ` (${l.length})` : ''}</h3>` +
    (l.length ? `<ul>${l.map((n) => `<li class="${n.tipo}"><button type="button" data-a="irA" data-v="${n.ir}"><b>${n.t}</b><small>${n.d}</small></button></li>`).join('')}</ul>` : '<p class="vacio">No hay notificaciones: todo está en orden.</p>') + '</div>'
  $('#campana').setAttribute('aria-expanded', ui.notif)
}
function actualizarCampana() {
  const n = notificaciones().length
  $('#campana').setAttribute('aria-label', `Notificaciones (${n})`); $('#campana i').hidden = !n
  if (ui.notif) pintarNotif()
}

/* Acciones del menú y de la barra superior */
Object.assign(ACC, {
  irA: (d) => { ui.seccion = d.v; ui.q = ''; ui.libro = null; ui.notif = false; $('#buscar').value = ''; menu(false); pintarNotif(); render(); window.scrollTo(0, 0) },
  menu: () => menu(!$('#sidebar').classList.contains('open')),
  menuCerrar: () => menu(false),
  campana: () => { ui.notif = !ui.notif; pintarNotif() },
  config: () => {
    menu(false)
    abrirModal('Configuración', 'Datos de demostración guardados en este navegador', `<p class="cfg">Restablecer borra todos los cambios que hayas hecho y vuelve a cargar los pedidos, productos, ingredientes, ingresos y gastos iniciales.</p>
      <div class="m-foot"><button type="button" class="btn-sec" data-a="cerrar">Cerrar</button><button type="button" class="btn-danger" data-a="restablecer">Restablecer datos de demostración</button></div>`, 480)
  },
  restablecer: () => { A.reset(); cerrarModal(); toast('Datos de demostración restablecidos.') },
  salir: () => { menu(false); confirmar('Cerrar sesión', '¿Quieres cerrar la sesión?', 'Cerrar sesión', () => { cerrarSesion(); iniciar() }) },
  olvido: () => abrirModal('Contraseña olvidada', 'El acceso al sistema lo gestiona la administradora.',
    `<p class="cfg">Este es un sistema de uso interno y no tiene recuperación automática de contraseña. Si no recuerdas la tuya, comunícate con la administradora del negocio para que te ayude con el acceso.</p>
     <div class="m-foot"><button type="button" class="btn-primary" data-a="cerrar">Entendido</button></div>`, 440),
})

/* Inicio de sesión */
$('#form-login').addEventListener('submit', (e) => {
  e.preventDefault()
  const u = $('#u').value, c = $('#p').value, er = {}
  if (!u.trim()) er.u = 'Escribe tu usuario.'
  if (!c) er.p = 'Escribe tu contraseña.'; else if (c.length < 4) er.p = 'La contraseña debe tener al menos 4 caracteres.'
  $('#e-u').innerHTML = er.u ? `<span class="msg-err">${er.u}</span>` : ''; $('#e-p').innerHTML = er.p ? `<span class="msg-err">${er.p}</span>` : ''
  $('#u').parentElement.classList.toggle('err', !!er.u); $('#p').parentElement.classList.toggle('err', !!er.p); $('#e-login').innerHTML = ''
  if (er.u || er.p) return
  if (!iniciarSesion(u, c)) { $('#e-login').innerHTML = '<div class="alert-err" role="alert">Usuario o contraseña incorrectos.</div>'; return }
  iniciar()
})
function iniciar() {
  const s = getSesion()
  $('#login').hidden = !!s; $('#app').hidden = !s
  if (s) { $('#perfil-nombre').textContent = s.usuario; $('#perfil-rol').textContent = s.rol; ACC.irA({ v: 'inicio' }) }
  else { $('#u').value = ''; $('#p').value = ''; $('#e-login').innerHTML = $('#e-u').innerHTML = $('#e-p').innerHTML = '' }
}

/* Eventos generales: un solo "oído" para toda la página (delegación de eventos) */
document.addEventListener('click', (e) => {
  if (ui.notif && !e.target.closest('#notif-wrap')) { ui.notif = false; pintarNotif() }
  if (e.target.classList.contains('overlay')) return cerrarModal()
  const el = e.target.closest('[data-a]'); if (!el) return
  const f = ACC[el.dataset.a]; if (f) f(el.dataset, el)
})
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ui.notif) { ui.notif = false; pintarNotif() } })
document.addEventListener('input', (e) => {
  const t = e.target
  if (t.id === 'buscar') { ui.q = t.value; render(); return }
  const caja = t.closest('[data-st]'); if (!caja || !t.name) return
  const st = ui[caja.dataset.st]
  if (t.dataset.k !== undefined) {                       // una línea de producto del pedido
    const it = st.items[+t.dataset.k]; it[t.name] = t.value
    if (t.name === 'pid') { const p = S.productos.find((x) => x.id === t.value); it.nombre = p.nombre; it.precio = p.precio; pintarForm() } else actualizarTotales()
  } else { st[t.name] = t.value; if (t.name === 'id' && st.tipo === 'mov') pintarForm() }
})
document.addEventListener('change', (e) => {
  const t = e.target
  if (t.dataset.c === 'estadoDetalle') { const p = S.pedidos.find((x) => x.id === t.dataset.id); A.setEstado(p.id, t.value); toast(`Pedido #${p.num}: ${t.value}.`) }
})
document.addEventListener('submit', (e) => { e.preventDefault(); const f = SUBMIT[e.target.dataset.f]; if (f) f() })
function actualizarTotales() {
  let tot = 0
  ui.form.items.forEach((it, k) => { const s = (+it.cant || 0) * (+it.precio || 0); tot += s; const el = $('#lt-' + k); if (el) el.textContent = money(s) })
  $('#p-total').textContent = money(tot)
}

iniciar()
