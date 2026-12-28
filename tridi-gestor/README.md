# TRIDI MX · Gestor (v6.6)

## Novedades v7.4 — Presupuestos a clientes no registrados
- Presupuesto › Cliente › «＋ Cliente nuevo (sin registrar)»: nombre, empresa, correo, teléfono y RFC guardados solo en el presupuesto (salen en el PDF y en el correo).
- Al guardar pregunta: **Dar de alta** (se crea en Clientes, marcado por completar), **Ya existe** (sugiere coincidencias por RFC, correo, teléfono o nombre y lo liga) o **Decidir después**.
- «Decidir después» deja aviso en la campana (para administradores y usuarios de Presupuesto), en Monitor, en el menú y la etiqueta «Cliente por registrar» en la lista; al tocarla se decide.
- Al dar de alta se ligan también los demás presupuestos del mismo prospecto. Pasar a Cobranza un presupuesto con cliente sin registrar vuelve a preguntar.

## Novedades v7.3
- Presupuesto en celular/tableta: «Presupuestos guardados» ya se muestra (antes estaba oculto); se despliega tocando el encabezado y muestra cuántos hay.
- Búsqueda por folio o cliente en la lista de presupuestos guardados.

## Novedades v7.2 — Visor de archivos (arregla pantalla negra en iPhone)
- Adjuntos de correo, documentos de proyectos/facturas y comprobantes se abren en un visor dentro de la app (PDF con pdf.js, imágenes, XML/texto) con botones Compartir (iOS: guardar en Archivos, abrir en otra app) y Descargar. Botón atrás / gesto de regreso cierra el visor.
- En iPhone/iPad los PDF generados (presupuestos, reporte fiscal, reportes) y los CSV también abren en el visor en lugar de salir de la app.
- pdf.js 4.10 incluido en `public/vendor/pdfjs` (sin CDN).

## Novedades v7.1 — Máquinas en Inventario
- Inventario › pestaña **Máquinas**: agregar, editar y eliminar máquinas (requiere permiso de Control Producción; se guardan en la misma configuración que usa el programador y la pantalla del taller). Marcar en mantenimiento.
- Datos de compra por máquina: costo, fecha, proveedor, número de serie; opción de **registrar la compra como gasto en Fiscal** (Equipo y mantenimiento), que se actualiza si cambias el costo.
- Costo por hora: vida útil, potencia y mantenimiento → tarifa sugerida (depreciación + luz + mantenimiento); precio del kWh configurable. Reemplaza el diálogo «Tarifas de máquinas».
- Horas trabajadas por máquina y % de vida útil consumida.
- No se puede eliminar una máquina con trabajos programados; el historial de trabajos terminados se conserva.

## Novedades v7.0
### Respaldo diario fuera del servidor (Monitor › Respaldos)
- Cada día (hora configurable, CDMX) se envía por correo la base completa comprimida + los archivos nuevos (PDF, XML, comprobantes), en partes de 18 MB si hace falta. Reintenta cada hora si falla.
- Botones «Enviar ahora» y «Descargar completo» (.tar.gz con base + archivos). El correo trae las instrucciones de restauración.
- Variables opcionales: `BACKUP_EMAIL` (destino; por defecto MAIL_USER) y `BACKUP_HOUR` (por defecto 03:00). Se recomienda un destino fuera de Hostinger (Gmail).

### Archivos fuera de la base
- Los PDF/XML/comprobantes se guardan en `/data/files/` (antes iban en base64 dentro de la base). Los existentes se migran solos al arrancar.
- Monitor › Respaldos muestra el tamaño de la base y de los archivos.

### Inventario (nuevo módulo, permiso «Inventario»)
- Filamento (g), resina (ml), artículos promocionales, otros consumibles y empaques (pza).
- Compras con piezas × contenido y costo total → costo promedio; opción de registrar el gasto en Fiscal.
- Salidas: consumo en proyecto, merma, ajuste por conteo. Mínimos con alerta (badge, Monitor).
- Control Producción: nuevo campo «Material (inventario)» + consumo por pieza en cada trabajo; se descuenta solo conforme avanza el trabajo.

### Rentabilidad por proyecto
- Admin: Inventario › Tarifas de máquinas ($/hora de cada máquina).
- Proyecto › tarjeta Rentabilidad: ingreso sin IVA (presupuestos + facturas) − material − horas máquina − gastos ligados en Fiscal = utilidad y margen, contra el margen presupuestado.
- Fiscal › «Rentabilidad»: tabla de todos los proyectos.
- Los montos solo se muestran a usuarios con Fiscal o administradores; los demás ven solo el material usado.

