# SPEC — Landing v2: "empresas que funcionan con agentes de IA"

> Estado: **borrador para aprobar**. No se escribió código todavía.
> Rama de implementación: `landing-v2` (se crea en la Fase 2).

---

## 0. Lo que encontré en el repo (importante)

**El sitio no es Next.js.** Es un sitio estático en HTML, CSS y JS sin framework y sin build, servido por Vercel:

| Archivo | Qué es |
|---|---|
| `index.html` (792 líneas) | Toda la landing en una sola página |
| `css/styles.css` (3126 líneas) | Todo el sistema visual: tokens, componentes, animaciones y responsive |
| `js/main.js` (419 líneas) | Vanilla JS: reveals, feed en vivo, demo del agente, modal de proyectos y formulario |
| `vercel.json` | Solo un rewrite (`/binanceApi`) |
| `api/p2p.js`, `binanceApi.html`, `simulador-hipotecario.html` | Herramientas aparte, no las toco |
| `sitemap.xml`, `robots.txt` | SEO |

**Propuesta: seguir sin framework y sin librería de animación.** Todo lo que hay hoy (el feed en vivo, los contadores, el stock que se descuenta, el chat que escribe) ya está hecho con CSS (`@keyframes`, transiciones) y JS liviano (`IntersectionObserver`, `setInterval` que se pausa cuando la pestaña no se ve). Ese mismo enfoque alcanza para la "oficina de agentes", los niveles y el registro de auditoría, y es lo mejor para Lighthouse: no se suma JS de terceros. Migrar a Next.js sería otra web, y lo que pediste es la misma identidad con mensaje nuevo.

Otras cosas que encontré:
- `og:image` apunta a `images/og-image.jpg`, que **no existe**. Hoy no hay imagen al compartir el link. → Hay que crear una (ver TODOs).
- `binanceApi.html` tiene cambios sin commitear. No los toco; quedan fuera de la rama `landing-v2`.
- En `images/` hay PNG de 2 a 7 MB que la landing no usa (las ilustraciones de "char"). No pesan en la web porque no se cargan, pero sí en el repo.
- Las capturas de proyectos (Promora, Hardex, Presupuestos Ya) son PNG de 100 a 550 KB. Se cargan con `loading="lazy"`. Mejora opcional: pasarlas a WebP.

---

## 1. Inventario del sistema visual (se mantiene igual)

**Tipografías** (Google Fonts, ya cargadas): Plus Jakarta Sans (texto), Geist Mono (datos, chips, horarios) e Instrument Serif itálica (el acento con degradé en los títulos, `<em>`).

**Colores** (`:root`): fondo blanco y lavanda (`--bg-2: #f6f4ff`), texto navy `#141a3d`, violeta `#7b4dff` y azul `#3f55dd` de marca, naranja `#ff7a3d` para acciones, verde `#0e9f62` (ok), ámbar `#e08a00` (pendiente). Una sección navy (`.dark`) para darle ritmo a la página, con bloques `.light` adentro.

**Reglas de marca que ya teníamos y sigo respetando:**
- La itálica serif con degradé va en **2 o 3 títulos como máximo**, no en todos.
- El logo es texto plano "char.developer", sin ícono.
- Estética clara y cálida. Una sola sección oscura.

**Cambio de regla:** hasta ahora el copy iba en primera persona singular ("construyo", "escribime"). Ahora pasa a **plural** ("trabajamos así", "escribinos"), con Carlos como fundador y cara visible.

### Componentes y efectos que se reutilizan

| Pieza actual | Clase / función | Uso en v2 |
|---|---|---|
| Nav fijo + menú mobile + link activo según scroll | `.nav`, `.mob`, `onScroll()` | Igual, con links nuevos |
| Barra de progreso de lectura | `.progress` | Igual |
| Título que entra palabra por palabra | `.split` | H1 del hero |
| Reveal al scrollear con delays | `.rv .d1–.d4` | En todas las secciones |
| Aurora + grilla de fondo del hero | `.aurora`, `.grid-bg` | Igual |
| Panel con inclinación 3D y brillo | `.panel.tilt`, `.panel-glow` | Base visual de la "oficina de agentes" |
| Feed de eventos que entran solos | `#feed`, `pushEvent()` | Se generaliza para el registro del hero y el de auditoría |
| Tarjetas flotantes | `.float-card` | Tarjeta de "aprobación humana" |
| Spotlight que sigue al mouse | `.spot` | Tarjetas de problemas, soluciones y confianza |
| Tira de logos en loop | `.marquee` | Integraciones (logos nuevos) |
| Grilla de problemas numerados | `.prob-grid`, `.prob` | Sección "El problema" |
| Bento con mini mockups animados | `.bento`, `.card`, `.viz-*` | "Qué hacemos" |
| Sección oscura con chat demo | `.agent-sec.dark`, `#chat`, `ask()` | Se mueve a `/ecommerce`. En la home, el patrón del chat se reutiliza para "Un agente en cada panel" |
| Pasos con línea que se llena al scrollear | `.steps`, `--p` | Timeline del método (7 pasos) |
| Proyectos con modal y slider | `.work-grid`, `#modal` | "En público" |
| Sí / todavía no | `.fit` | "Hablemos claro" |
| Quién + badges + testimonios | `.about`, `.quotes` | Igual, con texto ajustado |
| FAQ con `<details>` | `.faq` | Preguntas nuevas |
| CTA oscura + formulario Web3Forms | `.cta-box`, `#contactForm` | Mismos botones, campos nuevos |
| WhatsApp flotante | `.wa-float` | Igual |
| `prefers-reduced-motion` | CSS global + `reduced` en JS | Se extiende a todo lo nuevo |

