/* pedidos-productos.js - Pantallas Inicio, Pedidos y Productos (con sus formularios) */
const FORMS = {}   // cada formulario sabe dibujarse: FORMS.pedido(), FORMS.producto()...
const SUBMIT = {}  // y qué hacer al guardarlo
const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
function pintarForm() { const [t, s, c, w] = FORMS[ui.form.tipo](); abrirModal(t, s, c, w) }
const errTxt = (e) => (e ? `<span class="msg-err">${e}</span>` : '')

/* ---------- INICIO ---------- */
function pInicio() {
  const mes = HOY.slice(0, 7), mA = addDays(mes + '-01', -1).slice(0, 7)
  const dias = [6, 5, 4, 3, 2, 1, 0].map((n) => addDays(HOY, -n)), vd = dias.map((d) => sum(between(S.ingresos, d, d)))
  const hoy = vd[6], ayer = vd[5], max = Math.max(...vd, 1)
  const im = sum(between(S.ingresos, mes + '-01', mes + '-31')), imA = sum(between(S.ingresos, mA + '-01', mA + '-31'))
  const gm = sum(between(S.gastos, mes + '-01', mes + '-31')), gmA = sum(between(S.gastos, mA + '-01', mA + '-31'))
  const pend = S.pedidos.filter((p) => p.estado === 'Pendiente').length, prep = S.pedidos.filter((p) => p.estado === 'En preparación').length
  const top = {}; between(S.pedidos, dias[0], HOY).forEach((p) => p.items.forEach((i) => { top[i.nombre] = (top[i.nombre] || 0) + i.cant }))
  const tl = Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 4), tmax = tl[0] ? tl[0][1] : 1
  const alertas = S.ingredientes.filter((i) => estadoStock(i) !== 'Stock normal').slice(0, 4)
  const f = new Date(HOY + 'T12:00:00').toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  return head('¡Bienvenida de nuevo!', `Aquí tienes un resumen de tu negocio · ${f.charAt(0).toUpperCase() + f.slice(1)}`, `<button type="button" class="btn-primary" data-a="nuevoPedido">${ic('mas', 18)} Nuevo pedido</button>`) + `
  <div class="grid4">
    ${stat('bolsa', 'y', 'Ventas del día', money(hoy), pct(hoy, ayer, 'vs. ayer'), hoy >= ayer ? 'g' : 'r')}
    ${stat('paquete', 'o', 'Pedidos pendientes', pend, `${prep} en preparación`, 'o')}
    ${stat('tendencia', 'g', 'Ingresos del mes', money(im), pct(im, imA, 'vs. octubre'), 'g')}
    ${stat('cartera', 'r', 'Gastos del mes', money(gm), pct(gm, gmA, 'vs. octubre'), gm <= gmA ? 'g' : 'r')}
  </div>
  <div class="dash2">
    <div class="card pad"><div class="ch"><div><h3>Ventas de los últimos 7 días</h3><small class="m">Total semana: ${money(sum(vd, (x) => x))}</small></div><span class="chip static">${ic('calendario', 14)} ${dias[0].slice(8)} - ${HOY.slice(8)} nov</span></div>
      <div class="bars">${vd.map((v, i) => `<div><div class="bar1${v === max && v > 0 ? ' max' : ''}" style="height:${Math.max(4, (v / max) * 140)}px" title="${money(v)}"></div><span>${DIAS[new Date(dias[i] + 'T12:00:00').getDay()]}</span></div>`).join('')}</div></div>
    <div class="card pad"><h3>Productos más vendidos</h3>
      ${tl.map(([n, u]) => `<div class="tp"><div><span>${n}</span><b>${u} und.</b></div><div class="track"><i style="width:${(u / tmax) * 100}%"></i></div></div>`).join('') || '<p class="empty">Sin ventas en los últimos 7 días.</p>'}</div>
    <div class="card pad"><div class="ch"><h3>Pedidos recientes</h3><button type="button" class="link" data-a="irA" data-v="pedidos">Ver todos →</button></div>
      <table class="tbl"><thead><tr><th>Pedido</th><th>Cliente</th><th>Total</th><th>Estado</th></tr></thead><tbody>
        ${S.pedidos.slice(0, 4).map((p) => `<tr><td>#${p.num}</td><td>${esc(p.cliente)}</td><td>${money(total(p))}</td><td>${badge(p.estado)}</td></tr>`).join('')}</tbody></table></div>
    <div class="card pad"><h3 class="al">${ic('alerta')} Alertas de inventario</h3>
      ${alertas.map((i) => `<div class="alert"><div><b>${i.nombre}</b><small>${i.cant} ${i.unidad === 'und.' ? 'und. disponibles' : `${i.unidad} de ${i.min} ${i.unidad} mín.`}</small></div>${badge(estadoStock(i))}</div>`).join('') || '<p class="empty">Sin alertas: todo el inventario está en orden.</p>'}</div>
  </div>`
}

/* ---------- PEDIDOS ---------- */
const SIGUIENTE = { Pendiente: 'En preparación', 'En preparación': 'Entregado' }
function pPedidos() {
  const cnt = (e) => S.pedidos.filter((p) => p.estado === e).length
  const d1 = ui.rango === '7' ? addDays(HOY, -6) : ui.rango === '30' ? addDays(HOY, -29) : '0000'
  const q = ui.q.toLowerCase()
  const filas = S.pedidos.filter((p) => (ui.tabPed === 'Todos' || p.estado === ui.tabPed) && p.fecha.slice(0, 10) >= d1 && (!q || (p.cliente + ' #' + p.num).toLowerCase().includes(q)))
  const rango = ui.rango === '7' ? 'Últimos 7 días' : ui.rango === '30' ? 'Últimos 30 días' : 'Todo el historial'
  return head('Pedidos', 'Gestiona y da seguimiento a los pedidos recibidos por WhatsApp y otros medios', `<button type="button" class="btn-primary" data-a="nuevoPedido">${ic('mas', 18)} Nuevo pedido</button>`) + `
  <div class="bar">${tabs([['Todos', `Todos (${S.pedidos.length})`], ['Pendiente', `Pendientes (${cnt('Pendiente')})`], ['En preparación', `En preparación (${cnt('En preparación')})`], ['Entregado', `Entregados (${cnt('Entregado')})`]], ui.tabPed, 'tabPed')}
    <button type="button" class="chip" data-a="rango">${ic('calendario', 15)} ${rango}</button></div>
  <div class="card tcard"><table class="tbl"><thead><tr><th># Pedido</th><th>Cliente</th><th>Fecha y hora</th><th>Productos</th><th>Estado</th><th>Total</th><th>Acciones</th></tr></thead><tbody>
    ${filas.map((p) => `<tr><td>#${p.num}</td><td>${esc(p.cliente)}</td><td>${fdt(p.fecha)}</td><td>${units(p)} producto${units(p) > 1 ? 's' : ''}</td>
      <td>${SIGUIENTE[p.estado] ? badge(p.estado, `style="cursor:pointer" title="Pasar a «${SIGUIENTE[p.estado]}»" data-a="avanzar" data-id="${p.id}"`) : badge(p.estado)}</td><td>${money(total(p))}</td>
      <td class="acts"><button type="button" class="ib" aria-label="Ver" data-a="verPedido" data-id="${p.id}">${ic('ojo', 18)}</button><button type="button" class="ib" aria-label="Editar" data-a="editarPedido" data-id="${p.id}">${ic('lapiz', 18)}</button><button type="button" class="ib red" aria-label="Eliminar" data-a="borrarPedido" data-id="${p.id}">${ic('basura', 18)}</button></td></tr>`).join('')
      || '<tr><td colspan="7" class="empty">No hay pedidos que coincidan con el filtro.</td></tr>'}</tbody></table></div>`
}
Object.assign(ACC, {
  tabPed: (d) => { ui.tabPed = d.v; render() },
  rango: () => { ui.rango = ui.rango === '7' ? '30' : ui.rango === '30' ? 'todo' : '7'; render() },
  avanzar: (d) => { const p = S.pedidos.find((x) => x.id === d.id); A.setEstado(p.id, SIGUIENTE[p.estado]); toast(`Pedido #${p.num}: ${SIGUIENTE[p.estado]}.`) },
  borrarPedido: (d) => { const p = S.pedidos.find((x) => x.id === d.id); confirmar('Eliminar pedido', `¿Eliminar el pedido #${p.num} de ${p.cliente}? Esta acción no se puede deshacer.`, 'Eliminar', () => { A.delPedido(p.id); toast(`Pedido #${p.num} eliminado.`) }) },
  nuevoPedido: () => {
    const l = S.productos.find((x) => x.disponible) || {}
    ui.form = { tipo: 'pedido', cliente: '', fecha: `${HOY}T${new Date().toTimeString().slice(0, 5)}`, estado: 'Pendiente', items: [{ pid: l.id, nombre: l.nombre, cant: 1, precio: l.precio }], err: {} }; pintarForm()
  },
  editarPedido: (d) => {
    const p = S.pedidos.find((x) => x.id === d.id)
    ui.form = { tipo: 'pedido', id: p.id, num: p.num, cliente: p.cliente, fecha: p.fecha.replace(' ', 'T'), estado: p.estado, items: p.items.map((i) => ({ ...i })), err: {} }; pintarForm()
  },
  pAgregar: () => { const l = S.productos.find((x) => x.disponible); if (l) { ui.form.items.push({ pid: l.id, nombre: l.nombre, cant: 1, precio: l.precio }); pintarForm() } },
  pQuitar: (d) => { ui.form.items.splice(+d.k, 1); pintarForm() },
  pMas: (d) => { const i = ui.form.items[+d.k]; i.cant = (+i.cant || 0) + 1; pintarForm() },
  pMenos: (d) => { const i = ui.form.items[+d.k]; i.cant = Math.max(1, (+i.cant || 1) - 1); pintarForm() },
  verPedido: (d) => detallePedido(d.id),
})
FORMS.pedido = () => {
  const f = ui.form, e = f.err || {}
  const opts = S.productos.filter((p) => p.disponible || f.items.some((i) => i.pid === p.id))
  const tot = f.items.reduce((s, i) => s + (+i.cant || 0) * (+i.precio || 0), 0)
  const clientes = [...new Set(S.pedidos.map((p) => p.cliente))].sort()
  return [f.id ? `Editar pedido #${f.num}` : 'Nuevo pedido', 'Registra un pedido recibido por WhatsApp u otro medio', `
  <form data-f="pedido" data-st="form" novalidate>
    <div class="row2">
      ${campo('Cliente', e.cliente, `<div class="ctl">${ic('usuario', 18)}<input list="cl" name="cliente" value="${esc(f.cliente)}" placeholder="Selecciona o escribe un cliente"><datalist id="cl">${clientes.map((c) => `<option value="${esc(c)}">`).join('')}</datalist></div>`)}
      ${campo('Fecha y hora', e.fecha, `<div class="ctl">${ic('calendario', 18)}<input type="datetime-local" name="fecha" value="${f.fecha}"></div>`)}
    </div>
    <p class="lbl">Productos del pedido</p>
    ${f.items.map((it, k) => `<div class="line">
      <select class="inp grow" name="pid" data-k="${k}">${opts.map((p) => `<option value="${p.id}"${p.id === it.pid ? ' selected' : ''}>${p.nombre}</option>`).join('')}</select>
      <div class="step"><button type="button" data-a="pMenos" data-k="${k}" aria-label="Menos">${ic('menos', 14)}</button><input name="cant" data-k="${k}" value="${it.cant}" aria-label="Cantidad"><button type="button" data-a="pMas" data-k="${k}" aria-label="Más">${ic('mas', 14)}</button></div>
      <label class="pr">$<input name="precio" data-k="${k}" value="${it.precio}" aria-label="Precio unitario"></label>
      <b class="lt" id="lt-${k}">${money((+it.cant || 0) * (+it.precio || 0))}</b>
      ${f.items.length > 1 ? `<button type="button" class="ib" aria-label="Quitar" data-a="pQuitar" data-k="${k}">${ic('x', 16)}</button>` : ''}</div>`).join('')}
    ${errTxt(e.items)}
    <button type="button" class="add" data-a="pAgregar">${ic('mas', 16)} Agregar otro producto</button>
    <div class="tot"><div><b>Total del pedido</b><small>Se calcula automáticamente</small></div><strong id="p-total">${money(tot)}</strong></div>
    <div class="estado-row"><b>${f.id ? 'Estado:' : 'Estado inicial:'}</b>${f.id ? `<select class="inp" name="estado">${ESTADOS.map((s) => `<option${s === f.estado ? ' selected' : ''}>${s}</option>`).join('')}</select>` : badge('Pendiente')}</div>
    <div class="m-foot"><button type="button" class="btn-sec" data-a="cerrar">Cancelar</button><button type="submit" class="btn-primary">${ic('mas', 18)} Guardar pedido</button></div>
  </form>`, 640]
}
SUBMIT.pedido = () => {
  const f = ui.form, e = {}
  if (f.cliente.trim().length < 2) e.cliente = 'Escribe o selecciona el cliente.'
  if (!f.fecha) e.fecha = 'Indica la fecha y hora.'
  if (!f.items.length) e.items = 'Agrega al menos un producto.'
  else if (f.items.some((i) => !i.pid || !(+i.cant >= 1) || !Number.isInteger(+i.cant) || i.precio === '' || !(+i.precio >= 0))) e.items = 'Revisa productos, cantidades (enteras, mínimo 1) y precios.'
  f.err = e; if (Object.keys(e).length) { pintarForm(); return toast('Corrige los campos marcados.', 'err') }
  A.savePedido({ id: f.id, cliente: f.cliente.trim(), fecha: f.fecha.replace('T', ' '), estado: f.estado, items: f.items.map((i) => ({ ...i, cant: +i.cant, precio: +i.precio })) })
  toast(f.id ? `Pedido #${f.num} actualizado.` : 'Pedido registrado correctamente.'); cerrarModal()
}
function detallePedido(id) {
  const p = S.pedidos.find((x) => x.id === id)
  abrirModal(`Pedido #${p.num}`, `${esc(p.cliente)} · ${fdt(p.fecha)}`, `
    <table class="tbl mini"><thead><tr><th>Producto</th><th>Cant.</th><th>Precio</th><th>Subtotal</th></tr></thead><tbody>${p.items.map((i) => `<tr><td>${i.nombre}</td><td>${i.cant}</td><td>${money(i.precio)}</td><td>${money(i.cant * i.precio)}</td></tr>`).join('')}</tbody></table>
    <div class="tot"><div><b>Total del pedido</b></div><strong>${money(total(p))}</strong></div>
    <div class="estado-row"><b>Estado:</b><select class="inp" data-c="estadoDetalle" data-id="${p.id}">${ESTADOS.map((s) => `<option${s === p.estado ? ' selected' : ''}>${s}</option>`).join('')}</select></div>
    <div class="m-foot"><button type="button" class="btn-sec" data-a="cerrar">Cerrar</button><button type="button" class="btn-primary" data-a="editarPedido" data-id="${p.id}">${ic('lapiz', 16)} Editar pedido</button></div>`, 560)
}

