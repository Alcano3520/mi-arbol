// Convierte /mi-arbol/a/<id> en /mi-arbol/?a=<id> (links cortos en GitHub Pages)
(function () {
  var m = location.pathname.match(/\/a\/([a-z0-9]{4,12})\/?$/i);
  location.replace("/mi-arbol/" + (m ? "?a=" + m[1].toLowerCase() : ""));
})();
