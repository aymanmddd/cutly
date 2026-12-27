// La intro del logo va en el HTML inicial, no montada por React: así el logo se pinta
// en el primer fotograma y la web aparece después, nunca al revés.
// Los cuatro mp4 son los originales, sin recomprimir ni recolorear.
const VIDEOS = {
  hc: "https://base44.app/api/apps/6b2c544d3ad292f40819b8e0/files/mp/public/6b2c544d3ad292f40819b8e0/20bf8c0f0a8039ad218d45edfa33bcbd_intro-horizontal-claro.mp4",
  vc: "https://base44.app/api/apps/6b2c544d3ad292f40819b8e0/files/mp/public/6b2c544d3ad292f40819b8e0/111368ad4d19246a7667fbff43fabe00_intro-vertical-claro.mp4",
  ho: "https://base44.app/api/apps/6b2c544d3ad292f40819b8e0/files/mp/public/6b2c544d3ad292f40819b8e0/3e3244dd62e077286646b808b7829f71_intro-horizontal-oscuro.mp4",
  vo: "https://base44.app/api/apps/6b2c544d3ad292f40819b8e0/files/mp/public/6b2c544d3ad292f40819b8e0/74e7180d562a9df683dd892ab2d8fe2c_intro-vertical-oscuro.mp4",
};

// Elige el vídeo antes del primer pintado y lo arranca solo, sin esperar a nadie.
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

  // Un <audio> oculto con el mismo mp4: iOS desbloquea antes un elemento de audio
  // que un vídeo, así el clic final se oye aunque el vídeo siga en silencio.
  var audio = document.createElement("audio");
  audio.preload = "auto";
  audio.setAttribute("playsinline", "");
  audio.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none;";
  if (V[clave]) audio.src = V[clave];
  capa.appendChild(audio);

  var vivo = true;
  var relojes = [];
  var GESTOS = ["pointerdown", "touchstart", "touchend", "click", "keydown"];
  var OPC = { passive: true, capture: true };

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
    try { audio.pause(); audio.removeAttribute("src"); audio.load(); } catch (e) {}
    try { v.pause(); v.removeAttribute("src"); v.load(); } catch (e) {}
  }
  // Antes que nada, al cargar: play() con sonido (Chrome de escritorio con visitas
  // previas lo permite y la animación suena desde el primer fotograma).
  // Si el navegador lo rechaza, arranca en silencio y sonará con el primer toque.
  function arrancar() {
    v.muted = false;
    v.volume = 1;
    var intento = v.play();
    if (intento && intento.catch) {
      intento.catch(function () {
        v.muted = true;
        var segundo = v.play();
        if (segundo && segundo.catch) segundo.catch(function () {});
      });
    }
  }
  // Si arrancó en silencio, el primer gesto real la enciende desde donde va.
  // OJO: el play() con sonido tiene que ir DENTRO del gesto y de forma síncrona.
  // iOS y Android solo desbloquean el audio si la llamada ocurre en el propio gesto,
  // nunca en un setTimeout ni dentro de una promesa.
  function conGesto() {
    if (!vivo) return;
    var yaSuena = !v.muted && !v.paused;

    v.muted = false;
    v.volume = 1;
    var intento = null;
    try { intento = v.play(); } catch (e) {}
    if (intento && intento.then) {
      intento.then(
        function () {
          // El vídeo ya suena: el <audio> sobra y se calla para no oírlo dos veces.
          if (!v.muted && !v.paused) { try { audio.pause(); } catch (e) {} }
        },
        function () {
          // Sigue rechazando: vuelve al silencio, la animación continúa igual y se
          // reintenta en cada gesto posterior, sin límite y sin reiniciar nada.
          v.muted = true;
          var segundo = v.play();
          if (segundo && segundo.catch) segundo.catch(function () {});
        }
      );
    }

    if (yaSuena) return;
    // En paralelo y en este mismo gesto, el <audio> con el mismo mp4 arranca desde
    // el segundo exacto del vídeo: así se oye el clic aunque el vídeo siga mudo.
    audio.muted = false;
    audio.volume = 1;
    try { audio.currentTime = v.currentTime || 0; } catch (e) {}
    var suena = null;
    try { suena = audio.play(); } catch (e) {}
    if (suena && suena.catch) suena.catch(function () {});
  }

  v.playbackRate = 1;
  try { v.currentTime = 0; } catch (e) {}
  arrancar();
  for (var g = 0; g < GESTOS.length; g++) window.addEventListener(GESTOS[g], conGesto, OPC);
  v.addEventListener("ended", cerrar);
  v.addEventListener("error", cerrar);
  relojes.push(setTimeout(cerrar, 12000));
})();
`;