---

## 2. Arquitectura de páginas

| Ruta | Archivo | Contenido |
|---|---|---|
| `/` | `index.html` | Landing v2 (este spec) |
| `/ecommerce` | `ecommerce.html` (nuevo) | La landing actual casi completa |

- `vercel.json`: sumar el rewrite `{ "source": "/ecommerce", "destination": "/ecommerce.html" }`, igual que el de `/binanceApi`.
- `sitemap.xml`: sumar `/ecommerce` y actualizar `lastmod`.
- CSS: **un solo** `styles.css` compartido. Los estilos nuevos van al final, en bloques comentados (`/* ── V2: OFICINA ── */`, etc.). Así `/ecommerce` hereda todo sin duplicar.
- JS: `main.js` sigue siendo el común (nav, reveals, spotlight, modal, formulario). Se separa en:
  - `js/main.js`: lo común. Cada bloque se activa solo si su elemento existe (hoy ya funciona casi así).
  - `js/agents.js` (nuevo, `defer`): oficina de agentes, niveles, auditoría y mockups nuevos. Solo lo carga la home.
  - La demo del chat de ecommerce queda en `main.js` (ya se activa solo si existe `#chat`).

### `/ecommerce`: qué se mueve y qué se ajusta (lo mínimo)

Se mueve **tal cual**: hero con el panel "Tu tienda, hoy", tira de plataformas, problemas (8), soluciones (bento), agente con chat demo, cómo trabajo, FAQ de ecommerce y contacto con el formulario actual ("¿Dónde vendés?").

Ajustes mínimos:
- Persona: singular → plural, para que sea coherente con la home ("Construimos", "escribinos").
- Nav: logo → `/`, links internos de la página y un link "← Empresas con IA" o similar.
- No se repiten en `/ecommerce` "Quién está detrás" ni "En público"; se linkean a la home (`/#quien`, `/#en-publico`).
- Meta propia: `title` "char.developer — Para negocios que venden online", canonical `/ecommerce`.
- Formulario: el mismo, con `subject` "Contacto ecommerce — char.developer" para distinguirlo en el mail.

---

## 3. Header

```
char.developer   Problemas  Niveles  Qué hacemos  Confianza  Método  Ecommerce  Preguntas   [Hablemos]
```

- Son 7 links: entran en desktop con el ancho actual (1200px). Entre 960 y 1080px se achica el gap, y por debajo de 960px se pasa al menú hamburguesa (ya existe).
- "Ecommerce" lleva a `/ecommerce` (es otra página, no un ancla). El resaltado del link activo según el scroll ignora los links que no empiezan con `#`; hay que ajustarlo en `onScroll()`.

---

## 4. Secciones, una por una

Orden propuesto (cambié dos cosas respecto de tu estructura y lo explico al final de la lista):

1. Hero (oficina de agentes)
2. Integraciones (tira de logos)
3. El problema
4. Niveles de autonomía
5. Qué hacemos
6. Confianza
7. Cómo trabajamos
8. Caso real
9. Quién está detrás
10. Hablemos claro
11. ¿Vendés online?
12. En público
13. Preguntas frecuentes
14. Contacto

**Cambios respecto de tu propuesta:**
- **Integraciones sube justo debajo del hero**, en el mismo lugar que hoy ocupa la tira de plataformas. Responde enseguida la duda "¿tengo que cambiar mis sistemas?" y reutiliza el mismo componente donde ya está. Dentro de "Qué hacemos" queda solo una mención.
- **"Quién está detrás" sube antes de "¿Vendés online?"**. Después del caso real, lo natural es preguntarse "¿quién hace esto?". El bloque de ecommerce y "En público" son secundarios y van más abajo, antes del FAQ.

---

### 4.1 Hero — "La oficina de agentes"

**Pill** (arriba del H1, linkea a `#niveles`):
`● Agentes de IA para empresas que crecen →`

**H1 — opciones** (la itálica serif va en la parte en `*cursiva*`):
- **A (recomendada):** Lo repetitivo lo hace un agente. Lo importante *lo decidís vos.*
- **B:** Tu empresa, funcionando con agentes de IA. *Vos, viendo todo.*
- **C:** Tu operación, en manos de agentes. *El control, en las tuyas.*

Recomiendo la A porque es la frase central y se entiende sin saber qué es un agente. Si elegís B o C, la A pasa a ser la frase que cierra la sección "Confianza".

**Subtítulo:**
> Acompañamos a empresas que todavía trabajan con mails, Excel y papeles a digitalizar sus procesos y a poner agentes de IA a trabajar, con trazabilidad y control humano en cada paso.

**CTAs:**
- Primario (naranja, magnético): `Agendá un diagnóstico →` → Cal.com (`https://cal.com/char.developer/15min`). [TODO Carlos: ¿querés un evento de Cal.com específico para "diagnóstico", por ejemplo de 30 min?]
- Secundario (ghost): `¿En qué nivel está tu empresa?` → `#niveles`

**Línea de confianza** (reutiliza `.hero-trust`, con la foto de Carlos):
> Soy **Carlos**, fundador. Hace más de 6 años integramos sistemas para Oracle y retailers internacionales. Hoy ponemos esa ingeniería al servicio de tu operación.

