/* ==========================================================================
   Kiosco de visitas (tablet de recepción).
   1. Bloqueo del botón/gesto "atrás" de Android: la tablet corre la app
      "RYM Visitas" fijada en pantalla; si "atrás" llega al inicio del
      historial, Android intenta cerrar la app y, con la pantalla fijada, se
      queda trabada. Aquí se consume ese "atrás" para que no salga nunca.
   2. Confirmación: vuelve sola al formulario y sin acumular historial.
   3. Sonido de "acceso concedido" en la confirmación.
   ========================================================================== */
(function () {
    'use strict';

    var inicio = document.body.getAttribute('data-kiosco-inicio') || '';

    /* ---------- 1. Bloqueo de "atrás" ----------
       Dos capas, porque Chrome limita ambas para evitar abusos:
       - history.pushState: se mete una entrada "trampa" con la misma URL; al
         presionar atrás solo se consume esa entrada (popstate) y se vuelve a
         armar. Chrome se SALTA las entradas creadas sin interacción del
         usuario, por eso se rearma también en cada toque/tecla.
       - CloseWatcher (Chrome 120+): Android entrega el "atrás" a este
         observador antes que al historial; cubre el caso de presionar atrás
         nada más abrir la app, cuando aún nadie ha tocado la pantalla. */
    var armado = false;

    function armarHistorial() {
        if (armado) return;
        try {
            history.pushState({ kiosco: 1 }, '', location.href);
            armado = true;
        } catch (e) { /* sin History API: nada que hacer */ }
    }

    window.addEventListener('popstate', function () {
        armado = false;
        armarHistorial();
        // Pudo haberse creado sin interacción (Chrome la saltaría): el
        // siguiente toque la vuelve a armar.
        armado = false;
    });

    function alInteractuar() {
        armarHistorial();
        armarVigilante();
    }
    document.addEventListener('pointerdown', alInteractuar, true);
    document.addEventListener('keydown', alInteractuar, true);

    var vigilante = null;
    function armarVigilante() {
        if (vigilante || typeof window.CloseWatcher !== 'function') return;
        try {
            vigilante = new window.CloseWatcher();
            vigilante.onclose = function () {
                vigilante = null;
                armarVigilante();
            };
        } catch (e) { vigilante = null; }
    }

    armarHistorial();
    armarVigilante();

    /* ---------- 2. Confirmación: reinicio automático ----------
       location.replace() en vez de un enlace normal: el formulario sustituye
       a la confirmación en el historial en lugar de apilarse encima. */
    var ok = document.querySelector('[data-checador-ok]');

    function reiniciar() {
        location.replace(inicio || location.href);
    }

    var btn = document.querySelector('[data-kiosco-reinicio]');
    if (btn) {
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            reiniciar();
        });
    }

    if (ok) {
        var cuenta    = document.querySelector('[data-kiosco-cuenta]');
        var segundosEl = document.querySelector('[data-kiosco-segundos]');
        var restantes = parseInt(segundosEl ? segundosEl.textContent : '15', 10) || 15;
        if (cuenta) cuenta.hidden = false;
        var timer = setInterval(function () {
            restantes -= 1;
            if (segundosEl) segundosEl.textContent = String(Math.max(restantes, 0));
            if (restantes <= 0) {
                clearInterval(timer);
                reiniciar();
            }
        }, 1000);
    }

    /* ---------- 3. Sonido de confirmación ----------
       Solo en "registro recibido". Web Audio API (dos tonos ascendentes): no
       depende de un archivo de audio ni de una conexión externa. */
    if (!ok) return;

    try {
        var Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        var ctx = new Ctx();

        // Dos notas ascendentes (do agudo -> mi agudo), con fade out para que
        // no truene: envolvente simple de volumen por nota.
        var notas = [
            { freq: 880,  inicio: 0,    duracion: 0.14 },
            { freq: 1318, inicio: 0.12, duracion: 0.22 },
        ];

        notas.forEach(function (n) {
            var osc  = ctx.createOscillator();
            var gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = n.freq;

            var t0 = ctx.currentTime + n.inicio;
            var t1 = t0 + n.duracion;
            gain.gain.setValueAtTime(0, t0);
            gain.gain.linearRampToValueAtTime(0.35, t0 + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, t1);

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t0);
            osc.stop(t1 + 0.02);
        });
    } catch (e) {
        // Silencioso a propósito: si el navegador bloquea el audio (o no
        // soporta Web Audio API), el registro ya se guardó; el sonido es
        // solo un refuerzo, nunca debe romper la pantalla de confirmación.
    }
})();
