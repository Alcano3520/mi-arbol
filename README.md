# Mi Árbol 🎄
Mensajes sorpresa en 3D para 4 ocasiones: 🎄 Navidad, 🔥 Año Viejo (se quema a la medianoche), ⏳ Cápsula del tiempo y 🎂 Cumpleaños. Comparte el link y tus amigos te dejan mensajes que se abren en la fecha especial.

- **Frontend:** `index.html` + `app.js` (lógica) + `scenes.js` (escenas 3D) + `vendor/three.min.js` (Three.js r128, licencia MIT). Sin build.
- **Links cortos:** `/mi-arbol/a/<id>` vía `404.html` + `redirect.js`.
- **Backend:** Supabase, esquema `arbol` (no expuesto). Solo 4 funciones públicas: `arbol_create_tree`, `arbol_get_tree`, `arbol_add_gift`, `arbol_open`.
- **Seguridad:** CSP estricta, límites por IP, bloqueo tras códigos incorrectos, códigos de 10 caracteres con hash, sin links en mensajes, campo trampa anti-bots.
- **Donaciones:** llena `CFG.donar` (Ko-fi, PayPal, Deuna) en `app.js`. Se muestran en el inicio, después de dejar un mensaje y al abrir los regalos.
