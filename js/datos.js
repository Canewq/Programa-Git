/* datos.js - Datos de demostración y guardado en localStorage (no hay base de datos) */
const KEY = 'lachachi:datos:v1'
const HOY = '2026-11-21' // día de referencia de los datos de demostración (el de Figma)
const ESTADOS = ['Pendiente', 'En preparación', 'Entregado']
const CATS = ['Ingredientes', 'Transporte', 'Otros gastos']
const money = (n) => '$' + Math.round(n).toLocaleString('es-CO')
const moneyM = (n) => '$' + (n / 1e6).toFixed(2).replace('.', ',') + ' M'
const pad = (n) => String(n).padStart(2, '0')
const fdate = (s) => s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4)
const fdt = (s) => fdate(s) + ' ' + s.slice(11, 16)
const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10) }
const total = (p) => p.items.reduce((s, i) => s + i.cant * i.precio, 0)
const units = (p) => p.items.reduce((s, i) => s + i.cant, 0)
const sum = (a, f = (x) => x.valor) => a.reduce((s, x) => s + f(x), 0)
const between = (a, d1, d2) => a.filter((x) => x.fecha.slice(0, 10) >= d1 && x.fecha.slice(0, 10) <= d2)
const estadoStock = (i) => (i.cant <= 0 ? 'Agotado' : i.cant < i.min ? 'Stock bajo' : 'Stock normal')
const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5)

function seed() {
  const P = [['p1', 'Sancocho de gallina', 'Gallina criolla con papa, yuca, plátano y mazorca. Porción individual.', 22000, 1],
    ['p2', 'Sancocho de res', 'Carne de res, yuca, papa, plátano y cilantro cimarrón.', 25000, 1],
    ['p3', 'Sancocho mixto', 'Gallina y carne de res en un mismo caldo, con verduras.', 28000, 1],
    ['p4', 'Sancocho de costilla', 'Costilla de res con ñame, yuca y plátano verde.', 26000, 1],
    ['p5', 'Sancocho de pescado', 'Pescado fresco con yuca, ñame y plátano. Por encargo.', 30000, 0],
    ['p6', 'Sancocho trifásico', 'Res, cerdo y gallina con verduras y plátano.', 32000, 1]]
  const productos = P.map(([id, nombre, desc, precio, d]) => ({ id, nombre, desc, precio, disponible: !!d, categoria: 'Sancochos' }))
  const nm = (id) => productos.find((p) => p.id === id).nombre
  const mk = (num, cliente, fecha, tot, u, pid, estado) => ({ id: 'o' + num, num, cliente, fecha, estado, items: [{ pid, nombre: nm(pid), cant: u, precio: tot / u }] })
  const pedidos = [
    mk(1024, 'María López', '2026-11-21 11:42', 45000, 3, 'p1', 'En preparación'), mk(1023, 'Carlos Pérez', '2026-11-21 11:05', 62000, 4, 'p2', 'Pendiente'),
    mk(1022, 'Ana Torres', '2026-11-20 18:20', 38000, 2, 'p1', 'Entregado'), mk(1021, 'Daniela Rojas', '2026-11-20 13:15', 70000, 5, 'p3', 'Entregado'),
    mk(1020, 'Jorge Martínez', '2026-11-20 12:40', 44000, 2, 'p1', 'Entregado'), mk(1019, 'Luisa Fernández', '2026-11-19 19:02', 51000, 3, 'p4', 'Entregado'),
    mk(1018, 'Pedro Gómez', '2026-11-19 12:30', 22000, 1, 'p1', 'Entregado'), mk(1017, 'Sandra Ruiz', '2026-11-18 13:50', 96000, 6, 'p6', 'Entregado')]
  const nom = ['Marta Díaz', 'Julián Ortega', 'Camila Vega', 'Andrés Castro', 'Paola Mendoza', 'Hernán Silva', 'Lucía Barrios', 'Fabián Ríos', 'Rosa Cantillo', 'Iván Polo']
  for (let i = 0; i < 50; i++) {
    const pid = ['p1', 'p2', 'p3', 'p4'][i % 4], u = 1 + (i % 4), day = Math.max(2, 18 - Math.floor(i / 3))
    pedidos.push(mk(1016 - i, nom[i % 10], `2026-11-${pad(day)} ${pad(10 + (i % 9))}:${pad((i * 7) % 60)}`, u * P.find((p) => p[0] === pid)[3], u, pid, i < 4 ? 'Pendiente' : i === 4 ? 'En preparación' : 'Entregado'))
  }
  const I = [[1, 500, 9], [2, 410, 8], [3, 460, 9], [4, 540, 11], [5, 480, 10], [6, 330, 7], [7, 180, 4], [8, 620, 12], [9, 400, 8], [10, 510, 10], [11, 480, 9], [12, 270, 6], [13, 540, 11],
    [14, 690, 15], [15, 380, 8], [16, 420, 0], [17, 310, 7], [18, 520, 10], [19, 610, 12], [20, 720, 14], [21, 480, 11]]
  const ingresos = I.map(([d, v, n]) => ({ id: 'i' + d, fecha: `2026-11-${pad(d)}`, desc: n ? `Ventas del día · ${n} pedidos entregados` : 'Pedido especial · evento familiar (30 porciones)', valor: v * 1000 }))
  const G = [[1, 'Ingredientes', 'Compra de plaza y carnes', 420], [3, 'Transporte', 'Transporte de mercado', 60], [5, 'Ingredientes', 'Compra de gallina y carne de res', 380], [7, 'Otros gastos', 'Gas propano (cilindro)', 190],
    [8, 'Ingredientes', 'Compra de verduras y plátano', 350], [10, 'Ingredientes', 'Costilla y yuca', 310], [12, 'Otros gastos', 'Recipientes y bolsas', 125], [13, 'Transporte', 'Domicilios · gasolina de la moto', 45],
    [14, 'Ingredientes', 'Compra de plaza y carnes', 441], [15, 'Ingredientes', 'Costilla y mazorca', 145], [16, 'Transporte', 'Transporte de mercado', 25], [17, 'Otros gastos', 'Recipientes y bolsas para domicilios', 52],
    [18, 'Ingredientes', 'Yuca, papa y ñame', 74], [19, 'Otros gastos', 'Gas propano (cilindro)', 68], [20, 'Ingredientes', 'Compra de gallina y carne de res', 320], [20, 'Transporte', 'Domicilios · gasolina de la moto', 30],
    [21, 'Ingredientes', 'Compra de verduras y plátano en la plaza', 85]]
  const gastos = G.map(([d, c, desc, v], i) => ({ id: 'g' + i, fecha: `2026-11-${pad(d)}`, cat: c, desc, valor: v * 1000 }))
  const ing = [['Papa', 25, 'kg', 10, 20], ['Yuca', 3, 'kg', 8, 21], ['Gallina', 2, 'kg', 10, 21], ['Carne de res', 18, 'kg', 10, 20], ['Costilla', 12, 'kg', 6, 19],
    ['Plátano', 0, 'und.', 20, 21], ['Mazorca', 30, 'und.', 15, 20], ['Ñame', 14, 'kg', 6, 19], ['Verduras', 9, 'kg', 5, 20], ['Cilantro', 6, 'manojos', 5, 21]]
  const ingredientes = ing.map(([nombre, cant, unidad, min, d], i) => ({ id: 'n' + i, nombre, cant, unidad, min, fecha: `2026-11-${d}` }))
  return { productos, pedidos, ingresos, gastos, ingredientes, movimientos: [], sig: 1025 }
}