**Animación principal: oficina de agentes** (reemplaza el panel "Tu tienda, hoy").

Estructura del panel (desktop: dos columnas dentro del panel; mobile: una sola):

```
┌ ● Operación en vivo · Importadora del Sur (ejemplo) ──────── 14:32 ┐
│ ┌──────────────────────┐ ┌──────────────────────┐ │ Registro       │
│ │ ✉ Lector de mails    │ │ 📁 Documentación      │ │ 14:32 Factura  │
│ │ ● leyendo 3 mails    │ │ ● armando carpeta #214│ │  #A-0098 leída │
│ │ ▓▓▓▓▓░░ 3/5          │ │ ▓▓▓░░░░ 4/7 docs      │ │ 14:31 B/L      │
│ └──────────────────────┘ └──────────────────────┘ │  archivado #214│
│ ┌──────────────────────┐ ┌──────────────────────┐ │ 14:31 Pago     │
│ │ $ Gastos y pagos     │ │ ▦ Tablero dirección   │ │  propuesto →   │
│ │ ◐ esperando          │ │ ● actualizado         │ │  Ana           │
│ │   aprobación de Ana  │ │   hace 1 min          │ │ ...            │
│ └──────────────────────┘ └──────────────────────┘ │                │
└───────────────────────────────────────── Ejemplo ilustrativo ─────┘
        ┌─────────────────────────────────────┐
        │ ✓ Aprobado por Ana · Orden de pago   │  ← tarjeta flotante
        │   #OP-1182 · $ 1.240.000              │     que aparece y se confirma
        └─────────────────────────────────────┘
```

- **4 tarjetas de agente** (Lector de mails, Documentación, Gastos y pagos, Tablero de dirección). Cada una tiene un ícono SVG de línea (sin emojis en el producto final), un nombre, un **punto de estado** (verde = trabajando, ámbar = esperando a una persona, gris = en pausa) y una **línea de estado** que cambia cada 2 o 4 s con un fundido corto. Algunas muestran una barra de progreso fina.
- **Registro de eventos** a la derecha (en mobile, abajo y con solo 3 filas visibles): cada evento entra arriba con hora en Geist Mono, deslizándose, igual que el `#feed` actual. Máximo 5 filas.
- **Ciclo de aprobación humana** (cada ~12 s): la tarjeta "Gastos y pagos" pasa a ámbar ("esperando aprobación de Ana"), aparece una tarjeta flotante "Orden de pago propuesta · Aprobar / Rechazar", se marca "Aprobar" (el botón se pinta y aparece un ✓ que se dibuja), y el evento "Aprobado por Ana" entra al registro. La tarjeta vuelve a verde.
- **Sobrio:** sin partículas, sin glow que pulse, sin "cerebros". Movimiento chico (opacidad + 4–8px de desplazamiento), easing `--ease` y una sola cosa importante pasando a la vez.
- **Datos ficticios** de "Importadora del Sur S.A." (empresa inventada). Personas: Ana (administración), Martín (dirección), Lucía (comercio exterior). Montos y números de operación inventados. Pie: **"Ejemplo ilustrativo · datos de una empresa ficticia"**.
- **Performance:** el panel es HTML y CSS en el render inicial, con el primer estado ya escrito, así que se ve completo sin JS. El JS arranca la animación después del `load` y la pausa si el panel no está en pantalla (`IntersectionObserver`) o la pestaña está oculta.
- **Reduced motion:** estado fijo y completo (tarjetas con su estado, 4 eventos en el registro, la aprobación ya confirmada). Sin ciclos.
- **Accesibilidad:** el panel lleva `role="img"` y un `aria-label` que lo describe ("Ejemplo ilustrativo: cuatro agentes trabajando…"). El registro usa `aria-live="off"` para no interrumpir al lector de pantalla.

---

### 4.2 Integraciones (tira de logos, reutilizada)

**Texto:** `Trabajamos con lo que ya usás. No hace falta cambiar de sistema.`

**Logos** (mismo formato de punto de color + nombre): Outlook, Gmail, OneDrive, Google Drive, WhatsApp, Excel, Google Sheets, ARCA, bancos (genérico: "Home banking"), ERPs ("Tango", "SAP Business One"). [TODO Carlos: confirmá qué ERPs y bancos querés nombrar; solo los que realmente podemos integrar.]

Sin cambios técnicos: es el mismo `.marquee` (que ya se pausa en reduced motion).

---

### 4.3 El problema

**Eyebrow:** ¿Te suena alguna?
**H2:** Así trabajan hoy la mayoría de las empresas que crecen.
**Sub:** Nadie lo está haciendo mal. La empresa creció más rápido que sus herramientas, y lo que antes alcanzaba con un mail y una planilla hoy pide otra cosa. Tiene solución, y se puede hacer de a poco.

**Tarjetas** (reutiliza `.prob-grid`, con 6 problemas + 1 CTA = 7; o 7 + CTA = 8 para mantener la grilla de 4×2):

