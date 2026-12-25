# Especificación Viva del Producto — Granja Jara

Documento de referencia funcional y técnica (estilo *Spec-Driven Development*). Cada módulo nuevo debe definirse aquí antes de implementarse y actualizar su estado al finalizar.

---

## 1. Mapa de rutas activas (`dev`)

| Ruta | Público / Privado | Propósito |
| --- | --- | --- |
| `/` | Pública | Inicio: hero, propuesta honesta de la granja, categorías destacadas, acceso a catálogo y contacto. |
| `/catalogo` | Pública | Catálogo vivo sincronizado con Supabase (`products`), selector de 5 líneas Brahma, botón **Agregar** al carrito y consulta WhatsApp. |
| `/aves` | Pública | Redirección / galería complementaria de aves ornamentales. |
| `/nosotros` | Pública | Historia real en Jumbilla, áreas (gallinas, incubadora Brinsea, alimento/vacunas) y ubicación real. |
| `/contacto` | Pública | WhatsApp, horario, correo, Facebook, TikTok y modalidades de envío (`Establecimiento`, `ETSA`, `Framel`). |
| `/cuenta` | Clientes (Auth) | Portal del cliente: inicio de sesión / registro, **Mis datos** (autocompleta checkout), **Mis pedidos**, **Mensajes** y **Notificaciones**. |
| `/pedido/[code]?token=...` | Privada (cliente dueño o token) | Seguimiento en vivo del pedido, subida/reenvío de comprobante Yape/transferencia y chat directo con el dueño. |
| `/admin` | Privada (Admin Auth) | PWA instalable para celular y Dashboard para PC. Sesión separada de `/cuenta` y excluida de buscadores (`robots.ts` + `noindex`). |
| `/manifest.webmanifest` | Técnica | Manifiesto PWA (`start_url: '/admin'`, `display: 'standalone'`, íconos oficiales). |

---

## 2. Flujos principales implementados

### 2.1 Tienda completa, Carrito y Checkout autenticado (`CartDrawer.tsx`)
1. El cliente puede agregar productos al carrito directamente desde **Inicio (`/`)** (destacados + armador rápido) y desde **Catálogo (`/catalogo`)** con precios/disponibilidad vivos de Supabase.
2. El carrito persiste en `localStorage` (`gj_cart_v1`).
3. Para confirmar el pedido (paso 2 del carrito), se exige iniciar sesión o crear cuenta de cliente (correo y contraseña). Se ofrece acceso rápido integrado en el mismo carrito sin perder los productos elegidos.
4. Los datos guardados del cliente (`customer_profiles`) autocompletan nombre, WhatsApp, agencia preferida y dirección; al confirmar el pedido, también se guardan automáticamente para futuras compras.
5. Modalidad de pago: **Yape / Transferencia** (con datos vivos de `business_settings` y subida privada a `vouchers/`) o **Cotizar primero**.
6. Al confirmar, redirige a `/pedido/GJ-XXX?token=...` y registra la notificación inicial en `customer_notifications`.

### 2.2 Portal de Clientes (`/cuenta`), RBAC unificado y Notificaciones
- **Login unificado con RBAC:** Cualquier usuario puede iniciar sesión desde **"Mi cuenta"** (`/cuenta`). El sistema valida el rol contra `public.admin_users` (`verifyIsAdmin` + RLS):
  - **Cliente normal:** accede a `/cuenta` (jamás ve ni puede entrar a `/admin`).
  - **Dueño / Admin autorizado:** redirige automáticamente a `/admin` y ve un acceso directo **"Panel Admin"** en el `Navbar` cuando navega la tienda pública. La ruta `/admin` sigue disponible directamente para instalarla como PWA móvil.
- **Navbar:** botón **Mi cuenta** (muestra nombre cuando hay sesión), **campanita de notificaciones** con contador de no leídas y botón **Carrito**.
- **4 pestañas en `/cuenta`:**
  1. **Mis pedidos:** historial completo de pedidos del cliente con estado de pago/envío y acceso al detalle.
  2. **Mensajes:** bandeja de conversaciones con Granja Jara agrupadas por pedido con respuesta directa.
  3. **Notificaciones:** avisos en tiempo real cuando el dueño fija un monto, aprueba el pago, observa un comprobante, despacha por `Local`/`ETSA`/`Framel` o envía un mensaje (marcar como leídas).
  4. **Mis datos:** edición de perfil (nombre, WhatsApp, entrega favorita, dirección) + cerrar sesión.

