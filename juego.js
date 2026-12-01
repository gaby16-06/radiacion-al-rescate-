// Ronda de preguntas, salud del paciente y guardado de la partida.
// Usa las funciones de index.html ($, show, title, o, player, host, placeHost, tone).

// Tema: "Un tumor cerca de órganos vitales".
// En cada pregunta la PRIMERA opción es la correcta; se mezclan al mostrarlas.
const QUESTIONS = [
  ["¿Qué es un tumor?",
    ["Un crecimiento anormal de células", "Una fractura de un hueso", "Una infección por un virus", "Una reacción alérgica"],
    "Un tumor es un grupo de células que crece de forma anormal."],
  ["¿Cómo se llama un tumor que NO es canceroso?",
    ["Benigno", "Maligno", "Metastásico", "Contagioso"],
    "Un tumor benigno no es canceroso."],
  ["¿Cuál es el principal desafío al tratar un tumor cerca de órganos vitales?",
    ["Tratarlo sin afectar demasiado los tejidos sanos", "Hacer que el paciente duerma más", "Usar la mayor radiación posible en todo el cuerpo", "Esperar a que el tumor crezca"],
    "Hay que atacar el tumor y proteger lo que está alrededor."],
  ["¿Cuáles son las dos opciones de tratamiento con radiación para este caso?",
    ["Terapia de protones y radioterapia externa", "Ecografía y resonancia magnética", "Vacunas y antibióticos", "Yeso y fisioterapia"],
    "Las dos usan radiación dirigida al tumor."],
  ["¿Qué partículas utiliza la «proton therapy»?",
    ["Protones", "Electrones de una pila", "Moléculas de agua", "Ondas de sonido"],
    "La terapia de protones usa precisamente protones."],
  ["¿Qué utiliza generalmente la radioterapia externa convencional?",
    ["Rayos X de alta energía", "Luz de una lámpara", "Ultrasonido", "Imanes sin radiación"],
    "Un equipo fuera del cuerpo dirige los rayos hacia el tumor."],
  ["¿Qué ventaja busca la terapia de protones cerca de órganos vitales?",
    ["Reducir la radiación que reciben los tejidos sanos cercanos", "Que no haga falta ningún médico", "Irradiar todo el cuerpo por igual", "Curar sin usar ningún equipo"],
    "Menos dosis en el tejido sano significa menos riesgo de daño."],
  ["¿Por qué los protones pueden proteger mejor lo que hay detrás del tumor?",
    ["Entregan casi toda su energía a una profundidad y allí se detienen", "Atraviesan todo el cuerpo sin frenarse", "Rebotan en la piel", "Solo funcionan sobre los huesos"],
    "Ese punto de máxima energía se llama pico de Bragg."],
  // Punto 3: comparación de los tratamientos
  ["Si el tumor está muy cerca de órganos vitales, ¿por qué podría no escogerse la radioterapia convencional?",
    ["Porque podría exponer más tejido sano a la radiación", "Porque nunca sirve contra el cáncer", "Porque no usa ningún tipo de radiación", "Porque solo se usa en animales"],
    "La radioterapia convencional puede ser efectiva, pero según la ubicación puede irradiar más tejido sano."],
  // Punto 4: desarrollo del tratamiento
  ["¿Cuál es el primer paso de la terapia de protones?",
    ["Tomar imágenes, como tomografía o resonancia, para localizar el tumor", "Dirigir los protones sin mirar nada antes", "Hacer ejercicio en la camilla", "Dar de alta al paciente"],
    "Primero hay que saber exactamente dónde está el tumor."],
  ["Después de localizar el tumor, ¿qué calculan los especialistas?",
    ["La dirección y la cantidad de radiación necesaria", "La estatura que tendrá el paciente", "El precio de la camilla", "La hora en que dormirá el paciente"],
    "La planificación define por dónde entra la radiación y cuánta dosis se da."],
  ["¿Qué debe hacer el paciente mientras la máquina dirige los protones?",
    ["Permanecer quieto en la camilla", "Caminar por la sala", "Sostener la máquina con las manos", "Cambiar de posición a cada momento"],
    "Si se mueve, la radiación podría no llegar al lugar planeado."],
  // Punto 5: riesgos
  ["¿Cuál es un posible efecto secundario de la terapia de protones?",
    ["Cansancio", "Crecer varios centímetros", "Cambiar el color de los ojos", "Que se rompan los huesos de inmediato"],
    "También puede haber irritación de la piel, inflamación o efectos a largo plazo en tejidos cercanos."],
  ["¿De qué dependen principalmente los riesgos del tratamiento?",
    ["De la ubicación del tumor y la dosis de radiación", "Del color de la camilla", "Del nombre del paciente", "Del día de la semana"],
    "La ubicación y la dosis determinan qué efectos pueden aparecer."],
  ["¿Cuándo puede el tratamiento causar caída del cabello?",
    ["Si se trata una zona donde crece el cabello", "Siempre, aunque se trate el pie", "Solo si el paciente se acuesta", "Cuando se toman las imágenes"],
    "La caída del cabello ocurre en la zona tratada, si allí crece cabello."]
];

