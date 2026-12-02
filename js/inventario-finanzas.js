/* inventario-finanzas.js - Pantallas Inventario, Ingresos, Gastos e Informes */

/* ---------- INVENTARIO ---------- */
function pInventario() {
  const q = ui.q.toLowerCase(), filas = S.ingredientes.filter((i) => !q || i.nombre.toLowerCase().includes(q))
  const bajos = S.ingredientes.filter((i) => estadoStock(i) === 'Stock bajo'), ago = S.ingredientes.filter((i) => estadoStock(i) === 'Agotado')
  const ultima = S.ingredientes.reduce((a, i) => (i.fecha > a ? i.fecha : a), '')
  return head('Inventario', 'Controla los ingredientes disponibles para preparar los sancochos', `<button type="button" class="btn-primary" data-a="nuevoMov">${ic('mas', 18)} Registrar movimiento</button>`) + `
  <div class="grid3">
    ${stat('lista', 'y', 'Ingredientes registrados', S.ingredientes.length, `Actualizado ${fdate(ultima)}`)}
    ${stat('alerta', 'o', 'Con poco stock', bajos.length, bajos.map((i) => i.nombre).join(' y ') || 'Todo en orden', bajos.length ? 'o' : 'g')}
    ${stat('paquete', 'r', 'Agotados', ago.length, ago.map((i) => i.nombre).join(' y ') || 'Ninguno', ago.length ? 'r' : 'g')}
  </div>
  <div class="card tcard"><table class="tbl"><thead><tr><th>Ingrediente</th><th>Cantidad disponible</th><th>Stock mínimo</th><th>Estado</th><th>Última actualización</th><th>Movimientos</th></tr></thead><tbody>
    ${filas.map((i) => `<tr><td>${i.nombre}</td><td>${i.cant} ${i.unidad}</td><td>${i.min} ${i.unidad}</td><td>${badge(estadoStock(i))}</td><td>${fdate(i.fecha)}</td>
      <td class="acts"><button type="button" class="ib" aria-label="Editar stock mínimo" title="Editar stock mínimo" data-a="minimo" data-id="${i.id}">${ic('lapiz', 18)}</button><button type="button" class="ib" aria-label="Registrar movimiento" title="Registrar movimiento" data-a="nuevoMov" data-id="${i.id}">${ic('flecha', 18)}</button></td></tr>`).join('')
      || '<tr><td colspan="6" class="empty">No hay ingredientes que coincidan.</td></tr>'}</tbody></table></div>`
}
Object.assign(ACC, {
  nuevoMov: (d) => { ui.form = { tipo: 'mov', mov: 'Entrada', id: d.id || '', cant: '', fecha: HOY, err: {} }; pintarForm() },
  movTipo: (d) => { ui.form.mov = d.v; pintarForm() },
  minimo: (d) => {
    const i = S.ingredientes.find((x) => x.id === d.id), v = window.prompt(`Stock mínimo de ${i.nombre} (${i.unidad}):`, i.min); if (v === null) return
    if (v.trim() === '' || isNaN(+v) || +v < 0) return toast('Ingresa un número válido (0 o mayor).', 'err')
    A.setMin(i.id, +v); toast(`Stock mínimo de ${i.nombre} actualizado.`)
  },
})
FORMS.mov = () => {
  const f = ui.form, e = f.err || {}, ing = S.ingredientes.find((i) => i.id === f.id)
  return ['Registrar movimiento', 'Registra entradas y salidas de ingredientes', `
  <form data-f="mov" data-st="form" novalidate>
    <p class="lbl">Tipo de movimiento</p>
    <div class="seg">${['Entrada', 'Salida'].map((t) => `<button type="button" class="${f.mov === t ? 'on' : ''}" data-a="movTipo" data-v="${t}">${t}</button>`).join('')}</div>
    ${campo('Ingrediente', e.id, `<select class="inp" name="id"><option value="">Selecciona un ingrediente</option>${S.ingredientes.map((i) => `<option value="${i.id}"${i.id === f.id ? ' selected' : ''}>${i.nombre}</option>`).join('')}</select>`)}
    <div class="row2">${campo('Cantidad', e.cant, `<input class="inp" type="number" min="0" step="0.5" name="cant" value="${f.cant}" placeholder="0">`)}
      ${campo('Unidad', '', `<input class="inp" value="${ing ? ing.unidad : 'kg'}" readonly>`)}</div>
    ${campo('Fecha', e.fecha, `<div class="ctl">${ic('calendario', 18)}<input type="date" name="fecha" value="${f.fecha}"></div>`)}
    <div class="m-foot"><button type="button" class="btn-sec" data-a="cerrar">Cancelar</button><button type="submit" class="btn-primary">${ic('mas', 18)} Registrar movimiento</button></div>
  </form>`, 520]
}
SUBMIT.mov = () => {
  const f = ui.form, e = {}, ing = S.ingredientes.find((i) => i.id === f.id)
  if (!ing) e.id = 'Selecciona un ingrediente.'
  if (f.cant === '' || !(+f.cant > 0)) e.cant = 'Indica una cantidad mayor a 0.'
  else if (f.mov === 'Salida' && ing && +f.cant > ing.cant) e.cant = `No hay suficiente: disponible ${ing.cant} ${ing.unidad}`
  if (!f.fecha) e.fecha = 'Indica la fecha.'
  f.err = e; if (Object.keys(e).length) { pintarForm(); return toast('Corrige los campos marcados.', 'err') }
  A.mov({ tipo: f.mov, id: f.id, cant: +f.cant, fecha: f.fecha }); toast(`${f.mov} registrada: ${f.cant} ${ing.unidad} de ${ing.nombre}.`); cerrarModal()
}