| # | Título | Texto | Línea de solución |
|---|---|---|---|
| 01 | Documentos repartidos entre mails | La factura está en un mail, el despacho en otro y la constancia en el escritorio de alguien. Armar una carpeta lleva una mañana. | → Carpetas que se arman solas |
| 02 | El Excel que entiende una sola persona | Funciona muy bien… mientras esa persona esté. Si se toma vacaciones, el proceso se frena. | → La información, en un sistema de todos |
| 03 | Gastos y pagos aprobados por WhatsApp | "Dale, pagalo." El OK existe, pero después nadie encuentra quién aprobó qué ni cuándo. | → Circuito de aprobación con registro |
| 04 | El estado del negocio, a fin de mes | Para saber cómo viene el mes hay que pedirle números a tres personas y esperar. | → Un tablero de dirección, al día |
| 05 | "Probamos con ChatGPT, pero…" | Ayudó en algo puntual, pero cada uno lo usa a su manera y no queda registro de qué se hizo. | → IA integrada a tus procesos, con trazabilidad |
| 06 | Fotos y comprobantes que llegan por chat | Tickets, remitos y consultas por WhatsApp que alguien tiene que pasar a mano. | → Lo que entra por mensaje, va directo al sistema |
| 07 | El equipo, en tareas que no le gustan | Gente valiosa copiando datos de un lado a otro en vez de atender clientes o pensar mejoras. | → Lo repetitivo, para un agente |
| 08 | ¿Te pasa otra cosa? *(CTA)* | Si es repetitivo y se hace a mano, probablemente se pueda delegar. Contanos. | Hablemos → |

**Animación:** la misma de hoy (reveal escalonado + spotlight). Agregado sutil: al entrar en pantalla, la "línea de solución" de cada tarjeta aparece con un pequeño retraso, como si "se resolviera". Solo CSS.

---

### 4.4 Niveles de autonomía — pieza clave

**Eyebrow:** Niveles de autonomía
**H2:** ¿En qué nivel está *tu empresa?*  ← (1 de los 3 títulos con itálica)
**Sub:** No hace falta saltar de golpe. Cada nivel suma control y le saca trabajo repetitivo al equipo. Elegí uno y mirá cómo cambia el día a día.

**Interacción:** un selector segmentado con 5 botones (`N0 … N4`) y, debajo, una línea de progreso que se llena hasta el nivel elegido (en mobile, los 5 botones entran en una fila con scroll horizontal si hace falta). Es un `role="tablist"` accesible: se navega con flechas y Tab, y cada nivel es un `tabpanel`.

Al elegir un nivel cambia un **panel de dos columnas**:
- **Izquierda:** nombre del nivel, descripción y "cómo es un día" (3 bullets).
- **Derecha:** una **mini escena animada** del mismo proceso (una factura de proveedor) en ese nivel.

| Nivel | Nombre | Descripción | Mini escena (factura de proveedor) |
|---|---|---|---|
| N0 | Todo a mano | Mails, Excel y papeles. La información vive en la cabeza y la casilla de cada persona. | Un mail con adjunto → alguien lo copia a una planilla (celdas que se llenan una a una) → "¿Quién la cargó?" queda en el aire. |
| N1 | Todo en un lugar | Todo centralizado en una base de datos, con historial. Se sabe qué pasó, cuándo y quién lo hizo. | La factura entra a una lista central; aparece una línea de historial "Cargada por Lucía · 14:02". |
| N2 | El sistema hace, una persona revisa | El sistema lee, carga y arma; una persona revisa todo antes de que siga. | El sistema extrae los datos solo (campos que se completan) → badge "Revisar" → una persona marca ✓. |
| N3 | Un agente ejecuta, con confirmación | Un agente hace las acciones; según el rol, algunas necesitan confirmación de una persona. | El agente propone "Registrar y programar pago" → tarjeta "Aprobar / Rechazar" → Ana aprueba → entra al registro. |
| N4 | Solo las excepciones | Lo de siempre sale solo. La persona solo ve lo que se sale de lo normal. | Diez facturas pasan solas (contador que sube) y una queda marcada en ámbar: "Monto 40% mayor al habitual → revisar". |

**Cierre de la sección:**
- Texto: **"Te ayudamos a subir de nivel, paso a paso."** + botón `Agendá un diagnóstico →`
- Espacio para un video: un bloque 16:9 con miniatura y botón de play. **El iframe de YouTube no se carga hasta que se hace clic** (patrón "lite embed"), así no se suma peso al primer render. Mientras no haya link, muestra: [TODO Carlos: link al video de niveles].

**Estado inicial:** N0 seleccionado, para que todos se reconozcan en el punto de partida. Alternativa: que arranque en N2 y que la línea muestre que "la mayoría está entre N0 y N1". [TODO Carlos: elegí cuál.]

**Reduced motion:** la mini escena muestra su estado final, sin pasos animados. El cambio de nivel es instantáneo.

---

### 4.5 Qué hacemos

**Eyebrow:** Qué hacemos
**H2:** Procesos que se ordenan, y agentes que trabajan dentro de ellos.
**Sub:** No vendemos un paquete cerrado. Empezamos por el proceso que más tiempo le lleva a tu equipo y lo conectamos con lo que ya usan.

Reutiliza el **bento** (`.card` + `.viz-*`) con 5 tarjetas. Todas con datos de "Importadora del Sur (ejemplo)" y la etiqueta pequeña **"Ejemplo ilustrativo"** en cada mockup.