const TOTAL = QUESTIONS.length, SECONDS = 30, ALERT = 10;
const PER = 3;                       // preguntas por paciente (un paciente por punto)
const PATIENTS = ["La enfermedad", "El tratamiento", "La mejor opción", "El proceso", "Los riesgos"];
const SAVE_KEY = "radiacion-al-rescate-pacientes";
const LETTERS = "ABCD";

// state se guarda completo: así se puede continuar la partida
let state = null, clock = null, locked = false, run = 0;

const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const anyOf = list => list[randInt(0, list.length - 1)];
const mix = list => {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = randInt(0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const patientOf = level => Math.floor(level / PER);
const health = correct => Math.round(correct * 100 / PER);    // salud de un paciente
// done = pacientes ya atendidos; state.lost guarda los que se perdieron
const saved = done => `Pacientes curados: ${done - state.lost.length} de ${PATIENTS.length}`;
const nameOf = level => SICK_PEOPLE[patientOf(level)].nombre;
const allLost = () => state.lost.length === PATIENTS.length;
const rightIndex = () => state.order.indexOf(0);
const optionText = i => QUESTIONS[state.level][1][state.order[i]];

/* ---------- Guardado ---------- */
function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); }
  catch (e) { /* el navegador no permite guardar */ }
}
function erase() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { }
}
function loadSave() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    const valid = s && typeof s.name === "string" && ["h", "m"].includes(s.g) &&
      ["mujer", "hombre"].includes(s.host) && Number.isInteger(s.level) && s.level >= 0 && s.level < TOTAL &&
      typeof s.chart === "boolean" && Array.isArray(s.lost) && Array.isArray(s.order) && s.order.length === 4 && Array.isArray(s.hidden) && s.used;
    return valid ? s : null;
  } catch (e) { return null; }
}
function offerContinue() {
  const s = loadSave();
  $("btnContinue").hidden = !s;
  if (s) $("btnContinue").textContent =
    `💾 Continuar partida de ${s.name} (paciente ${patientOf(s.level) + 1}, pregunta ${s.level % PER + 1})`;
}

/* ---------- Partida ---------- */
function newGame() {
  state = { name: player.name, g: player.g, host: hostType, level: 0, chart: true, lost: [], used: { half: false, board: false, call: false } };
  prepareQuestion();
  openGame();
}

function continueGame() {
  const s = loadSave();
  if (!s) return offerContinue();
  state = s;
  player.name = s.name; player.g = s.g; hostType = s.host;
  openGame();
}

function prepareQuestion() {
  state.order = mix([0, 1, 2, 3]);
  state.hidden = [];
  state.left = SECONDS;
}

function openGame() {
  Sonidos.preguntas();
  document.body.classList.add("quirofano");
  show("game");
  placeHost("gameHost");
  $("player").textContent = `${o("👨‍⚕️", "👩‍⚕️")} ${title()}`;
  if (state.chart) showChart(); else ask();
}