/* ---------- INGRESOS y GASTOS (misma pantalla, cambia el tipo) ---------- */
const libroVacio = () => ({ id: null, desc: '', valor: '', fecha: HOY, cat: '', err: {} })
function pLibro(tipo) {
  const ing = tipo === 'ingresos', datos = S[tipo], f = ui.libro || (ui.libro = libroVacio()), e = f.err || {}, nom = ing ? 'ingreso' : 'gasto'
  const T = (a, b) => sum(between(datos, a, b)), mes = HOY.slice(0, 7), mA = addDays(mes + '-01', -1).slice(0, 7)
  const hoy = T(HOY, HOY), ayer = T(addDays(HOY, -1), addDays(HOY, -1)), sem = T(addDays(HOY, -6), HOY), semA = T(addDays(HOY, -13), addDays(HOY, -7))
  const mm = T(mes + '-01', mes + '-31'), mmA = T(mA + '-01', mA + '-31'), q = ui.q.toLowerCase()
  const filas = datos.filter((x) => !q || (x.desc + (x.cat || '')).toLowerCase().includes(q)).slice().sort((a, b) => b.fecha.localeCompare(a.fecha))
  const hoyDesc = between(datos, HOY, HOY).map((x) => x.desc.split(' en ')[0]).join(', ') || 'Sin gastos hoy'
  const bien = (a, b) => (ing ? a >= b : a <= b) ? 'g' : 'r'
  return head(ing ? 'Ingresos' : 'Gastos', ing ? 'Registra y consulta el dinero que recibe el negocio por sus ventas' : 'Registra el dinero que sale del negocio: compras, transporte y otros gastos', `<button type="button" class="btn-primary" data-a="libroNuevo">${ic('mas', 18)} Registrar ${nom}</button>`) + `
  <div class="grid3">
    ${stat(ing ? 'bolsa' : 'cartera', ing ? 'y' : 'r', `${ing ? 'Ingresos' : 'Gastos'} de hoy`, money(hoy), ing ? pct(hoy, ayer, 'vs. ayer') : hoyDesc, ing ? bien(hoy, ayer) : 'm')}
    ${stat(ing ? 'tendencia' : 'paquete', ing ? 'g' : 'o', `${ing ? 'Ingresos' : 'Gastos'} de la semana`, money(sem), pct(sem, semA, 'vs. semana anterior'), bien(sem, semA))}
    ${stat(ing ? 'cartera' : 'grafico', 'y', `${ing ? 'Ingresos' : 'Gastos'} del mes`, money(mm), pct(mm, mmA, 'vs. octubre'), bien(mm, mmA))}
  </div>
  <div class="split">
    <div class="card tcard"><div class="ch"><h3>Historial de ${tipo}</h3><span>Noviembre 2026</span></div>
      <div class="scroll"><table class="tbl"><thead><tr><th>Fecha</th>${ing ? '' : '<th>Categoría</th>'}<th>Descripción</th><th>Valor</th><th></th></tr></thead><tbody>
        ${filas.map((x) => `<tr><td>${fdate(x.fecha)}</td>${ing ? '' : `<td>${badge(x.cat)}</td>`}<td>${esc(x.desc)}</td><td>${money(x.valor)}</td>
          <td class="acts"><button type="button" class="ib" aria-label="Editar" data-a="libroEditar" data-id="${x.id}">${ic('lapiz', 17)}</button><button type="button" class="ib red" aria-label="Eliminar" data-a="libroBorrar" data-id="${x.id}">${ic('basura', 17)}</button></td></tr>`).join('')
          || '<tr><td colspan="5" class="empty">No hay registros.</td></tr>'}</tbody></table></div></div>
    <form class="card side" data-f="libro" data-st="libro" novalidate><h3>${f.id ? `Editar ${nom}` : `Registrar ${nom}`}</h3>
      ${ing ? '' : campo('Categoría', e.cat, `<select class="inp" name="cat"><option value="">Selecciona una categoría</option>${CATS.map((c) => `<option${c === f.cat ? ' selected' : ''}>${c}</option>`).join('')}</select>`)}
      ${campo('Descripción', e.desc, `<input id="f-desc" class="inp" name="desc" value="${esc(f.desc)}" placeholder="${ing ? 'Ej: Ventas del día' : 'Ej: Compra de ingredientes'}">`)}
      ${campo('Valor', e.valor, `<input class="inp" type="number" min="0" name="valor" value="${f.valor}" placeholder="$ 0">`)}
      ${campo('Fecha', e.fecha, `<input class="inp" type="date" name="fecha" value="${f.fecha}">`)}
      <button class="btn-primary full" type="submit">${ic('mas', 18)} ${f.id ? 'Guardar cambios' : `Guardar ${nom}`}</button>
      ${f.id ? '<button type="button" class="btn-sec full" data-a="libroNuevo">Cancelar edición</button>' : ''}</form>
  </div>`
}
Object.assign(ACC, {
  libroNuevo: () => { ui.libro = libroVacio(); render(); const c = $('#f-desc'); if (c) c.focus() },
  libroEditar: (d) => { const x = S[ui.seccion].find((y) => y.id === d.id); ui.libro = { id: x.id, desc: x.desc, valor: x.valor, fecha: x.fecha, cat: x.cat || '', err: {} }; render() },
  libroBorrar: (d) => {
    const x = S[ui.seccion].find((y) => y.id === d.id), col = ui.seccion, nom = col === 'ingresos' ? 'Ingreso' : 'Gasto'
    confirmar(`Eliminar ${nom.toLowerCase()}`, `¿Eliminar «${x.desc}» por ${money(x.valor)}?`, 'Eliminar', () => { if (ui.libro && ui.libro.id === x.id) ui.libro = null; A.delLibro(col, x.id); toast(`${nom} eliminado.`) })
  },
})
SUBMIT.libro = () => {
  const f = ui.libro, col = ui.seccion, ing = col === 'ingresos', e = {}
  if (f.desc.trim().length < 3) e.desc = 'Describe el movimiento (mínimo 3 caracteres).'
  if (f.valor === '' || !(+f.valor > 0)) e.valor = 'Indica un valor mayor a 0.'
  if (!f.fecha) e.fecha = 'Indica la fecha.'
  if (!ing && !f.cat) e.cat = 'Selecciona una categoría.'
  f.err = e; if (Object.keys(e).length) { render(); return toast('Corrige los campos marcados.', 'err') }
  const viejo = S[col].find((x) => x.id === f.id)
  ui.libro = null
  A.saveLibro(col, { ...viejo, id: f.id || undefined, desc: f.desc.trim(), valor: +f.valor, fecha: f.fecha, ...(ing ? {} : { cat: f.cat }) })
  toast(`${ing ? 'Ingreso' : 'Gasto'} ${f.id ? 'actualizado' : 'registrado'} correctamente.`)
}