### Seguimiento de presupuestos
- Estados: sin enviar, enviado, dar seguimiento, aceptado, rechazado (con motivo) y vencido.
- Se marca «Enviado» al mandarlo por correo; «Aceptado» en automático al pasar a Cobranza o ligarlo a un proyecto.
- Bitácora de notas, próximo seguimiento, botón de WhatsApp al cliente.
- Tablero: tasa de cierre (90 días), monto en negociación, pendientes, respuesta promedio y motivos de rechazo. Badge en el menú y alertas en Monitor.

### Pantalla del taller en celular (v6.9.2)

## Novedades v6.9.2
- Pantalla del taller en celular: encabezado acomodado, línea de tiempo con desplazamiento horizontal (columna de máquinas fija) que se centra sola en la hora actual, paneles a lo ancho y textos legibles.
- Registrar pago y foto de concepto: en celular el texto dice «Toca aquí…» en lugar de arrastrar / Ctrl+V.

## Novedades v6.9.1
- Presupuesto → foto del concepto: ahora se puede **arrastrar y soltar** la imagen, **pegarla con Ctrl+V** o hacer clic en el recuadro (además de «Elegir imagen»).

## Novedades v6.9 — Registro de pago con comprobante
- Cobranza → botón **«Registrar pago»**: sube el comprobante (PDF del banco o captura PNG/JPG). Se puede arrastrar o pegar con Ctrl+V.
- PDF con texto: lectura directa. Capturas: OCR con Tesseract (español), corre en el servidor, sin costo ni API externa.
- Extrae monto, fecha, clave de rastreo, referencia, concepto, ordenante, beneficiario y banco.
- Sugiere a qué ligarlo (folio de presupuesto o código PRY en el concepto, cliente por nombre del ordenante, monto = saldo): cuentas de Cobranza, facturas pendientes o presupuestos aún no en Cobranza (se agregan solos).
- Pagos parciales; tipo anticipo / pago / liquidación automático; aviso de duplicado por clave de rastreo.
- Factura ligada a presupuesto: el pago va a su cuenta de Cobranza y la factura se marca liquidada al quedar en $0. Factura suelta: guarda sus pagos (estado «Pago parcial» / «Liquidada»).
- Fiscal recibe cada pago una sola vez. PPD: marca «REP pendiente» (Fase 3).
- El comprobante queda guardado y se descarga desde el pago.
- Nuevas dependencias: tesseract.js + @tesseract.js-data/spa (incluidas en package-lock; `npm ci` las instala).

## Novedades v6.8
- Facturas: el cuadro de conceptos ya se ve completo (antes se encogía y no se leía).
- Proyectos → Datos comerciales: estado de cobro real del proyecto (Total, Cobrado, Por cobrar, estado Pendiente / Pago parcial / Pagado / Vencido) con desglose:
  - Presupuestos ligados (desde el proyecto o desde el presupuesto): usa Cobranza si está ahí; si no, las facturas liquidadas ligadas a ese presupuesto. Botón «A Cobranza».
  - Facturas emitidas ligadas al proyecto (sin duplicar las del presupuesto). Botón «Ver».
  - Facturas importadas dentro del proyecto que aún no están en Facturas: cuentan como pendientes; botón «Registrar» para darlas de alta y marcarlas liquidadas.

## Novedades v6.7 — Importar presupuestos anteriores (PDF)
- Presupuesto → botón **«Importar PDF anterior»** (presupuestos hechos en Google Sheets u otro sistema).
- Extrae folio, revisión, fecha, vigencia, cliente, proyecto, conceptos (unidad, cantidad, precio, importe), notas, IVA y retención ISR.
- Pantalla de revisión: cliente existente (auto-detectado por RFC / correo / nombre) o crear nuevo; valida que los conceptos cuadren con el subtotal; avisa si el folio ya existe.
- «Llenar formulario» carga todo en modo **precio directo**; nada se guarda hasta presionar **Guardar**.
- El PDF original queda ligado al presupuesto (descargable).
- Solo PDFs con texto; los escaneados (imagen) no se pueden leer.