/* ---------- Ficha de cada paciente ---------- */
function showChart() {
  run++;
  stopClock();
  save();
  const p = patientOf(state.level), [icon, head, body] = points()[p];
  show("chart");
  placeHost("chartHost");
  $("chartPatient").textContent = `${icon} Paciente ${p + 1} de ${PATIENTS.length}`;
  $("chartTitle").textContent = head;
  const who = SICK_PEOPLE[p];
  $("chartFace").innerHTML = drawPatient(p, 0);
  $("chartWho").textContent = `${who.nombre}, ${who.edad} años · tumor cerca ${who.zona}`;
  $("chartBody").innerHTML = body;
  $("chartBody").querySelectorAll(".who").forEach(e => e.textContent = title());
  host.actuar(ACTS[5 + p], 9000);
  host.decir(LINES[5 + p](title()));
}

function attend() {
  state.chart = false;
  show("game");
  placeHost("gameHost");
  ask();
}

function stopClock() {
  clearInterval(clock);
  clock = null;
  Sonidos.pararCorazon();
}

function leaveGame() {
  run++;
  stopClock();
  document.body.classList.remove("quirofano");
  Sonidos.lobby();
}

function ask() {
  run++;
  stopClock();
  locked = false;
  save();
  const level = state.level;
  $("counter").textContent = `Paciente ${patientOf(level) + 1} · Pregunta ${level % PER + 1} de ${PER}`;
  $("question").textContent = QUESTIONS[level][0];
  $("panel").replaceChildren();
  window.scrollTo(0, 0);
  $("answers").replaceChildren(...state.order.map((_, i) => {
    const b = document.createElement("button");
    const letter = document.createElement("b");
    letter.textContent = LETTERS[i] + ":";
    b.append(letter, optionText(i));
    b.onclick = () => choose(i);
    if (state.hidden.includes(i)) { b.classList.add("gone"); b.disabled = true; }
    return b;
  }));
  drawHealth(health(level % PER));
  buttons();
  host.actuar([["explica", "ficha", "senala"][level % 3], "senala"], 3000);
  host.decir(anyOf([
    `${title()}, el paciente te necesita. Piensa bien.`,
    `Atención, ${title()}: pregunta ${level % PER + 1}.`,
    `${title()}, ¡tú puedes! Tienes ${state.left} segundos.`
  ]));
  startClock();
}

function startClock() {
  const showTime = () => {
    $("timer").textContent = `⏱ ${state.left}`;
    $("timer").classList.toggle("hurry", state.left <= ALERT);
  };
  showTime();
  if (state.left <= ALERT) Sonidos.corazon(state.left);
  clock = setInterval(() => {
    state.left--;
    save();
    showTime();
    if (state.left === ALERT) {
      Sonidos.corazon(ALERT);
      host.decir(`¡Rápido, ${title()}! Se acaba el tiempo.`);
    }
    if (state.left <= 0) timeUp();
  }, 1000);
}

function drawHealth(value) {
  $("healthValue").textContent = value + " %";
  $("healthBar").style.width = value + "%";
  $("healthBar").style.background = value < 40 ? "#e5484d" : value < 70 ? "#ffb02e" : "#2fcc6b";
  const who = SICK_PEOPLE[patientOf(state.level)];
  $("patient").innerHTML = drawPatient(patientOf(state.level), value);
  $("patientName").textContent = `${who.nombre}, ${who.edad} años`;
  const now = patientOf(state.level);
  $("ladder").replaceChildren(...PATIENTS.map((name, i) => {
    const li = document.createElement("li");
    const lost = state.lost.includes(i);
    const mark = lost ? "❌" : i < now ? "✅" : i === now ? "🛏️" : "⏳";
    li.innerHTML = `<span>${i + 1}. ${name}</span><span>${mark}</span>`;
    li.className = i === now ? "now" : lost ? "lost" : i < now ? "safe" : "";
    return li;
  }));
}

function buttons() {
  for (const k of ["half", "board", "call"]) $(k).disabled = locked || state.used[k];
  $("quit").disabled = $("saveExit").disabled = locked;
}