| Tarjeta | Tamaño | Texto | Mockup animado |
|---|---|---|---|
| **Control documental** | ancha (2 col) | Leemos los mails y sus adjuntos, ordenamos cada documento en la carpeta de su operación y te mostramos qué falta en un tablero verde/rojo. | Un mail entra → su adjunto "vuela" a la carpeta "Operación #214" → el checklist de la carpeta pasa una fila de rojo a verde (Factura ✓, B/L ✓, Certificado de origen ✕ → ✓). |
| **Gastos y pagos** | 1 col | Carga, validación, aprobación y orden de pago en un solo circuito. Cada OK queda registrado. | Pipeline de 4 pasos (Cargado → Validado → Aprobado por Ana → Orden de pago) que se va completando, como el `viz-cart` actual. |
| **Un agente dentro de cada panel** | 1 col | Le pedís acciones en lenguaje natural y actúa según tu rol. Siempre te muestra lo que va a hacer y espera tu confirmación. | Mini chat: "Mandale al despachante los docs de la #214" → el agente responde "Voy a enviar 3 archivos a … ¿Confirmás?" → botón "Confirmar" → ✓ Enviado. |
| **Tablero de dirección** | 1 col | Banco, cuentas corrientes, facturación y producción en una sola vista, al día. | 4 mini KPIs con contador (reutiliza `countUp`) + sparkline que se dibuja (reutiliza `.spark`). |
| **WhatsApp y mensajes** | ancha (2 col) | Fotos, comprobantes y consultas que llegan por WhatsApp entran solos al sistema, en el lugar correcto. | Burbuja de WhatsApp con la foto de un ticket → se transforma en una fila de gastos ("Combustible · $ 38.500 · Cargado por Martín") — reutiliza `.viz-wa`. |

Debajo, una línea: `Y se conecta con Outlook, Gmail, Drive, Excel, ARCA, bancos y tu ERP →` (ancla a la tira de integraciones o a contacto).

**Animación:** cada mockup arranca cuando la tarjeta entra en pantalla y se pausa al salir (como el stock sincronizado actual). Ciclos de 6 a 10 s.

---

### 4.6 Confianza — trazabilidad, control y seguridad

Esta es la **sección oscura (navy)** de la página: toma el lugar que hoy tiene el agente. Da peso visual a la parte que tiene que dar tranquilidad.

**Eyebrow:** Confianza
**H2:** Todo queda registrado. *Nada se hace sin permiso.*  ← (2 de 3 itálicas)
**Sub:** Cuando una empresa delega en agentes, la pregunta no es qué tan inteligentes son, sino quién controla qué. Por eso cada acción tiene un responsable, un registro y, cuando hace falta, una aprobación.

Layout: un bloque grande arriba (registro de auditoría) y tres bloques abajo. En mobile, todo apilado.

1. **Registro de auditoría** (bloque `.light` grande, animado). Una tabla de pocas filas que va sumando acciones:
   | Hora | Quién | Qué | Aprobó |
   |---|---|---|---|
   | 14:32 | Agente de pagos | Generó la orden de pago #OP-1182 | Ana R. ✓ |
   | 14:31 | Agente de documentos | Archivó el B/L en la operación #214 | — (automático) |
   | 14:29 | Lucía M. | Cambió el proveedor de la factura #A-0098 | — |
   La fila nueva entra arriba con un resaltado suave que se apaga. Un ícono 🔒 en la columna indica "registro inalterable". Pie: "Ejemplo ilustrativo".

2. **Permisos por rol.** Una matriz simple (filas: Dirección, Administración, Operaciones, Agente; columnas: Ver, Proponer, Aprobar, Pagar) con ✓ y –. Al pasar el mouse o hacer foco en un rol, se resalta su fila. Sin animación automática.

3. **Humano en el medio.** Una tarjeta "Acción propuesta: Pagar $ 1.240.000 a Transportes Andinos (ficticio)" con los botones **Aprobar / Rechazar**. Son interactivos (de mentira): si tocás Aprobar se confirma con ✓ y suma una fila al registro de auditoría de arriba; si tocás Rechazar pide motivo ("Falta la factura") y también queda registrado. Así la idea se entiende tocándola.

4. **Tus datos, cuidados.** Ícono + texto:
   > Cuando hace falta, todo corre en tu propia infraestructura. Nada se borra: cada documento, cada cambio y cada aprobación quedan guardados y se pueden consultar.
   [TODO Carlos: confirmá qué podemos prometer exactamente (por ejemplo, ¿en la nube de Microsoft/Azure del cliente? ¿backups? ¿dónde se alojan los datos por defecto?).]

**Franja de cierre** (ancho completo, debajo de los bloques):
> **Autonomía gradual.** Nada pasa a ser automático de un día para el otro. Primero el sistema propone y tu equipo revisa. Cuando los resultados lo justifican, y vos lo decidís, el agente gana autonomía.

---

### 4.7 Cómo trabajamos — el método

**Eyebrow:** Cómo trabajamos
**H2:** Un método, paso a paso y sin sorpresas.

Reutiliza `.steps` (la línea que se llena con el scroll) pasando de 4 a 7 pasos. Desktop: timeline **vertical** a la izquierda con los textos al costado (7 en horizontal no entran bien). Mobile: igual, vertical.

