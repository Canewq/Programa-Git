/* sesion.js - Inicio de sesión de DEMOSTRACIÓN (usuario admin, contraseña admin123) */
// Autenticación de DEMOSTRACIÓN: no hay servidor. Las credenciales están en el código.
const KEY_SESION = 'lachachi:sesion'
const DEMO_USER = 'admin'
const DEMO_PASS = 'admin123'

function getSesion() {
  try { return JSON.parse(localStorage.getItem(KEY_SESION)) } catch { return null }
}
function iniciarSesion(usuario, clave) {
  if (usuario.trim().toLowerCase() === DEMO_USER && clave === DEMO_PASS) {
    const s = { usuario: 'Admin', rol: 'Administradora' }
    try { localStorage.setItem(KEY_SESION, JSON.stringify(s)) } catch {}
    return s
  }
  return null
}
function cerrarSesion() { try { localStorage.removeItem(KEY_SESION) } catch {} }