## Novedades v6.6
- **Presupuesto · Precio directo**: en cada concepto se elige «Calcular desde costos» (como antes) o «Precio directo».
  En precio directo se escribe el precio unitario o el importe total al que se quiere llegar; si se captura el costo,
  muestra el margen real exacto y la utilidad. El costo es opcional en este modo.

# v6.5

## Novedades v6.5
- **Clientes**: nuevo subtítulo; teléfonos con liga a WhatsApp (wa.me, +52); columna opcional «Razón social».
- **Proyectos**: «Obra» → **Cantidad / piezas**; el avance se calcula por piezas terminadas (general o por cada
  servicio/fase, promedio de fases). «Dirección del proyecto» → **Descripción del proyecto**. Desde un presupuesto se
  prellenan piezas, fases (líneas de servicio) y descripción.
- **Correo**: los correos borrados/movidos en Hostinger se quitan del Gestor en la siguiente sincronización
  (conciliación completa de UIDs); si abres uno ya borrado, se quita al momento. Nueva carpeta **Proveedores**
  (catálogo con correos o dominios; «Asignar a proveedor» desde un correo).
- **Cobranza → Facturas**: importar XML/PDF (varios a la vez; XML + PDF de la misma factura se juntan por UUID).
  Liga automática por folio de presupuesto, código de proyecto, NoIdentificacion, RFC o cliente + total; si no hay
  identificador queda **Por ligar**. Estado pendiente / liquidada (con fecha) / cancelada. Facturas de proveedores.
- **Fiscal**: las facturas liquidadas entran solas como ingreso o egreso con su IVA/retenciones exactos, sin duplicar
  los pagos de Cobranza ni capturas con el mismo folio/UUID. **Reporte PDF** con resumen, gráfica mensual, impuestos,
  categorías y movimientos (periodo en pantalla, mes actual/anterior, año, global). Formas de pago editables
  (incluye «Isaac Shturman»).

# v6.4

## Novedades v6.4 — Fiscal (análisis, sin PAC)
- Movimientos de **ingresos y egresos**: registrar, editar, duplicar y eliminar (permiso `fiscal`).
- Cada movimiento se marca **Con factura / Sin factura / Sin clasificar**; filtro en toda la pantalla, KPIs y gráficas
  con el desglose. Clic en la etiqueta de la tabla para cambiarla rápido.
- Desglose automático desde el total: subtotal, IVA 16 % y retención ISR 1.25 % (cliente persona moral); editable.
- Los **pagos de Cobranza** entran solos como ingresos (con/sin factura según la cuenta en Cobranza); se pueden ocultar.
- Gráfica mensual, ingresos/egresos por categoría, CSV, cuentas y categorías editables (admin).
- **Estimado informativo**: IVA a pagar (trasladado − retenido − acreditable) e ISR RESICO (tasa del mes sobre ingresos
  cobrados sin IVA − ISR retenido), solo facturado y sumando lo no facturado.
- Importador de `transacciones.json` de TRIDI Finanzas (entra como «Sin clasificar», omite repetidos).

# v6.3

## Novedades v6.3 — Importar PDF / XML en Proyectos
- Botón **«Importar PDF / XML»** en Proyectos: presupuestos (TRIDI u otros) y facturas CFDI en PDF o **XML (datos exactos)**.
- Lee cliente (nombre, RFC, razón social, régimen, C.P., correo, teléfono), folio/UUID, fecha, subtotal, IVA, retención, total y conceptos.
- Busca el cliente por **RFC → correo → nombre**; si existe se asigna y solo se llenan sus campos vacíos; si no, se crea.
- Pantalla de revisión antes de guardar; los campos faltantes quedan como **«Por completar»** en el cliente (pestaña Por completar)
  y en el proyecto (aviso + notas). El archivo original queda en el proyecto (tarjeta Documentos).
- PDF escaneados (sin texto) no se pueden leer: usar el PDF original o el XML.
- Opcional: `TRIDI_RFC` (RFC propio, para distinguir emisor/receptor) y `TRIDI_TEL` (teléfonos propios a ignorar).

# v6.2

## Novedades v6.2
- **Firma de correo por usuario**: texto + imagen (GIF animado, PNG o JPG, máx. 1.5 MB) y ancho ajustable.
  Cada usuario la edita en su menú → «Mi firma de correo»; el admin edita la de cualquiera en Usuarios → «…» → «Firma de correo».
  Al redactar se muestra con la casilla «Incluir mi firma»; la imagen va incrustada (CID), no como liga externa.