| # | Paso | Texto |
|---|---|---|
| 01 | Diagnóstico | Entendemos cómo funciona tu negocio y elegimos juntos un proceso piloto: el que más tiempo le saca a tu equipo. |
| 02 | Cálculo de valor | Medimos cuánto te cuesta hoy ese proceso en horas, errores y demoras, para que la decisión se tome con números. |
| 03 | Propuesta por etapas | Te pasamos una propuesta por escrito, dividida en etapas y con precio fijo. Sabés qué recibís en cada una. |
| 04 | Construcción a la vista | Ves resultados en semanas, no en meses. Lo probás con tus datos reales antes de activarlo. |
| 05 | Capacitación | Le enseñamos a tu equipo a usarlo y a entender qué hace cada agente. Nadie queda afuera. |
| 06 | Autonomía gradual y acompañamiento | Empezamos con revisión humana en todo. A medida que los resultados lo justifican, sube el nivel. Seguimos cerca. |
| 07 | Siguiente proceso | Con el primero andando, elegimos el próximo. La empresa sube de nivel proceso por proceso. |

**Animación:** cada paso se "enciende" (`.lit`) cuando la línea lo alcanza, como hoy. El paso 07 tiene una flecha que vuelve al 01 (un ciclo), dibujada en SVG.

---

### 4.8 Caso real (anónimo)

**Eyebrow:** Caso real
**H2:** Una empresa de comercio exterior, del mail al tablero.
**Sub:** Sin nombres, porque la confidencialidad también es parte del trabajo.

Layout: 4 tarjetas "Antes → Después", una por frente, y una fila de métricas abajo.

| Frente | Antes | Después |
|---|---|---|
| Control documental | Los documentos de cada operación llegaban por mail y se ordenaban a mano. | Un agente lee los mails, archiva cada documento en su operación y el tablero muestra qué falta. |
| Gastos y pagos | Los gastos se aprobaban por WhatsApp y se cargaban después. | Un circuito único: carga, validación, aprobación por rol y orden de pago, todo registrado. |
| Agente en los paneles | Para hacer algo había que saber dónde estaba cada cosa. | El equipo le pide acciones al agente dentro del panel, y el agente confirma antes de ejecutar. |
| Tablero de dirección | El estado del negocio se armaba a fin de mes. | La dirección ve banco, cuentas corrientes y operaciones al día. |

[TODO Carlos: revisá que cada "antes/después" sea fiel al caso real y que no identifique a la empresa.]

**Métricas** (3 casilleros, con estilo de KPI y visibles como placeholder hasta que estén):
- [TODO Carlos: horas por semana ahorradas en control documental]
- [TODO Carlos: tiempo de aprobación de un pago, antes vs. después]
- [TODO Carlos: semanas hasta los primeros resultados]

Si al lanzar no hay métricas, propongo **ocultar la fila entera** en vez de publicar los placeholders. [TODO Carlos: decidí.]

Animación: las flechas "antes → después" se dibujan al entrar en pantalla. Nada más.

---

### 4.9 Quién está detrás

Se mantiene la sección actual (foto, badges "6+ años" y "∞ mates", certificaciones y testimonios **sin tocar una coma**).

**Texto nuevo:**
- **H2:** Carlos Aranda
- **Lead:** Fundador de char.developer. Ingeniero en sistemas, con más de 6 años construyendo integraciones para Oracle, retailers internacionales y consultoras.
- **P1:** Viene de sistemas donde un error significa miles de pedidos mal procesados. Ahí aprendió que la tecnología funciona cuando hay control, registro y alguien responsable de cada paso.
- **P2:** Ese es el método que lidera hoy en char.developer: acompañar a cada empresa en su paso a los agentes de IA, de forma ordenada y gradual, y quedarse cerca para que funcione.
- **Chips:** Oracle Integration Certified · PL/SQL Certified · Retail internacional · Buenos Aires · remoto

(Se escribe en tercera persona porque así queda claro que es el fundador de un equipo. Alternativa: primera persona solo en esta sección, firmado por Carlos. [TODO Carlos: elegí.])

---

### 4.10 Hablemos claro

**Eyebrow:** Hablemos claro
**H2:** No es para todas las empresas. Y está bien.
**Sub:** Preferimos decirte que todavía no te conviene antes que venderte algo que no necesitás.

**Te va a servir si…**
- Tu equipo repite las mismas tareas todos los días
- Gran parte de la operación pasa por mails y planillas de Excel
- Hay información clave que depende de una sola persona
- Querés avanzar rápido, pero con orden y control

**Quizás todavía no, si…**
- Buscás reemplazar a todo tu equipo: los agentes sacan lo repetitivo, el criterio sigue siendo de las personas
- Una herramienta estándar ya te resuelve el problema: te la vamos a recomendar

Componente `.fit` sin cambios.

---

### 4.11 ¿Vendés online? (servicio secundario)

Bloque compacto: una sola tarjeta ancha con fondo `--bg-2`, no una sección de altura completa.

**Eyebrow:** ¿Vendés online?
**Título (h2 chico):** También ayudamos a tiendas online.
**Texto:** Atención automática a compradores, stock sincronizado entre canales, carritos recuperados y promociones masivas en Mercado Libre con **Promora**.
**Chips:** Tienda Nube · Shopify · WooCommerce · Mercado Libre
**Botón:** `Ver soluciones para ecommerce →` → `/ecommerce`

A la derecha, una miniatura estática del panel "Tu tienda, hoy" (HTML reducido, sin animación) o 3 eventos del feed actual congelados. Liviano.

---

### 4.12 En público

Se reutiliza la sección actual con ajustes de copy y un bloque de videos.

**Eyebrow:** Construimos en público
**H2:** Mostramos el trabajo mientras lo hacemos.
**Sub:** El problema, cómo lo pensamos y cómo quedó. Preferimos mostrarte algo funcionando antes que explicarte lo que se podría hacer.