let S
try { S = JSON.parse(localStorage.getItem(KEY)); if (!S || !Array.isArray(S.pedidos)) S = null } catch { S = null }
if (!S) { S = seed(); try { localStorage.setItem(KEY, JSON.stringify(S)) } catch {} }
const L = new Set()
const set = (fn) => { S = fn(S); try { localStorage.setItem(KEY, JSON.stringify(S)) } catch {} L.forEach((f) => f()) }
const suscribir = (f) => L.add(f) // la pantalla se vuelve a dibujar cuando cambian los datos
const upd = (arr, it) => (arr.some((x) => x.id === it.id) ? arr.map((x) => (x.id === it.id ? it : x)) : [it, ...arr])

// Un pedido entregado genera (o actualiza) su ingreso; si deja de estarlo, se retira.
function ligar(s, p, antes) {
  const had = s.ingresos.find((i) => i.pedidoId === p.id)
  if (p.estado === 'Entregado') {
    if (had) return s.ingresos.map((i) => (i === had ? { ...i, valor: total(p), desc: `Pedido #${p.num} entregado · ${p.cliente}` } : i))
    if (antes !== 'Entregado') return [{ id: uid('i'), pedidoId: p.id, fecha: HOY, desc: `Pedido #${p.num} entregado · ${p.cliente}`, valor: total(p) }, ...s.ingresos]
    return s.ingresos
  }
  return s.ingresos.filter((i) => i.pedidoId !== p.id)
}
const A = {
  reset: () => { S = seed(); try { localStorage.setItem(KEY, JSON.stringify(S)) } catch {} L.forEach((f) => f()) },
  savePedido: (p) => set((s) => {
    const old = s.pedidos.find((x) => x.id === p.id), np = old ? { ...old, ...p } : { ...p, id: uid('o'), num: s.sig }
    return { ...s, sig: old ? s.sig : s.sig + 1, pedidos: upd(s.pedidos, np).sort((a, b) => b.num - a.num), ingresos: ligar(s, np, old?.estado) }
  }),
  setEstado: (id, estado) => set((s) => { const old = s.pedidos.find((x) => x.id === id), np = { ...old, estado }; return { ...s, pedidos: upd(s.pedidos, np), ingresos: ligar(s, np, old.estado) } }),
  delPedido: (id) => set((s) => ({ ...s, pedidos: s.pedidos.filter((p) => p.id !== id), ingresos: s.ingresos.filter((i) => i.pedidoId !== id) })),
  saveProducto: (p) => set((s) => ({ ...s, productos: p.id ? upd(s.productos, p) : [...s.productos, { ...p, id: uid('p') }] })),
  saveLibro: (col, it) => set((s) => ({ ...s, [col]: upd(s[col], it.id ? it : { ...it, id: uid(col[0]) }) })),
  delLibro: (col, id) => set((s) => ({ ...s, [col]: s[col].filter((x) => x.id !== id) })),
  setMin: (id, min) => set((s) => ({ ...s, ingredientes: s.ingredientes.map((i) => (i.id === id ? { ...i, min } : i)) })),
  mov: ({ tipo, id, cant, fecha }) => set((s) => ({
    ...s, movimientos: [{ id: uid('m'), tipo, ingId: id, cant, fecha }, ...s.movimientos],
    ingredientes: s.ingredientes.map((i) => (i.id === id ? { ...i, cant: Math.round((i.cant + (tipo === 'Entrada' ? cant : -cant)) * 100) / 100, fecha } : i)) })),
}