- `favicon.ico` para navegadores que lo buscan en la raíz.

# v6.1 · Correo

## Novedades v6.1 — Correo (Hostinger)
- Módulo **Correo** (permiso `correo`): bandeja de `contacto@tridimx.tech` agrupada por cliente
  (correo registrado en Clientes → dominio de la empresa del cliente → otros dominios → «Sin asignar»).
- Leer (HTML en marco aislado, sin scripts ni imágenes externas), adjuntos, responder, responder a todos, reenviar,
  redactar con adjuntos y **adjuntar presupuestos en PDF**. «Enviar por correo» desde Presupuesto.
- «Asignar a cliente»: agrega la dirección del remitente al cliente y desde ahí sus correos se agrupan solos.
- Sincroniza encabezados cada 2 min (último año, `MAIL_DAYS`); el contenido se descarga al abrir. Los enviados se guardan
  también en la carpeta Enviados del buzón, así que se ven en el webmail y en el celular.
- Variables en Easypanel: `MAIL_USER=contacto@tridimx.tech`, `MAIL_PASS=…` (opcional `MAIL_FROM_NAME`, `MAIL_DAYS`).
  Servidores por defecto: imap.hostinger.com:993 y smtp.hostinger.com:465.
- Ahora el proyecto tiene dependencias (imapflow, nodemailer, mailparser): el Dockerfile ejecuta `npm ci`.

# Fase 2 (v6.0)

Base: dashboard Arquitechtura AGIS v4.3, con marca y módulos de TRIDI MX.

## Novedades v6.0 (fase 2)
- **SQLite** (`/data/tridi.db`, módulo `node:sqlite` de Node 22, sin dependencias). Al primer arranque importa
  `db.json`, `users.json` y `notifications.json` de la v5.0 y los renombra a `*.importado`.
  Respaldo diario en `/data/backups/tridi-AAAA-MM-DD.db` (30 días).
- **Sesiones persistentes**: un redeploy ya no cierra la sesión.
- **Cobranza**: presupuestos aprobados → pagos/anticipos, PUE/PPD, con/sin factura, fecha límite, saldo, días vencidos,
  alerta en el menú y en Inicio, exportar CSV. El saldo de Clientes/Proyectos ahora sale de Cobranza.
- **Control Producción**: scheduler v8 integrado (tema claro) en `/produccion`, con login y permiso `produccion`.
  Pantalla del taller en `/produccion/pantalla` con permiso `taller`. Importador de `jobs.json`/`config.json` (admin).
  Las listas de cliente/proyecto del scheduler incluyen los del Gestor.
- **Clientes con RFC**, razón social, régimen fiscal y C.P. (listos para CFDI 4.0). RFC de 12 caracteres marca persona moral
  y activa la retención 1.25 % en el presupuesto.
- **PDF de presupuesto** con el diseño limpio del presupuesto AGIS y la marca TRIDI. Teléfono: 55 7335 2169.
- Instalación sin datos de demostración; si quedaron los de AGIS, se limpian solos.

## Easypanel
- Imagen `node:22-alpine` con `TZ=America/Mexico_City` (el horario del taller depende de la hora local).
- Volumen en `/data` (mismo de la v5.0: no cambiar). Variables `AUTH_USER`, `AUTH_PASS`.

---
## Notas heredadas de AGIS v4.3

Módulos: **Home** (banda de botones flotantes), **Clientes**, **Actividades** (tablero tipo Trello) y **Reporte Visita** (formulario → PDF con firmas).

## Estructura
```
server.js        Servidor Node ≥18 sin dependencias (estáticos + API JSON)
public/          index.html · app.css · app.js · pdf.js · pdf-fonts.js (Manrope, OFL) · logos.js
Dockerfile       Imagen para Easypanel
data/            (se crea solo) db.json, users.json, notifications.json, uploads/ y backups/ diarios (30 días)
```

## Despliegue en Easypanel (VPS Hostinger)
1. Sube esta carpeta a un repo de GitHub (o usa "Upload" en Easypanel).
2. Easypanel → tu proyecto → **+ Service → App** → origen: el repo, build: **Dockerfile**.
3. **Environment**:
   ```
   AUTH_USER=admin              # administrador principal (no se puede borrar desde la app)
   AUTH_PASS=una-contraseña-fuerte
   AUTH_NAME=Luis Gómez         # opcional: nombre que se muestra
   SESSION_DAYS=7               # opcional: duración de la sesión
   ```
   Sin AUTH_USER/AUTH_PASS nadie puede entrar (el servidor lo avisa en el log).
