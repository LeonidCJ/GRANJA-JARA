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
| `/pedido/[code]?token=...` | Privada por token | Seguimiento en vivo del pedido del cliente, subida/reenvío de comprobante Yape/transferencia y chat directo con el dueño. |
| `/admin` | Privada (Admin Auth) | PWA instalable para celular y Dashboard para PC. Excluida de buscadores (`robots.ts` + `noindex`). |
| `/manifest.webmanifest` | Técnica | Manifiesto PWA (`start_url: '/admin'`, `display: 'standalone'`, íconos oficiales). |

---

## 2. Flujos principales implementados

### 2.1 Carrito y Checkout del cliente (`CartDrawer.tsx`)
1. El cliente agrega productos (incluyendo la línea exacta de Brahma si aplica) desde `/catalogo`.
2. El carrito persiste en `localStorage` (`gj_cart_v1`) y guarda accesos rápidos a pedidos recientes del navegador (`gj_my_orders_v1`).
3. En el paso 2 del carrito elige:
   - Nombre completo y celular/WhatsApp.
   - Modalidad de entrega: `ESTABLECIMIENTO` (Jumbilla), `ETSA` (Amazonas) o `FRAMEL` (Lima) + referencia/dirección opcional.
   - Modalidad de pago:
     - **Yape / Transferencia:** muestra los datos cargados desde `business_settings` y permite adjuntar la captura del recibo (subida al bucket privado `vouchers/{tracking_token}/...`) + número de operación opcional.
     - **Cotizar primero:** crea el pedido sin comprobante para que el dueño fije el monto total y el cliente pague después.
4. Al confirmar, redirige a `/pedido/GJ-XXX?token=...`.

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
| `business_settings` | Singleton (`id = 1`) con datos Yape y banco | Lectura pública / edición solo admin |
| `products` | 9 productos reales del catálogo | Lectura pública / CRUD solo admin |
| `orders` | Pedidos (`GJ-101+`), estado pago/envío, `tracking_token` | Invitado solo su pedido por token / admin todo |
| `order_items` | Líneas de producto por pedido | Invitado solo su pedido / admin todo |
| `order_messages` | Chat cliente ↔ dueño por pedido | Invitado solo su pedido / admin todo |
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