### 2.2 Seguimiento y Chat por pedido (`/pedido/[code]`)
- Muestra progreso de 3 pasos (*Pedido recibido → Pago aprobado → Enviado / Listo*), lista de ítems, alertas si el comprobante fue observado y datos de guía/agencia al despacharse.
- Permite subir o volver a subir el comprobante cuando el pedido está pendiente, cotizado u observado.
- Incluye chat en vivo con el dueño (actualización automática cada 10 s mientras la pestaña está visible).

### 2.3 Panel del Dueño (`/admin` — Móvil PWA + PC)
- **Autenticación:** Inicio de sesión con Supabase Auth + pestaña *"Primera vez"* para activar contraseña de correos autorizados en `public.admin_users`.
- **Layout adaptable:**
  - **Celular (`< lg`):** Cabecera curva verde con menú lateral y campana de alertas + barra inferior fija de 5 pestañas (`Inicio`, `Pedidos`, `Pagos`, `Catálogo`, `Finanzas`).
  - **PC (`lg+`):** Barra lateral izquierda fija + vistas divididas (*Master-Detail*).
- **Módulos:**
  1. **Inicio (`AdminInicioView`):** 4 KPIs (pedidos nuevos, pagos pendientes, ventas de hoy, stock bajo), tarjeta *Actividad reciente* y bandeja rápida de *Mensajes*.
  2. **Pedidos y Mensajes (`AdminPedidosView`):** pestañas `Nuevos | En proceso | Enviados | Mensajes`, buscador, tarjetas con miniatura del producto y acciones `Ver detalle` / `Gestionar pago`, edición de monto cotizado, despacho por `Local / ETSA / Framel` con guía y chat integrado.
  3. **Validación de Pagos (`AdminPagosView`):** visor de comprobante mediante URL firmada temporal con ampliación (zoom), botón **Aprobar Pago** (registra automáticamente la venta en Finanzas y notifica al cliente) y botón **Observar** con motivos rápidos.
  4. **Catálogo (`AdminCatalogoView`):** 2 pestañas (`Productos` y `Precios, Stock y Pagos`) para actualizar precios/disponibilidad/stock en vivo y editar datos de Yape/cuenta bancaria.
  5. **Finanzas (`AdminFinanzasView`):** pestañas `Ventas | Compras | Gastos`, gráfico de barras de los últimos 7 días, registro rápido de compras/gastos/ventas y balance neto diario.

---

## 3. Modelo de datos en Supabase

| Tabla | Rol | Acceso RLS |
| --- | --- | --- |
| `admin_users` | Correos autorizados para `/admin` | Solo lectura del propio correo autenticado |
| `customer_profiles` | Perfil guardado del cliente (nombre, celular, entrega, dirección) | Solo el propio cliente (`auth.uid() = user_id`) o admin |
| `business_settings` | Singleton (`id = 1`) con datos Yape y banco | Lectura pública / edición solo admin |
| `products` | 9 productos reales del catálogo | Lectura pública / CRUD solo admin |
| `orders` | Pedidos (`GJ-101+`), `customer_user_id`, estado pago/envío, `tracking_token` | Cliente dueño (`auth.uid() = customer_user_id`) o token / admin todo |
| `order_items` | Líneas de producto por pedido | Cliente dueño o token / admin todo |
| `order_messages` | Chat cliente ↔ dueño por pedido | Cliente dueño o token / admin todo |
| `customer_notifications` | Avisos de estado de pago, despacho y mensajes para cada cliente | Lectura/actualización solo dueño de la cuenta / creación cliente o admin |
| `ledger_entries` | Libro diario de ventas y gastos | 100 % privado (solo admin) |

---

## 4. Checklist previo a pasar `dev` → `main`

- [ ] Probar flujo completo desde celular real (agregar al carrito → Yape + foto → validar en `/admin` → aprobar → marcar enviado → revisar mensaje en `/pedido/[code]`).
- [ ] Cargar precios referenciales reales (o dejar vacío en *"A cotizar"*) y stock inicial desde `/admin → Catálogo`.
- [ ] Verificar número de Yape, titular y datos bancarios reales en `/admin → Catálogo → Precios, Stock y Pagos`.
- [ ] Confirmar si `Janinejara15@gmail.com` debe agregarse a `public.admin_users`.
- [ ] Cambiar contraseña de prueba del admin por una contraseña robusta.
- [ ] Fusionar `dev` → `main` y verificar `https://granja-jara.vercel.app`.

---

## 5. Ideas futuras (pendientes de especificación)

- Notificaciones Web Push en la PWA cuando llegue un pedido o comprobante nuevo.
- Exportación mensual de ventas y gastos (CSV / Excel).
- Módulo de control de tandas de incubación (fecha de ingreso, ovoscopía día 7/14, fecha estimada de nacimiento día 21).