/* ---------- PRODUCTOS ---------- */
function pProductos() {
  const q = ui.q.toLowerCase(), nd = S.productos.filter((p) => p.disponible).length
  const filas = S.productos.filter((p) => (ui.tabProd === 'Todos' || (ui.tabProd === 'D' ? p.disponible : !p.disponible)) && (!q || p.nombre.toLowerCase().includes(q)))
  const olla = '<svg width="58" height="58" viewBox="7 2 70 70" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M30 12c-3 4 3 7 0 11M42 12c-3 4 3 7 0 11M54 12c-3 4 3 7 0 11"/><path d="M12 38h60"/><path d="M21 38c0 15 8 24 21 24s21-9 21-24"/></svg>'
  return head('Productos', 'Administra los sancochos que ofrece el negocio, sus precios y disponibilidad', `<button type="button" class="btn-primary" data-a="nuevoProducto">${ic('mas', 18)} Nuevo producto</button>`) + `
  <div class="bar">${tabs([['Todos', `Todos (${S.productos.length})`], ['D', `Disponibles (${nd})`], ['I', `Inactivos (${S.productos.length - nd})`]], ui.tabProd, 'tabProd')}</div>
  <div class="grid3">${filas.map((p) => `<div class="card pcard"><div class="pimg">${olla}</div>
    <div class="ptop"><h3>${esc(p.nombre)}</h3>${badge(p.disponible ? 'Disponible' : 'Inactivo')}</div><p>${esc(p.desc)}</p>
    <div class="pbot"><b>${money(p.precio)}</b><span>${interruptor(p.disponible, 'switchProd', p.id)}<button type="button" class="ib" aria-label="Editar" data-a="editarProducto" data-id="${p.id}">${ic('lapiz', 18)}</button></span></div></div>`).join('') || '<p class="empty">No hay productos que coincidan.</p>'}</div>`
}
Object.assign(ACC, {
  tabProd: (d) => { ui.tabProd = d.v; render() },
  switchProd: (d) => { const p = S.productos.find((x) => x.id === d.id); A.saveProducto({ ...p, disponible: !p.disponible }); toast(`${p.nombre}: ${!p.disponible ? 'disponible' : 'inactivo'}.`) },
  nuevoProducto: () => { ui.form = { tipo: 'producto', nombre: '', desc: '', precio: '', categoria: 'Sancochos', disponible: true, err: {} }; pintarForm() },
  editarProducto: (d) => { const p = S.productos.find((x) => x.id === d.id); ui.form = { tipo: 'producto', ...p, err: {} }; pintarForm() },
  swForm: () => { ui.form.disponible = !ui.form.disponible; pintarForm() },
})
FORMS.producto = () => {
  const f = ui.form, e = f.err || {}
  return [f.id ? 'Editar producto' : 'Nuevo producto', 'Agrega un sancocho al menú del negocio', `
  <form data-f="producto" data-st="form" novalidate>
    ${campo('Nombre del producto', e.nombre, `<input class="inp" name="nombre" value="${esc(f.nombre)}" placeholder="Ej: Sancocho de gallina">`)}
    ${campo('Descripción', e.desc, `<textarea class="inp" name="desc" rows="3" placeholder="Ingredientes y presentación del plato">${esc(f.desc)}</textarea>`)}
    <div class="row2">${campo('Precio', e.precio, `<input class="inp" type="number" min="0" name="precio" value="${f.precio}" placeholder="$ 0">`)}
      ${campo('Categoría', '', '<select class="inp" name="categoria"><option>Sancochos</option></select>')}</div>
    <div class="toggle-row"><div><b>Producto disponible</b><small>Se muestra al registrar pedidos</small></div>${interruptor(f.disponible, 'swForm')}</div>
    <div class="m-foot"><button type="button" class="btn-sec" data-a="cerrar">Cancelar</button><button type="submit" class="btn-primary">${ic('mas', 18)} Guardar producto</button></div>
  </form>`, 560]
}
SUBMIT.producto = () => {
  const f = ui.form, e = {}, n = f.nombre.trim()
  if (n.length < 3) e.nombre = 'El nombre debe tener al menos 3 caracteres.'
  else if (S.productos.some((p) => p.id !== f.id && p.nombre.toLowerCase() === n.toLowerCase())) e.nombre = 'Ya existe un producto con ese nombre.'
  if (!f.desc.trim()) e.desc = 'Agrega una descripción.'
  if (f.precio === '' || !(+f.precio > 0)) e.precio = 'Indica un precio mayor a 0.'
  f.err = e; if (Object.keys(e).length) { pintarForm(); return toast('Corrige los campos marcados.', 'err') }
  A.saveProducto({ id: f.id, nombre: n, desc: f.desc.trim(), precio: +f.precio, categoria: f.categoria, disponible: f.disponible })
  toast(f.id ? 'Producto actualizado.' : 'Producto creado correctamente.'); cerrarModal()
}
