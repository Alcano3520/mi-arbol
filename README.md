# Mi Árbol 🎄
Mensajes sorpresa en 3D para 4 ocasiones: 🎄 Navidad, 🔥 Año Viejo (se quema a la medianoche), ⏳ Cápsula del tiempo y 🎂 Cumpleaños. Comparte el link y tus amigos te dejan mensajes que se abren en la fecha especial.

- **Frontend:** `index.html` + `app.js` (lógica) + `scenes.js` (escenas 3D) + `vendor/three.min.js` (Three.js r128, licencia MIT). Sin build.
- **Links cortos:** `/mi-arbol/a/<id>` vía `404.html` + `redirect.js`.
- **Backend:** Supabase (esquema completo en `sql/esquema.sql`), esquema `arbol` (no expuesto). Solo 4 funciones públicas: `arbol_create_tree`, `arbol_get_tree`, `arbol_add_gift`, `arbol_open`.
- **Seguridad:** CSP estricta, límites por IP, bloqueo tras códigos incorrectos, códigos de 10 caracteres con hash, sin links en mensajes, campo trampa anti-bots.
- **Donaciones:** llena `CFG.donar` (Ko-fi, PayPal, Deuna) en `app.js`. Se muestran en el inicio, después de dejar un mensaje y al abrir los regalos.

## Cómo cobrar (configuración en `app.js` → `CFG`)
- **Donaciones:** `CFG.donar.kofi`, `CFG.donar.paypal`, `CFG.donar.deuna`.
- **Premium ($1.49):** pon tu PayPal.me en `CFG.premium.link`. El cliente paga y escribe el código de su árbol en la nota.
  Para activarlo: en Supabase → SQL Editor ejecuta `select arbol.activar_premium('CODIGO');`
- **Publicidad (AdSense):** requiere dominio propio. Pon `CFG.ads.client` (ca-pub-…) y `CFG.ads.slot`, y amplía la CSP de `index.html` con:
  `script-src 'self' https://pagead2.googlesyndication.com https://*.googlesyndication.com https://*.google.com https://*.gstatic.com https://*.doubleclick.net; img-src 'self' data: blob: https:; frame-src https://*.doubleclick.net https://*.google.com https://*.googlesyndication.com; connect-src https://syxzopyevfuwymmltbwn.supabase.co https://*.google.com https://*.googlesyndication.com https://*.doubleclick.net`
  y crea `ads.txt` en la raíz del dominio.
