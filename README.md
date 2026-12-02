# Sancochos La Chachi — Diseño front-end (HTML, CSS y JavaScript)
Evidencia GA6-220501096-AA4-EV03 · Aprendiz: Isaac David Acosta Bolívar · Ficha 3235881

Front-end del sistema interno de administración de un negocio de sancochos. Está hecho con **HTML, CSS y JavaScript puros**: no necesita instalar nada.

## Cómo abrirlo
1. Descomprime el ZIP.
2. Haz doble clic en **`index.html`** (se abre en Chrome, Edge o Firefox).
3. Usuario: `admin` · Contraseña: `admin123`

Las fuentes (DM Sans y Playfair Display) se cargan de Google Fonts; sin internet se usan las del sistema y todo funciona igual.

## Qué contiene
| Archivo | Para qué sirve |
|---|---|
| `index.html` | Estructura HTML: inicio de sesión, menú lateral, barra superior y área de contenido |
| `css/` | Estilos: variables de colores, base, login, estructura, componentes, pantallas, accesibilidad y adaptación a celular (`estilos.css` los une) |
| `js/datos.js` | Datos de demostración y guardado en el navegador (localStorage) |
| `js/ui.js` | Piezas de interfaz reutilizables: tarjetas, etiquetas, ventanas y avisos |
| `js/pedidos-productos.js` | Pantallas Inicio, Pedidos y Productos, con sus formularios |
| `js/inventario-finanzas.js` | Pantallas Inventario, Ingresos, Gastos e Informes |
| `js/app.js` | Arranque, menú, notificaciones y eventos |
| `js/iconos.js`, `js/sesion.js` | Íconos y sesión de demostración |

## Diseño y usabilidad (aplicados de las evidencias anteriores)
- **Colores:** crema `#FAF2E9`, vino oscuro `#4B293A`, vino `#642729`, amarillo `#F2D05F` y blanco; definidos una sola vez en `css/variables.css`.
- **Menú:** barra lateral con la sección activa resaltada; en celular y tablet se abre con el botón ☰.
- **Formularios:** validan los campos y muestran el error junto al campo; las acciones dan aviso de confirmación y eliminar pide confirmar.
- **Notificaciones:** la campana avisa de pedidos pendientes e inventario bajo o agotado.
- **Adaptación:** escritorio, tablet y celular. **Accesibilidad:** foco visible, cierre de ventanas con `Esc` y colores con buen contraste.

## Qué se puede hacer
Crear, editar, ver, cambiar de estado y eliminar pedidos; crear y editar productos; registrar entradas y salidas de inventario; registrar, editar y eliminar ingresos y gastos; y consultar informes por semana, mes o año. En Configuración se pueden restablecer los datos de demostración.

## Limitación
Es una versión de demostración: los datos se guardan solo en este navegador (no hay servidor ni base de datos) y la sesión es simulada.