function panel(message, actions = []) {
  const card = document.createElement("div");
  card.className = "card";
  const p = document.createElement("p");
  p.textContent = message;
  card.append(p);
  for (const [label, fn, main] of actions) {
    const b = document.createElement("button");
    b.textContent = label;
    if (main) b.className = "main-btn";
    b.onclick = fn;
    card.append(b);
  }
  $("panel").replaceChildren(card);
  // En pantallas pequeñas, mostrar el mensaje sin tener que bajar a buscarlo
  card.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

const answerButtons = () => [...$("answers").children];
const unselect = () => answerButtons().forEach(b => b.classList.remove("sel"));
const closePanel = () => { unselect(); $("panel").replaceChildren(); };

function choose(i) {
  if (locked) return;
  answerButtons().forEach((b, j) => b.classList.toggle("sel", i === j));
  tone([330], 0.1);
  panel(`${title()}, ¿«${LETTERS[i]}» es tu respuesta definitiva?`, [
    ["Sí, definitiva", () => resolve(i), true],
    ["Déjame pensar", closePanel]
  ]);
}

function lockAnswers() {
  locked = true;
  stopClock();
  buttons();
  answerButtons().forEach(b => b.disabled = true);
}

// Deja guardado de inmediato lo que sigue, para que no se pueda repetir la pregunta
function saveAhead(level, chart) {
  if (level >= TOTAL || allLost()) return erase();
  const current = state;
  state = { ...current, level, chart };
  prepareQuestion();
  save();
  state = current;
}

function goTo(level, chart) {
  state.level = level;
  state.chart = chart;
  prepareQuestion();
  if (chart) showChart(); else ask();
}

// Marca al paciente como perdido y ofrece continuar
function losePatient(message) {
  const level = state.level, p = patientOf(level), following = (p + 1) * PER;
  state.lost.push(p);
  saveAhead(following, true);
  drawHealth(0);
  const over = following >= TOTAL || allLost();
  panel(`${message} Perdiste a ${nameOf(level)}.`, [[
    over ? "Ver resultado" : "Recibir al siguiente paciente →",
    () => {
      if (!over) return goTo(following, true);
      const kind = allLost() ? "fired" : "partial";
      finish(kind, saved(PATIENTS.length));
    }, true]]);
}

function resolve(i) {
  if (locked) return;
  lockAnswers();
  const level = state.level, good = i === rightIndex();
  const [, options, why] = QUESTIONS[level];
  const right = rightIndex();
  answerButtons()[right].classList.add("good");
  if (!good) {
    answerButtons()[i].classList.add("bad");
    Sonidos.incorrecta();
    host.equivocarse(title());
    losePatient(`${player.name}, la respuesta correcta era «${options[0]}». ${why}`);
    return;
  }
  Sonidos.correcta();
  host.acertar(title());
  const value = health(level % PER + 1);
  const cured = (level + 1) % PER === 0, last = level + 1 === TOTAL;
  saveAhead(level + 1, cured);
  drawHealth(value);
  const news = cured ? `¡${nameOf(level)} recibe el alta!` : `El paciente sube a ${value} % de salud.`;
  panel(`¡Correcto, ${title()}! ${why} ${news}`,
    [[last ? "Ver resultado 🏆" : cured ? "Recibir al siguiente paciente →" : "Siguiente pregunta →", () => {
      if (!last) return goTo(level + 1, cured);
      finish(state.lost.length ? "partial" : "win", saved(PATIENTS.length));
    }, true]]);
}

function timeUp() {
  if (locked) return;
  lockAnswers();
  const level = state.level;
  unselect();
  Sonidos.incorrecta();
  host.actuar(["preocupado"]);
  host.decir(`¡Se acabó el tiempo, ${title()}!`);
  losePatient(`${player.name}, se acabaron los ${SECONDS} segundos. La respuesta correcta era «${QUESTIONS[level][1][0]}».`);
}

/* ---------- Ayudas ---------- */
const openOptions = () => [0, 1, 2, 3].filter(i => !state.hidden.includes(i));

$("half").onclick = () => {
  state.used.half = true;
  state.hidden = mix(openOptions().filter(i => i !== rightIndex())).slice(0, 2);
  save(); buttons(); closePanel();
  state.hidden.forEach(i => { answerButtons()[i].classList.add("gone"); answerButtons()[i].disabled = true; });
  host.decir(`${title()}, quité dos respuestas incorrectas.`);
};

// Las ayudas aciertan casi siempre, pero menos en las preguntas difíciles
function guess() {
  const wrong = openOptions().filter(i => i !== rightIndex());
  return Math.random() < 0.95 - state.level * 0.035 ? rightIndex() : anyOf(wrong);
}

$("board").onclick = () => {
  state.used.board = true; save(); buttons(); unselect();
  const open = openOptions(), favourite = guess(), votes = [0, 0, 0, 0];
  votes[favourite] = randInt(55, 80);
  let rest = 100 - votes[favourite];
  const others = open.filter(i => i !== favourite);
  others.forEach((i, n) => {
    votes[i] = n === others.length - 1 ? rest : randInt(0, rest);
    rest -= votes[i];
  });
  panel(`${title()}, así votó la junta médica:`);
  for (const i of open) {
    const row = document.createElement("div");
    row.className = "bar";
    row.innerHTML = `<b>${LETTERS[i]}</b><span><i style="width:${votes[i]}%"></i></span><span>${votes[i]}%</span>`;
    $("panel").firstChild.append(row);
  }
};

$("call").onclick = () => {
  state.used.call = true; save(); buttons(); unselect();
  const i = guess();
  panel(`📞 «Hola, ${title()}, habla el especialista. Creo que es la ${LETTERS[i]}: ${optionText(i)}».`);
};

$("quit").onclick = () => {
  unselect();
  panel(`${title()}, ¿quieres retirarte? El paciente queda con ${health(state.level % PER)} % de salud.`, [
    ["Sí, me retiro", () => { if (locked) return; lockAnswers(); erase(); finish("quit", saved(patientOf(state.level))); }, true],
    ["Seguir jugando", closePanel]
  ]);
};

$("saveExit").onclick = () => {
  save();
  leaveGame();
  offerContinue();
  show("start");
};

/* ---------- Final ---------- */
function finish(kind, result) {
  leaveGame();
  const info = {
    win: ["🏆", `¡${title()}, curaste a todos tus pacientes!`, `Respondiste todo bien. ${player.name}, la radiación vino al rescate gracias a ti.`],
    quit: ["👏", `Buena decisión, ${title()}`, `${player.name}, gracias por tu turno en el hospital.`],
    partial: ["🏥", `Turno terminado, ${title()}`, `${player.name}, salvaste a algunos pacientes, pero perdiste a ${state.lost.length}. ¡Puedes lograrlo con todos!`],
    fired: ["🚪", `¡${title()}, te echaron del hospital!`, `${player.name}, perdiste a todos tus pacientes. Estudia el caso y vuelve a intentarlo.`]
  }[kind];
  $("endIcon").textContent = info[0];
  $("endTitle").textContent = info[1];
  $("endText").textContent = info[2];
  $("endHealth").textContent = `❤️ ${result}`;
  show("end");
  placeHost("endHost");
  if (kind === "win" || kind === "quit") host.actuar(["celebra", "pulgar"], 4000);
  else host.actuar(["preocupado"]);
  host.decir(kind === "win" ? `¡Lo lograste, ${title()}!`
    : kind === "fired" ? `Lo siento, ${title()}. El director pide que salgas del hospital.`
    : `Gracias por cuidar a los pacientes, ${title()}.`);
}

$("btnPlay").onclick = newGame;
$("btnAttend").onclick = attend;
$("btnChartExit").onclick = () => { save(); leaveGame(); offerContinue(); show("start"); };
$("btnAgain").onclick = newGame;
$("btnContinue").onclick = continueGame;
offerContinue();
