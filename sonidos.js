// Sonidos del juego. Los MP3 deben estar en la misma carpeta que el juego.
//   Sonidos.lobby()            música principal + pitido del marcapasos
//   Sonidos.preguntas()        música de las preguntas
//   Sonidos.corazon(segundos)  corazón que se va acelerando durante ese tiempo
//   Sonidos.pararCorazon()     al responder la pregunta
//   Sonidos.correcta() / Sonidos.incorrecta()
//   Sonidos.voz("mujer" | "hombre", ms) mientras habla el presentador; Sonidos.callar()
//   Sonidos.silenciar(true/false)
const Sonidos = (() => {
  const PISTAS = { lobby: "lobby musica.mp3", preguntas: "preguntas musica.mp3" };
  const VOLUMEN = 0.6, BEEP_TIME = 60 / 68;
  // Tramo de latidos rápidos dentro de "corazon sonido.mp3" (en segundos)
  const LATIDO_DESDE = 2.46, LATIDO_HASTA = 7.16;

  let ctx, marcapasos, reloj, nextBeep, muted = false;
  let musica, actual = "lobby", latido, latidoReloj, efecto;
  let hablando, vozFin, vozEspera;

  const audio = archivo => {
    const a = new Audio(archivo);
    a.preload = "auto";
    a.muted = muted;
    return a;
  };
  // El navegador solo deja sonar después de un clic; si falta el archivo, sigue sin sonido
  const tocar = a => a.play().catch(() => {});

  const fx = {
    corazon: audio("corazon sonido.mp3"),
    correcta: audio("respuesta correcta sonido.mp3"),
    incorrecta: audio("respuesta incorrecta sonido.mp3"),
    mujer: audio("sonido dialogo mujer.mp3"),
    hombre: audio("sonido dialogo hombre.mp3")
  };

  // La música baja mientras suena el corazón o un efecto
  function ajustarVolumen() {
    const agachar = latido || hablando || (efecto && !efecto.paused && !efecto.ended);
    if (musica) musica.volume = VOLUMEN * (agachar ? 0.3 : 1);
    if (marcapasos) marcapasos.gain.value = agachar ? 0.25 : 1;
  }

  function pitido(t, freq, dur, volumen, tipo) {
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = tipo;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(volumen, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(marcapasos);
    osc.start(t); osc.stop(t + dur + 0.05);
  }

  function iniciarMarcapasos() {
    try {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        marcapasos = ctx.createGain();
        marcapasos.connect(ctx.destination);
      }
      ctx.resume();
      if (reloj) return;
      nextBeep = ctx.currentTime + 0.1;
      reloj = setInterval(() => {
        nextBeep = Math.max(nextBeep, ctx.currentTime);
        while (nextBeep < ctx.currentTime + 0.3) {
          if (!muted) {
            pitido(nextBeep, 1900, 0.015, 0.03, "square");      // chasquido del marcapasos
            pitido(nextBeep + 0.03, 940, 0.13, 0.07, "sine");   // pitido del monitor
          }
          nextBeep += BEEP_TIME;
        }
      }, 100);
    } catch (e) { /* sin audio disponible */ }
  }

  // iPhone y iPad solo dejan sonar los audios que se activaron con un toque
  let activados = false;
  function activarEfectos() {
    if (activados) return;
    activados = true;
    Object.values(fx).forEach(a => {
      a.muted = true;
      const intento = a.play();
      if (!intento) return;
      intento.then(() => {
        if (a !== latido && a !== hablando && a !== efecto) { a.pause(); a.currentTime = 0; }
        a.muted = muted;
      }).catch(() => { a.muted = muted; activados = false; });
    });
  }

  function iniciar() {
    activarEfectos();
    iniciarMarcapasos();
    if (!musica) { musica = new Audio(); musica.loop = true; }
    if (musica.dataset.nombre !== actual) { musica.dataset.nombre = actual; musica.src = PISTAS[actual]; }
    musica.muted = muted;
    ajustarVolumen();
    tocar(musica);
  }

  function pararCorazon() {
    if (!latido) return;
    clearInterval(latidoReloj);
    latido.pause();
    latido = null;
    ajustarVolumen();
  }

  function corazon(segundos) {
    pararCorazon();
    latido = fx.corazon;
    latido.currentTime = LATIDO_DESDE;
    const inicio = performance.now();
    const acelerar = () => {
      const avance = Math.min(1, (performance.now() - inicio) / (segundos * 1000));
      latido.playbackRate = 0.85 + 0.85 * avance * avance;   // de lento a muy rápido
      latido.volume = 0.6 + 0.4 * avance;
      if (latido.currentTime >= LATIDO_HASTA) latido.currentTime -= LATIDO_HASTA - LATIDO_DESDE;
      if (avance >= 1) pararCorazon();
    };
    acelerar();
    latidoReloj = setInterval(acelerar, 40);
    tocar(latido);
    ajustarVolumen();
  }

  function reproducirEfecto(nombre, desde, volumen) {
    pararCorazon();
    if (efecto) efecto.pause();
    efecto = fx[nombre];
    efecto.currentTime = desde;   // salta el silencio inicial del archivo
    efecto.volume = volumen;
    efecto.onended = ajustarVolumen;
    tocar(efecto);
    ajustarVolumen();
  }

  function callar() {
    clearTimeout(vozEspera);
    clearTimeout(vozFin);
    if (!hablando) return;
    hablando.pause();
    hablando = null;
    ajustarVolumen();
  }

  // El sonido se repite mientras dure la frase
  function voz(quien, ms) {
    callar();
    // Si está sonando "correcta" o "incorrecta", la voz espera a que termine
    const resta = efecto && !efecto.paused && !efecto.ended && efecto.duration
      ? (efecto.duration - efecto.currentTime) * 1000 : 0;
    vozEspera = setTimeout(() => {
      hablando = fx[quien];
      hablando.loop = true;
      hablando.currentTime = 0;
      hablando.volume = quien === "mujer" ? 1 : 0.7;   // la grabación del doctor viene más fuerte
      tocar(hablando);
      ajustarVolumen();
      vozFin = setTimeout(callar, ms);
    }, resta);
  }

  function silenciar(valor) {
    muted = valor;
    [musica, ...Object.values(fx)].forEach(a => { if (a) a.muted = valor; });
  }

  return {
    iniciar,
    lobby() { actual = "lobby"; iniciar(); },
    preguntas() { actual = "preguntas"; iniciar(); },
    corazon,
    pararCorazon,
    voz,
    callar,
    correcta() { reproducirEfecto("correcta", 0.15, 0.9); },
    incorrecta() { reproducirEfecto("incorrecta", 0.55, 0.8); },
    silenciar
  };
})();
