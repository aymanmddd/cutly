// La intro del logo va en el HTML inicial, no montada por React: así el logo se pinta
// en el primer fotograma y la web aparece después, nunca al revés.
// Los cuatro mp4 son los originales, sin recomprimir ni recolorear.
const VIDEOS = {
  hc: "https://base44.app/api/apps/6b2c544d3ad292f40819b8e0/files/mp/public/6b2c544d3ad292f40819b8e0/20bf8c0f0a8039ad218d45edfa33bcbd_intro-horizontal-claro.mp4",
  vc: "https://base44.app/api/apps/6b2c544d3ad292f40819b8e0/files/mp/public/6b2c544d3ad292f40819b8e0/111368ad4d19246a7667fbff43fabe00_intro-vertical-claro.mp4",
  ho: "https://base44.app/api/apps/6b2c544d3ad292f40819b8e0/files/mp/public/6b2c544d3ad292f40819b8e0/3e3244dd62e077286646b808b7829f71_intro-horizontal-oscuro.mp4",
  vo: "https://base44.app/api/apps/6b2c544d3ad292f40819b8e0/files/mp/public/6b2c544d3ad292f40819b8e0/74e7180d562a9df683dd892ab2d8fe2c_intro-vertical-oscuro.mp4",
};

// Elige el vídeo antes del primer pintado y lo arranca con sonido.
export const INTRO_SCRIPT = `
(function () {
  var V = ${JSON.stringify(VIDEOS)};
  var raiz = document.documentElement;
  var capa = document.getElementById("cutly-intro");
  var v = document.getElementById("cutly-intro-video");
  if (!capa || !v) return;

  // Mismo criterio y misma clave de tema que la app: la preferencia guardada manda.
  var guardado = null;
  try { guardado = localStorage.getItem("cutly-tema"); } catch (e) {}
  var tema = raiz.getAttribute("data-theme");
  var claro = guardado === "claro" ? true
    : guardado === "oscuro" ? false
    : tema ? tema === "claro"
    : !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches);

  var clave = (window.innerWidth >= 768 ? "h" : "v") + (claro ? "c" : "o");
  if (V[clave]) v.src = V[clave];
  capa.style.backgroundColor = claro ? "#F3EDE3" : "#000000";

  var vivo = true;
  var suena = false;
  var relojes = [];
  var GESTOS = ["pointerdown", "touchstart", "touchend", "click", "keydown"];
  var OPC = { passive: true, capture: true };

  function marcar() {
    try { localStorage.setItem("cutly_sonido_ok", "1"); } catch (e) {}
  }
  function recordado() {
    try { return localStorage.getItem("cutly_sonido_ok") === "1"; } catch (e) { return false; }
  }
  function conSonido() {
    v.muted = false;
    v.volume = 1;
    var intento = v.play();
    if (intento && intento.then) {
      intento.then(function () { if (!v.muted) { suena = true; marcar(); } }, function () {});
    }
  }
  function quitarGestos() {
    for (var i = 0; i < GESTOS.length; i++) window.removeEventListener(GESTOS[i], conGesto, OPC);
  }
  function cerrar() {
    if (!vivo) return;
    vivo = false;
    for (var i = 0; i < relojes.length; i++) clearTimeout(relojes[i]);
    quitarGestos();
    raiz.classList.remove("cutly-intro-on");
    capa.style.display = "none";
    try { v.pause(); v.removeAttribute("src"); v.load(); } catch (e) {}
  }
  // En iOS y Android el audio solo arranca dentro de un gesto real del usuario.
  function conGesto() {
    if (!vivo) return;
    if (!v.paused && !v.muted) return;
    try { v.currentTime = 0; } catch (e) {}
    conSonido();
  }

  v.playbackRate = 1;
  try { v.currentTime = 0; } catch (e) {}
  conSonido();
  if (recordado()) {
    [0, 150, 600].forEach(function (ms) {
      relojes.push(setTimeout(function () { if (vivo && !suena) conSonido(); }, ms));
    });
  }
  for (var g = 0; g < GESTOS.length; g++) window.addEventListener(GESTOS[g], conGesto, OPC);
  v.addEventListener("ended", cerrar);
  v.addEventListener("error", cerrar);
  relojes.push(setTimeout(cerrar, 12000));
})();
`;