/* ---------- INFORMES ---------- */
const MES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
function periodo(p) {
  const y = HOY.slice(0, 4), m = HOY.slice(0, 7)
  if (p === 'S') return { d1: addDays(HOY, -6), d2: HOY, pd1: addDays(HOY, -13), pd2: addDays(HOY, -7), lbl: 'Últimos 7 días', vs: 'vs. semana anterior', col: 'día', del: 'de la semana', B: [6, 5, 4, 3, 2, 1, 0].map((n) => { const d = addDays(HOY, -n); return [DIAS[new Date(d + 'T12:00:00').getDay()], d, d] }) }
  if (p === 'A') return { d1: y + '-01-01', d2: y + '-12-31', pd1: +y - 1 + '-01-01', pd2: +y - 1 + '-12-31', lbl: y, vs: 'vs. año anterior', col: 'mes', del: 'del año', B: MES.map((n, i) => [n, `${y}-${pad(i + 1)}-01`, `${y}-${pad(i + 1)}-31`]) }
  const pm = addDays(m + '-01', -1).slice(0, 7)
  return { d1: m + '-01', d2: m + '-31', pd1: pm + '-01', pd2: pm + '-31', lbl: `${MESES[+m.slice(5) - 1]} ${y}`, vs: 'vs. octubre', col: 'semana', del: 'del mes', B: [[1, 7], [8, 14], [15, 21], [22, 31]].map(([a, b], i) => [`Sem ${i + 1}`, `${m}-${pad(a)}`, `${m}-${pad(b)}`]) }
}
function pInformes() {
  const P0 = periodo(ui.periodo), P = { ...P0, B: P0.B.filter((b) => b[1] <= HOY) }
  const T = (L, a, b) => sum(between(L, a, b)), ing = T(S.ingresos, P.d1, P.d2), gas = T(S.gastos, P.d1, P.d2), ped = between(S.pedidos, P.d1, P.d2)
  const ingA = T(S.ingresos, P.pd1, P.pd2), gasA = T(S.gastos, P.pd1, P.pd2), pedA = between(S.pedidos, P.pd1, P.pd2).length
  const bk = P.B.map(([l, a, b]) => ({ l, i: T(S.ingresos, a, b), g: T(S.gastos, a, b) })), mx = Math.max(...bk.map((b) => Math.max(b.i, b.g)), 1), gmax = Math.max(...bk.map((b) => b.i - b.g), 1)
  const x = (i) => 60 + (i * 480) / Math.max(1, bk.length - 1), y = (v) => 150 - (v / mx) * 120
  const linea = (k) => bk.map((b, i) => `${i ? 'L' : 'M'}${x(i)} ${y(b[k])}`).join(' ')
  const cat = CATS.map((c) => [c, sum(between(S.gastos, P.d1, P.d2).filter((g) => g.cat === c))]), R = 52, C = 2 * Math.PI * R, col = ['var(--wine)', 'var(--mustard)', 'var(--tan)']; let off = 0
  const pr = {}; ped.forEach((o) => o.items.forEach((i) => { const r = pr[i.nombre] || (pr[i.nombre] = { u: 0, v: 0 }); r.u += i.cant; r.v += i.cant * i.precio }))
  const tp = Object.entries(pr).sort((a, b) => b[1].v - a[1].v).slice(0, 5), tv = sum(Object.values(pr), (r) => r.v) || 1, gan = ing - gas
  const mejor = Math.max(...bk.map((z) => z.i - z.g))
  const dona = gas > 0 ? cat.map(([c, v], i) => { const l = (v / gas) * C, s = `<circle cx="70" cy="70" r="${R}" stroke="${col[i]}" stroke-dasharray="${l} ${C - l}" stroke-dashoffset="${-off}"/>`; off += l; return s }).join('') : `<circle cx="70" cy="70" r="${R}" stroke="var(--line)"/>`
  return head('Informes', 'Consulta el rendimiento del negocio: ventas, ingresos, gastos y ganancias', `<div class="tabs">${[['S', 'Semana'], ['M', 'Mes'], ['A', 'Año']].map(([k, l]) => `<button type="button" class="pill${ui.periodo === k ? ' on' : ''}" data-a="periodo" data-v="${k}">${l}</button>`).join('')}<span class="chip static">${ic('calendario', 15)} ${P.lbl}</span></div>`) + `
  <div class="grid4">
    ${stat('bolsa', 'y', `Pedidos ${P.del}`, ped.length, pct(ped.length, pedA, P.vs), ped.length >= pedA ? 'g' : 'r')}
    ${stat('tendencia', 'g', 'Ingresos', money(ing), pct(ing, ingA, P.vs), ing >= ingA ? 'g' : 'r')}
    ${stat('cartera', 'r', 'Gastos', money(gas), pct(gas, gasA, P.vs), gas <= gasA ? 'g' : 'r')}
    ${stat('grafico', 'y', 'Ganancias', money(gan), pct(gan, ingA - gasA, P.vs), gan >= ingA - gasA ? 'g' : 'r')}
  </div>
  <div class="dash2">
    <div class="card pad"><div class="ch"><div><h3>Ingresos vs. gastos por ${P.col}</h3><small class="m">Ventas por periodo · ${P.lbl}</small></div><span class="lg"><i class="d1"></i> Ingresos <i class="d2"></i> Gastos</span></div>
      <svg viewBox="0 0 600 190" class="lchart">${[30, 70, 110, 150].map((v) => `<line x1="20" x2="580" y1="${v}" y2="${v}" stroke="var(--line)"/>`).join('')}
        <path d="${linea('i')}" fill="none" stroke="var(--wine)" stroke-width="2.5"/><path d="${linea('g')}" fill="none" stroke="var(--mustard)" stroke-width="2.5"/>
        ${bk.map((b, i) => `<g><circle cx="${x(i)}" cy="${y(b.i)}" r="5" fill="#fff" stroke="var(--wine)" stroke-width="2.5"/><circle cx="${x(i)}" cy="${y(b.g)}" r="5" fill="#fff" stroke="var(--mustard)" stroke-width="2.5"/><text x="${x(i)}" y="180" text-anchor="middle" font-size="11" fill="var(--muted)">${b.l} · ${moneyM(b.i)}</text></g>`).join('')}</svg></div>
    <div class="card pad"><h3>Gastos por categoría</h3><div class="donut"><svg viewBox="0 0 140 140" width="150" height="150"><g transform="rotate(-90 70 70)" fill="none" stroke-width="18">${dona}</g>
      <text x="70" y="68" text-anchor="middle" font-size="14" font-weight="700" fill="var(--wine)">${moneyM(gas)}</text><text x="70" y="82" text-anchor="middle" font-size="9" fill="var(--muted)">en gastos</text></svg>
      <div class="leg">${cat.map(([c, v], i) => `<div><i style="background:${col[i]}"></i><span><b>${c}</b><small>${gas ? Math.round((v / gas) * 100) : 0}%</small></span></div>`).join('')}</div></div></div>
    <div class="card pad"><h3>Productos más vendidos ${P.del}</h3>
      <table class="tbl"><thead><tr><th>Producto</th><th>Unidades</th><th>Ingresos</th><th>Participación</th></tr></thead><tbody>
        ${tp.map(([n, r]) => `<tr><td>${n}</td><td>${r.u}</td><td>${money(r.v)}</td><td><div class="part"><div class="track"><i style="width:${(r.v / tv) * 100}%"></i></div><span>${((r.v / tv) * 100).toFixed(1)}%</span></div></td></tr>`).join('') || '<tr><td colspan="4" class="empty">Sin pedidos en este periodo.</td></tr>'}</tbody></table></div>
    <div class="card pad"><h3>Ganancias por ${P.col}</h3><div class="gbars">${bk.map((b) => { const v = b.i - b.g; return `<div><small>${v < 0 ? '-' : ''}${moneyM(Math.abs(v))}</small><div class="gb${v === mejor && v > 0 ? ' max' : ''}" style="height:${Math.max(4, (Math.max(v, 0) / gmax) * 120)}px"></div><span>${b.l}</span></div>` }).join('')}</div></div>
  </div>`
}
ACC.periodo = (d) => { ui.periodo = d.v; render() }