4. **Mounts** → Volume: nombre `tridi-data`, mount path `/data`  ← sin esto se pierden los datos en cada deploy.
5. **Domains** → puerto `3000`, agrega tu dominio/subdominio (Easypanel genera HTTPS).
6. Deploy. Prueba: `https://tu-dominio/api/health` → `{"ok":true}`.

## Local
```
node server.js        # http://localhost:3000
```

## Seguridad
- Login con sesión (cookie HttpOnly, SameSite=Lax, Secure bajo HTTPS).
- **5 intentos fallidos por IP → bloqueo de 15 minutos** (la IP se toma de `X-Forwarded-For` que pone Easypanel/Traefik; si expones el puerto directo sin proxy define `TRUST_PROXY=0`).
- Contraseñas de usuarios guardadas con scrypt + sal en `/data/users.json`.
- Permisos por módulo validados en el servidor (no solo en la pantalla).
- Rechaza peticiones de escritura desde otros dominios; encabezados CSP, X-Frame-Options, HSTS.

## Usuarios
Menú del usuario (arriba a la derecha) → **Administrar usuarios** (solo administradores).
Perfil *Administrador* = todos los módulos + gestión de usuarios. *Colaborador* = solo los módulos marcados.
**Cambiar de usuario** / **Cerrar sesión** en el mismo menú.

## API
- `POST /api/login` · `POST /api/logout` · `GET /api/me`
- `GET /api/db` (filtrado por permisos) · `PUT /api/db/{clientes|board|config|reportes|colPrefs}`
- `POST /api/upload` (fotos del reporte → `/data/uploads`, servidas solo con sesión)
- `GET|POST /api/users` · `PUT|DELETE /api/users/{usuario}` (admin)
- `GET /api/directory` (usuarios activos, para elegir a quién notificar)
- `GET|POST|DELETE /api/notifications` · `DELETE /api/notifications/{id}`
- `PUT /api/db/presupuestos` (Presupuesto) · `PUT /api/db/proyectos` (Proyectos) · `PUT /api/db/catalogos` (solo admin)
- Monitor: solo administradores

Sin servidor (vista previa) la app trabaja en modo local con usuario `admin` / `admin`.

## Notas
- ID de cliente: `ddmmaa-##` con la fecha de creación y consecutivo del día.
- Folio sugerido del reporte: `XXX-TIPO-###` (p. ej. `TRU-IDO-001`).
- Arrastrar tarjetas: mouse (clic y arrastra) o touch (mantén presionado ~0.3 s y arrastra).
- Siguientes pasos sugeridos: importación desde Trello (API), usuarios/roles, módulos Proyectos y Monitor.

## Migración Clientes → Clientes + Proyectos (v4.1)
- Al entrar a **Clientes** un administrador ve el aviso **"Revisar migración"**: vista previa, respaldo descargable y botón **Aplicar**.
- Cliente = contacto principal, teléfono, correo. Proyecto = nombre, estatus, origen, dirección, servicios, saldo y notas.
- Mismo contacto → un cliente con varios proyectos. Sin contacto → nombre provisional + "Por completar".
- El servidor guarda `data/backups/pre-migracion-<fecha>.json` antes de aplicar (`POST /api/migrate`).
- Para revertir: detener el servicio, copiar ese respaldo sobre `data/db.json` y volver a iniciar.

## Cambios v4.3
- **Saldo automático**: saldo de proyecto = suma de sus presupuestos vinculados; saldo de cliente = suma de sus proyectos (MXN y USD por separado). Clic en el saldo → desglose por proyecto.
- **Clientes**: clic en los proyectos de la tabla → lista para ir directo a cada uno.
- **Servicios contratados → Sistemas**: se migran solos al abrir la app (sin duplicados). Al agregar sistema se usa la lista; el admin la edita (agregar/editar/borrar).
- **Actividades**: responsables = usuarios del sistema (fijos) + otros sin usuario (editables). Al asignar a un usuario le llega notificación con liga a la actividad.
- **Presupuesto**: al entrar siempre abre uno nuevo en blanco; si sales con cambios sin guardar pide Guardar / Descartar / Cancelar.