- **Videos** (nuevo, arriba de los proyectos): 2 o 3 tarjetas 16:9 con el mismo patrón "lite embed" (el iframe se carga recién al hacer clic). [TODO Carlos: links de los videos de YouTube a mostrar.]
- **Proyectos:** Promora, Hardex y Presupuestos Ya, con su modal. El texto de cada uno pasa a plural donde corresponde.
- **Redes:** "Lo próximo que construyamos lo vas a ver primero en redes. Casos de empresas, demos y lo que se puede hacer hoy con agentes de IA." (Instagram, TikTok, YouTube, LinkedIn).

---

### 4.13 Preguntas frecuentes

**H2:** Lo que nos suelen preguntar.
**Sub:** ¿Tenés otra duda? Escribinos por WhatsApp y te responde una persona, no un agente.

1. **¿Los agentes reemplazan a mi equipo?**
   No. Se encargan de lo repetitivo, como leer mails, cargar datos o armar carpetas, para que tu equipo dedique su tiempo a lo que necesita criterio: clientes, proveedores y decisiones. Las decisiones importantes siempre pasan por una persona.
2. **¿Qué pasa con mis datos?**
   Quedan registrados y bajo tu control. Cada acción guarda quién la hizo y quién la aprobó. Cuando la empresa lo necesita, todo corre en su propia infraestructura. [TODO Carlos: validar el alcance exacto que querés prometer.]
3. **Ya usamos ChatGPT, ¿en qué cambia?**
   ChatGPT ayuda a una persona con una tarea puntual. Lo que hacemos nosotros es integrar la IA a los procesos de la empresa: conectada a tus mails, documentos y sistemas, con permisos por rol y un registro de todo lo que hace.
4. **¿Cuánto cuesta?**
   Trabajamos por etapas. Después del diagnóstico te pasamos una propuesta por escrito con precio fijo para cada etapa, así sabés de antemano cuánto vas a invertir y qué vas a recibir. [TODO Carlos: ¿el diagnóstico es gratis o pago? Si es pago, ¿se informa el precio?]
5. **¿Cuánto tarda?**
   Los primeros resultados se ven en semanas. Empezamos por un proceso piloto y, cuando está andando, seguimos con el próximo.
6. **¿Qué pasa si algo falla?**
   Todo queda monitoreado y registrado, así que se puede ver qué pasó y corregirlo. Mientras el agente gana autonomía, una persona revisa sus acciones. Y seguimos acompañando después del lanzamiento.
7. **¿Tengo que cambiar mis sistemas?**
   No. Trabajamos con lo que ya usás (Outlook, Gmail, Drive, Excel, WhatsApp, tu ERP) y lo conectamos. Si en algún caso conviene sumar algo, te lo explicamos antes.

---

### 4.14 Contacto

**H2:** Si tu equipo pierde tiempo en tareas repetitivas, *hablemos.*  ← (3 de 3 itálicas)
**Texto:** Contanos qué proceso te gustaría ordenar primero. Te respondemos con una opinión honesta, aunque la respuesta sea "esto todavía no lo necesitás".

**Botones (los mismos):**
- `Escribinos por WhatsApp` → `wa.me/5491173644722?text=Hola%2C%20quiero%20digitalizar%20un%20proceso%20de%20mi%20empresa...`
- `Agendá un diagnóstico →` → Cal.com

**Formulario (Web3Forms, misma access key):**

| Campo | Tipo | Requerido | Placeholder |
|---|---|---|---|
| Tu nombre | text | sí | Ana |
| Empresa y rubro | text | sí | Importadora del Sur · comercio exterior |
| Email o WhatsApp | text | sí | ana@empresa.com |
| ¿Qué proceso te está comiendo más tiempo? | textarea | sí | Ej: ordenar los documentos de cada operación que llegan por mail… |
| ¿Qué usan hoy? | checkboxes | no | Excel · Mails · ERP · WhatsApp · Otro |

- `subject`: "Nuevo diagnóstico desde la web — char.developer".
- El JS del formulario ya junta los checkboxes en un solo campo; se renombra de `plataformas` a `herramientas`.
- Mensajes de éxito y error en plural ("¡Listo, lo recibimos! En breve te escribimos.").

### Footer
`Agentes de IA y digitalización de procesos para empresas. Buenos Aires, Argentina.` + link a `/ecommerce`.

---

## 5. SEO y metadatos

```html
<title>char.developer — Agentes de IA para empresas, con control en cada paso</title>
<meta name="description" content="Acompañamos a empresas que trabajan con mails, Excel y papeles a digitalizar sus procesos y delegar en agentes de IA lo repetitivo, con trazabilidad, permisos por rol y aprobación humana.">
<meta property="og:title" content="Lo repetitivo lo hace un agente. Lo importante lo decidís vos.">
<meta property="og:description" content="Digitalizamos los procesos de tu empresa y ponemos agentes de IA a trabajar, con visibilidad, control y seguridad en cada paso.">
<meta property="og:image" content="https://www.chardeveloper.com.ar/images/og-image.jpg">  <!-- URL absoluta -->
```

- JSON-LD `ProfessionalService`: nueva descripción, `founder` Carlos Aranda y `serviceType` ["Digitalización de procesos", "Agentes de IA", "Automatización"]. Opcional: agregar `FAQPage` con las 7 preguntas.
- **OG image (1200×630):** la armo como un HTML con la estética de la web (frase central + mini versión de la oficina de agentes) y la exporto a JPG en la Fase 2. Hoy no existe ninguna.
- `/ecommerce`: title, description y canonical propios.

