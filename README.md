# Mi Árbol 🎄
Crea tu árbol de Navidad en 3D, comparte el link y tus amigos te dejan regalos con mensajes que se abren el 25 de diciembre.

- **Frontend:** `index.html` + `app.js` + `vendor/three.min.js` (Three.js r128, licencia MIT). Sin build.
- **Links cortos:** `/mi-arbol/a/<id>` vía `404.html` + `redirect.js`.
- **Backend:** Supabase, esquema `arbol` (no expuesto). Solo 4 funciones públicas: `arbol_create_tree`, `arbol_get_tree`, `arbol_add_gift`, `arbol_open`.
- **Seguridad:** CSP estricta, límites por IP, bloqueo tras códigos incorrectos, códigos de 10 caracteres con hash, sin links en mensajes, campo trampa anti-bots.
- **Donaciones:** pon tu link en `donateUrl` dentro de `app.js`.
