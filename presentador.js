// Presentadores animados (dibujo propio en SVG, inspirado en las imágenes de referencia).
// Uso: const p = Presentador.crear(contenedor, "mujer" | "hombre");
//      p.actuar(["saludo", "explica"], milisegundosHablando);
const Presentador = (() => {
  const LOOKS = {
    mujer: { skin: "#d99578", shade: "#c27d61", hair: "#3d2430", scrubs: "#4a9fd0", pants: "#2f86bb", frame: "#c8283c" },
    hombre: { skin: "#f2b897", shade: "#dc9c7b", hair: "#b4501f", scrubs: "#1f9488", pants: "#187a70", frame: "#2b2f3a" }
  };

  // Ángulos en grados, positivo = el brazo se abre hacia afuera.
  // [hombro, codo, mano] de cada lado (izq/der según se ve en pantalla)
  const POSES = {
    reposo:  { l: [9, 4, "abierta"], r: [9, 4, "abierta"], cara: "sonrisa" },
    saludo:  { l: [10, 6, "abierta"], r: [105, 55, "abierta"], cara: "feliz", agita: 24 },
    explica: { l: [24, 58, "abierta"], r: [30, 66, "abierta"], cara: "sonrisa", mueve: 12 },
    senala:  { l: [42, -98, "puno"], r: [76, 18, "senala"], cara: "sonrisa", mueve: 4 },
    ficha:   { l: [20, -105, "puno", "ficha"], r: [34, 82, "senala"], cara: "atenta", mueve: 8 },
    corazon: { l: [20, -62, "abierta"], r: [48, 92, "abierta", "corazon"], cara: "feliz", mueve: 3 },
    cuidado: { l: [16, 10, "abierta"], r: [28, 125, "senala"], cara: "seria", mueve: 7 },
    pulgar:  { l: [42, -98, "puno"], r: [30, 112, "pulgar"], cara: "guino", mueve: 3 },
    preocupado: { l: [14, -62, "puno"], r: [14, -62, "puno"], cara: "preocupada", mueve: 3, fija: true },
    celebra: { l: [128, 34, "abierta"], r: [128, 34, "abierta"], cara: "feliz", agita: 12, salta: true }
  };

  const FACES = {
    sonrisa: { ojos: "abiertos", cejaY: 0, cejaGiro: 0, boca: "M137 115 Q150 127 163 115" },
    feliz:   { ojos: "felices", cejaY: -3, cejaGiro: 0, boca: "M135 113 Q150 138 165 113 Z" },
    atenta:  { ojos: "abiertos", cejaY: -5, cejaGiro: 0, boca: "M139 117 Q150 124 161 117" },
    seria:   { ojos: "abiertos", cejaY: 1, cejaGiro: 9, boca: "M140 119 Q150 117 160 119" },
    preocupada: { ojos: "abiertos", cejaY: -4, cejaGiro: -17, boca: "M139 124 Q150 111 161 124", sudor: true },
    guino:   { ojos: "guino", cejaY: -2, cejaGiro: 0, boca: "M135 114 Q150 134 165 114 Z" }
  };

  const hand = (k, c) => {
    const palm = `<ellipse cx="0" cy="10" rx="10" ry="12" fill="${c.skin}"/>`;
    const finger = (x1, y1, x2, y2, w = 5) =>
      `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c.skin}" stroke-width="${w}" stroke-linecap="round"/>`;
    return {
      abierta: palm + finger(-6, 17, -8, 28) + finger(-2, 19, -2, 32) + finger(3, 19, 4, 31) + finger(7, 16, 10, 25) + finger(-8, 6, -15, 15, 6),
      senala: palm + finger(-3, 18, -3, 36, 6) + finger(-8, 6, -12, 14, 6),
      pulgar: `<circle cx="0" cy="11" r="13" fill="${c.skin}"/>` + finger(4, 15, 14, 31, 9) +
        `<path d="M-10 6Q-3 9 -10 12M-9 14Q-2 16 -7 20" fill="none" stroke="${c.shade}" stroke-width="2" stroke-linecap="round"/>`,
      puno: palm + finger(-7, 8, -11, 15, 6)
    }[k];
  };

  const ITEMS = {
    ficha: `<g transform="translate(14 -4)"><rect x="-24" y="-30" width="46" height="60" rx="4" fill="#8a5a3b"/>
      <rect x="-20" y="-24" width="38" height="50" fill="#fff"/><rect x="-10" y="-34" width="18" height="9" rx="2" fill="#9aa3b2"/>
      <path d="M-14 -12H12M-14 -3H12M-14 6H12M-14 15H2" stroke="#6b7690" stroke-width="2.5"/></g>`,
    corazon: `<g class="latido"><path d="M0 -8C-8 -34 -40 -22 -30 -2C-24 10 -8 16 0 24C8 16 24 10 30 -2C40 -22 8 -34 0 -8Z"
      fill="#e63950" transform="translate(0 -26)"/></g>`
  };

  function arm(side, x, c) {
    const hands = ["abierta", "senala", "pulgar", "puno"]
      .map(k => `<g data-hand="${k}">${hand(k, c)}</g>`).join("");
    return `<g data-p="${side}Hombro">
      <path d="M${x} 166V232" stroke="#d5dbe8" stroke-width="27" stroke-linecap="round"/>
      <path d="M${x} 166V232" stroke="#f7f8fc" stroke-width="23" stroke-linecap="round"/>
      <g data-p="${side}Codo">
        <path d="M${x} 232V286" stroke="#d5dbe8" stroke-width="23" stroke-linecap="round"/>
        <path d="M${x} 232V286" stroke="#f7f8fc" stroke-width="19" stroke-linecap="round"/>
        <g transform="translate(${x} 292)">${hands}<g data-item="${side}"></g></g>
      </g></g>`;
  }

  function leg(side, x, c) {
    return `<g data-p="${side}Cadera">
      <path d="M${x} 330V408" stroke="${c.pants}" stroke-width="25" stroke-linecap="round"/>
      <g data-p="${side}Rodilla">
        <path d="M${x} 408V482" stroke="${c.pants}" stroke-width="21" stroke-linecap="round"/>
        <path d="M${x - 14} 494Q${x - 14} 478 ${x} 478Q${x + 15} 478 ${x + 15} 494Z" fill="#eef0f6" stroke="#9aa3b2" stroke-width="2"/>
      </g></g>`;
  }

  function draw(type) {
    const c = LOOKS[type], woman = type === "mujer";
    const hairBack = woman
      ? `<circle cx="183" cy="58" r="21" fill="${c.hair}"/><ellipse cx="150" cy="86" rx="43" ry="45" fill="${c.hair}"/>`
      : "";
    const hairFront = woman
      ? `<path d="M110 94C104 48 140 40 160 46C184 50 196 68 190 98C184 80 180 72 172 66C160 80 132 84 117 80C113 84 111 88 110 94Z" fill="${c.hair}"/>
         <circle cx="112" cy="107" r="3" fill="#ffd54a"/><circle cx="188" cy="107" r="3" fill="#ffd54a"/>`
      : `<path d="M113 86C102 54 124 40 144 44C154 28 186 34 186 52C196 58 192 74 187 86C183 68 176 64 168 62C150 70 128 64 120 70Z" fill="${c.hair}"/>`;
    const beard = woman ? "" :
      `<path d="M115 96C116 150 136 148 150 148C164 148 184 150 185 96C178 112 170 106 150 106C130 106 122 112 115 96Z" fill="${c.hair}"/>
       <ellipse cx="150" cy="118" rx="18" ry="10" fill="${c.skin}"/>
       <path d="M133 111Q150 101 167 111Q150 109 133 111Z" fill="${c.hair}" stroke="${c.hair}" stroke-width="3" stroke-linejoin="round"/>`;
    const glasses = `<g fill="none" stroke="${c.frame}" stroke-width="3">
      <rect x="122" y="83" width="24" height="19" rx="${woman ? 9 : 4}"/><rect x="154" y="83" width="24" height="19" rx="${woman ? 9 : 4}"/>
      <path d="M146 89Q150 86 154 89M122 89L114 87M178 89L186 87"/></g>`;
    const eye = (x, side) => `
      <g data-eye="${side}"><g data-open><ellipse cx="${x}" cy="93" rx="3.6" ry="4.6" fill="#2a1c22"/><circle cx="${x + 1.2}" cy="91" r="1.2" fill="#fff"/></g>
      <path data-closed d="M${x - 6} 95Q${x} 87 ${x + 6} 95" fill="none" stroke="#2a1c22" stroke-width="2.8" stroke-linecap="round"/></g>`;

    return `<svg viewBox="-45 0 390 505" role="img" aria-label="${woman ? "Doctora presentadora" : "Doctor presentador"}">
      <ellipse cx="150" cy="496" rx="75" ry="8" fill="#0006"/>
      <g data-p="todo">
        ${leg("l", 134, c)}${leg("r", 166, c)}
        <g data-p="torso">
          <path d="M116 148Q150 138 184 148L196 250L204 368Q150 382 96 368L104 250Z" fill="#f7f8fc" stroke="#d5dbe8" stroke-width="2"/>
          <path d="M132 146L150 262L168 146Z" fill="${c.scrubs}"/>
          <path d="M132 146L150 262L140 266L118 162ZM168 146L150 262L160 266L182 162Z" fill="#e9ecf5"/>
          <path d="M150 262V374" stroke="#d5dbe8" stroke-width="2"/>
          <path d="M110 300H134V322H110ZM166 300H190V322H166Z" fill="none" stroke="#c8cfde" stroke-width="2"/>
          <rect x="165" y="200" width="22" height="15" rx="2" fill="#fff" stroke="#4a5a85"/><path d="M169 206H183M169 210H179" stroke="#4a5a85" stroke-width="1.5"/>
          <path d="M134 146C120 190 122 220 135 232M166 146C182 190 178 214 176 238" fill="none" stroke="#3c4356" stroke-width="4" stroke-linecap="round"/>
          <circle cx="176" cy="244" r="8" fill="#c9d0de" stroke="#3c4356" stroke-width="3"/><circle cx="135" cy="234" r="4" fill="#3c4356"/>
          <g data-p="cabeza">
            ${hairBack}
            <rect x="140" y="120" width="20" height="30" rx="8" fill="${c.shade}"/>
            <ellipse cx="113" cy="97" rx="7" ry="10" fill="${c.shade}"/><ellipse cx="187" cy="97" rx="7" ry="10" fill="${c.shade}"/>
            <ellipse cx="150" cy="93" rx="37" ry="43" fill="${c.skin}"/>
            ${beard}
            <circle cx="126" cy="108" r="6" fill="#e8607055"/><circle cx="174" cy="108" r="6" fill="#e8607055"/>
            ${eye(134, "l")}${eye(166, "r")}
            <path data-p="lCeja" d="M125 78Q134 73 143 78" fill="none" stroke="${c.hair}" stroke-width="3.5" stroke-linecap="round"/>
            <path data-p="rCeja" d="M157 78Q166 73 175 78" fill="none" stroke="${c.hair}" stroke-width="3.5" stroke-linecap="round"/>
            <path d="M150 96Q146 107 152 107" fill="none" stroke="${c.shade}" stroke-width="2.5" stroke-linecap="round"/>
            <path data-p="boca" fill="#fff" stroke="#8c2f3c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
            <ellipse data-p="habla" cx="150" cy="119" rx="9" ry="5" fill="#6d1f2c"/>
            ${hairFront}${glasses}
            <path data-p="sudor" style="display:none" d="M194 62Q204 78 198 83Q190 88 188 79Q188 73 194 62Z" fill="#8fd8ff" stroke="#3f9fd6" stroke-width="1.5"/>
          </g>
        </g>
        ${arm("l", 112, c)}${arm("r", 188, c)}
      </g></svg>`;
  }

  const live = new Set();

  function crear(container, type) {
    container.innerHTML = `<div class="globo" aria-live="polite" style="display:none;background:#fff;color:#0d1b5c;border-radius:16px;padding:10px 14px;margin-bottom:8px;font-weight:600;line-height:1.35"></div>` + draw(type);
    const bubble = container.querySelector(".globo");
    const part = {};
    container.querySelectorAll("[data-p]").forEach(e => part[e.dataset.p] = e);
    const now = { l: [9, 4], r: [9, 4] };
    let poses = ["reposo"], start = performance.now(), talkUntil = 0, handsKey = "";
    const seed = Math.random() * 10;

    const set = (name, value) => part[name].setAttribute("transform", value);
    const display = (e, visible) => e.style.display = visible ? "" : "none";

    function frame(t) {
      const s = t / 1000 + seed;
      const talking = t < talkUntil;
      // Mientras habla cambia de gesto cada 3 segundos; al terminar descansa
      const index = Math.floor((t - start) / 3000);
      const name = talking ? poses[index % poses.length] : (POSES[poses[0]].fija || t - start < 3000 ? poses[0] : "reposo");
      const pose = POSES[name], face = FACES[pose.cara];

      for (const side of ["l", "r"]) {
        const [shoulder, elbow] = pose[side];
        const a = now[side];
        a[0] += (shoulder - a[0]) * 0.09;
        a[1] += (elbow - a[1]) * 0.09;
        let extra = Math.sin(s * 1.7 + (side === "l" ? 0 : 2)) * 1.5;
        if (pose.mueve) extra += Math.sin(s * 3.1 + (side === "l" ? 0 : 1.6)) * pose.mueve;
        if (pose.agita && shoulder > 90) extra += Math.sin(s * 9) * pose.agita;
        const sign = side === "l" ? 1 : -1;
        const x = side === "l" ? 112 : 188;
        const sh = sign * a[0], el = sign * (a[1] + extra);
        set(side + "Hombro", `rotate(${sh} ${x} 166)`);
        set(side + "Codo", `rotate(${el} ${x} 232)`);
        // El objeto de la mano se mantiene derecho
        const holder = container.querySelector(`[data-item="${side}"]`);
        holder.setAttribute("transform", `translate(0 14) rotate(${-(sh + el)})`);
      }

      if (name !== handsKey) {
        handsKey = name;
        for (const side of ["l", "r"]) {
          const [, , handName, item] = pose[side];
          const group = part[side + "Codo"];
          group.querySelectorAll("[data-hand]").forEach(h => display(h, h.dataset.hand === handName));
          group.querySelector("[data-item]").innerHTML = item ? ITEMS[item] : "";
        }
      }

      // Cuerpo: respiración, balanceo y salto
      const jump = pose.salta ? Math.abs(Math.sin(s * 5)) : 0;
      const sway = Math.sin(s * 0.9) * 3;
      set("todo", `translate(0 ${-jump * 18})`);
      set("torso", `translate(${sway} ${Math.sin(s * 2.1) * 1.4})`);
      part.lHombro.setAttribute("transform", `translate(${sway} 0) ` + part.lHombro.getAttribute("transform"));
      part.rHombro.setAttribute("transform", `translate(${sway} 0) ` + part.rHombro.getAttribute("transform"));
      const bend = pose.salta ? (1 - jump) * 14 : 0;
      const step = !pose.salta && Math.sin(s * 0.45) > 0.8 ? (Math.sin(s * 0.45) - 0.8) * 40 : 0;
      set("lCadera", `rotate(${3 + bend} 134 330)`);
      set("lRodilla", `rotate(${-bend * 1.6} 134 408)`);
      set("rCadera", `rotate(${-3 - bend - step} 166 330)`);
      set("rRodilla", `rotate(${bend * 1.6 + step * 1.7} 166 408)`);

      // Cabeza: pequeñas inclinaciones y asentimientos al hablar
      const tilt = Math.sin(s * 1.3) * (talking ? 4 : 2);
      const nod = talking ? Math.sin(s * 4.2) * 1.6 : 0;
      set("cabeza", `translate(0 ${nod}) rotate(${tilt} 150 135)`);

      // Cara: parpadeo, cejas y boca
      const blink = s % 3.7 < 0.14;
      for (const side of ["l", "r"]) {
        const eye = container.querySelector(`[data-eye="${side}"]`);
        const closed = blink || face.ojos === "felices" || (face.ojos === "guino" && side === "r");
        display(eye.querySelector("[data-open]"), !closed);
        display(eye.querySelector("[data-closed]"), closed);
      }
      display(part.sudor, !!face.sudor);
      set("lCeja", `translate(0 ${face.cejaY}) rotate(${face.cejaGiro} 134 76)`);
      set("rCeja", `translate(0 ${face.cejaY}) rotate(${-face.cejaGiro} 166 76)`);
      part.boca.setAttribute("d", face.boca);
      part.boca.style.fill = face.boca.endsWith("Z") ? "#fff" : "none";
      display(part.boca, !talking);
      display(part.habla, talking);
      if (talking) {
        const open = Math.abs(Math.sin(s * 11) * Math.sin(s * 3.3));
        part.habla.setAttribute("ry", 2 + open * 7);
        part.habla.setAttribute("rx", 10 - open * 3);
      }
    }

    const api = {
      container, frame,
      actuar(list, talkMs = 0) {
        poses = list; start = performance.now(); talkUntil = start + talkMs; handsKey = "";
      },
      // El texto se inserta como texto plano (el nombre lo escribe el jugador)
      decir(text) {
        bubble.textContent = text;
        bubble.style.display = "";
        // La boca se mueve y suena la voz mientras dura la frase
        const now = performance.now();
        talkUntil = Math.max(talkUntil, now + Math.min(5000, Math.max(1500, text.length * 60)));
        if (typeof Sonidos !== "undefined") Sonidos.voz(type, talkUntil - now);
      },
      acertar(quien) {
        api.actuar(["celebra", "pulgar"], 3500);
        api.decir(`¡Excelente, ${quien}! Respuesta correcta.`);
      },
      equivocarse(quien) {
        api.actuar(["preocupado"]);
        api.decir(`Ay, ${quien}… esa no era. ¡Me preocupa el paciente!`);
      },
      quitar() {
        if (typeof Sonidos !== "undefined") Sonidos.callar(); live.delete(api); container.replaceChildren(); }
    };
    live.add(api);
    frame(performance.now());
    return api;
  }

  (function loop(t) {
    if (t) live.forEach(p => { if (p.container.offsetParent) p.frame(t); });
    requestAnimationFrame(loop);
  })();

  return { crear };
})();