---

## 6. Animaciones: principios y técnica

**Principio:** cada animación cuenta orden y control. Estados que cambian, eventos que entran a un registro y aprobaciones que se confirman. Una sola cosa protagonista a la vez por pantalla.

**Técnica (sin dependencias nuevas):**
- CSS `@keyframes` + transiciones con `transform`/`opacity` (no animo `height`, `top` ni `width`, salvo barras chicas).
- Un pequeño "director" en `agents.js`: cada escena es una lista de pasos `{ at, do }` que corre con `setTimeout` encadenados. Se pausa con `IntersectionObserver` (fuera de pantalla) y `visibilitychange` (pestaña oculta), como ya hace el feed.
- Arranque diferido: las escenas empiezan después del evento `load` y del primer scroll o los 1,5 s, lo que pase primero.
- `prefers-reduced-motion`: cada escena tiene un `renderFinal()` que pinta el estado final y no programa timers. Ya existe el flag `reduced` en el JS y la regla global en el CSS.
- Mobile: la oficina pasa a 2×2 tarjetas compactas con el registro debajo (3 filas). Sin inclinación 3D (ya se desactiva sin puntero fino).

**Presupuesto de performance:**
- JS nuevo: ≤ 12 KB minificado (`agents.js`). Sin librerías.
- Sin imágenes nuevas arriba de la línea de pliegue (el hero es todo HTML/CSS/SVG).
- YouTube solo al hacer clic.
- Objetivo Lighthouse mobile: Performance ≥ 90, Accesibilidad ≥ 95, CLS ≈ 0 (las escenas reservan su alto final desde el primer render).

**Accesibilidad:**
- Contraste AA en todos los estados (el ámbar sobre blanco se usa con texto oscuro, no como color de texto).
- Selector de niveles como `tablist` con flechas, `Home`/`End` y foco visible.
- Aprobar/Rechazar son `<button>` reales con estado anunciado (`aria-live="polite"` solo en esa tarjeta).
- Los mockups decorativos llevan `aria-hidden="true"` y una descripción de una línea fuera del mockup.

**Si en algún momento hiciera falta una librería** (no lo creo): Motion One (~3 KB) sería la opción. No la instalo sin tu OK.

---

## 7. Plan de implementación (Fase 2, rama `landing-v2`)

Un commit por paso, para revisar de a uno:

1. Crear `ecommerce.html` con la landing actual + ajustes mínimos, rewrite en `vercel.json` y sitemap.
2. Header, footer y metadatos nuevos de la home.
3. Hero + oficina de agentes (`agents.js` + CSS v2).
4. Integraciones + El problema.
5. Niveles de autonomía.
6. Qué hacemos (5 mockups).
7. Confianza (sección oscura, auditoría, roles y aprobación interactiva).
8. Método + Caso real.
9. Quién, Hablemos claro, ¿Vendés online?, En público.
10. FAQ + Contacto (formulario nuevo).
11. OG image, pase de accesibilidad, reduced motion y Lighthouse.
12. Capturas desktop (1440px) y mobile (390px) de cada sección + lista de TODOs.

Pruebo todo local con un servidor estático. **Puedo hacer un deploy de preview en Vercel** (URL privada de la rama) para que lo veas en el celular; **producción, solo con tu confirmación.**

---

## 8. Decisiones (aprobadas el 2026-12-14)

1. **H1:** A, "Lo repetitivo lo hace un agente. Lo importante *lo decidís vos.*"
2. **Orden de secciones:** aprobado con los dos cambios.
3. **Stack:** HTML/CSS/JS sin framework ni librerías.
4. **Niveles:** arranca en N0.
5. **Caso real sin métricas:** en la rama y el preview se ven los placeholders; si al pasar a producción siguen faltando, se oculta la fila (`#caseMetrics`).
6. **"Quién está detrás":** en tercera persona.
7. **`/ecommerce`:** copy en plural.

Ajuste de implementación: la itálica serif quedó en 3 títulos (hero, Confianza y Contacto), no en Niveles, para respetar la regla de marca de 2–3 como máximo.

## 9. Lista de [TODO Carlos]

| # | Dónde | Qué falta |
|---|---|---|
| 1 | Hero / Contacto | ¿Evento de Cal.com específico para "diagnóstico"? (hoy: `/15min`) |
| 2 | Integraciones | Qué ERPs y bancos nombrar (solo los que podemos integrar de verdad) |
| 3 | Niveles | Link al video de YouTube de niveles |
| 4 | Confianza / FAQ | Alcance exacto de "tus datos en tu infraestructura" (dónde se alojan por defecto, backups) |
| 5 | Caso real | Validar que los antes/después sean fieles y no identifiquen a la empresa |
| 6 | Caso real | Métrica: horas por semana ahorradas en control documental |
| 7 | Caso real | Métrica: tiempo de aprobación de un pago, antes vs. después |
| 8 | Caso real | Métrica: semanas hasta los primeros resultados |
| 9 | FAQ | ¿El diagnóstico es gratis o pago? ¿Se publica el precio? |
| 10 | En público | Links de los videos de YouTube a mostrar |
| 11 | OG image | Aprobar el diseño de la imagen para compartir (la armo en la Fase 2) |
