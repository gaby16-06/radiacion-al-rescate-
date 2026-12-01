// Los cinco pacientes (personajes ficticios). Puedes cambiar nombre, edad o ubicación del tumor.
const SICK_PEOPLE = [
  { nombre: "Don Carlos", edad: 58, zona: "de los pulmones", piel: "#e8ab85", pelo: "#8b8f99", bata: "#7fb8d8", estilo: "calvo", bigote: true },
  { nombre: "Sofía", edad: 10, zona: "del cerebro", piel: "#f6c9a8", pelo: "#6b3f22", bata: "#f4a9c4", estilo: "coletas" },
  { nombre: "Doña Rosa", edad: 72, zona: "del corazón", piel: "#c98d68", pelo: "#d9dce3", bata: "#b9a3e3", estilo: "mono", gafas: true },
  { nombre: "Andrés", edad: 35, zona: "del cerebro", piel: "#8d5a3c", pelo: "#1f1714", bata: "#8fd0a6", estilo: "corto", barba: true },
  { nombre: "Camila", edad: 27, zona: "de los pulmones", piel: "#efbd96", pelo: "#a8431f", bata: "#ffd27a", estilo: "largo" }
];

// Retrato del paciente. salud (0 a 100) cambia su expresión.
function drawPatient(i, salud) {
  const p = SICK_PEOPLE[i];
  const back = {
    largo: `<path d="M26 62C20 10 100 10 94 62L100 108H20Z" fill="${p.pelo}"/>`,
    coletas: `<circle cx="22" cy="66" r="14" fill="${p.pelo}"/><circle cx="98" cy="66" r="14" fill="${p.pelo}"/>`,
    mono: `<circle cx="60" cy="19" r="15" fill="${p.pelo}"/>`
  }[p.estilo] || "";
  const front = {
    calvo: `<path d="M28 58C24 40 34 32 38 34L34 56ZM92 58C96 40 86 32 82 34L86 56Z" fill="${p.pelo}"/>`,
    corto: `<path d="M29 52C24 14 96 14 91 52C84 34 70 32 60 32C46 32 34 36 29 52Z" fill="${p.pelo}"/>`
  }[p.estilo] || `<path d="M29 54C24 14 96 14 91 54C82 40 72 36 66 28C58 40 40 44 29 54Z" fill="${p.pelo}"/>`;

  const mal = salud < 40, bien = salud >= 100;
  const eyes = bien
    ? `<path d="M41 58Q47 50 53 58M67 58Q73 50 79 58" fill="none" stroke="#2a1c22" stroke-width="3" stroke-linecap="round"/>`
    : `<circle cx="47" cy="57" r="3.5" fill="#2a1c22"/><circle cx="73" cy="57" r="3.5" fill="#2a1c22"/>`;
  const brows = mal
    ? `<path d="M40 49L53 45M67 45L80 49" stroke="#4a3328" stroke-width="3" stroke-linecap="round"/>`
    : `<path d="M41 47H53M67 47H79" stroke="#4a3328" stroke-width="3" stroke-linecap="round"/>`;
  const mouth = bien ? `<path d="M46 74Q60 92 74 74Z" fill="#fff" stroke="#8c2f3c" stroke-width="3" stroke-linejoin="round"/>`
    : `<path d="${mal ? "M49 82Q60 72 71 82" : salud < 70 ? "M50 79H70" : "M48 76Q60 86 72 76"}" fill="none" stroke="#8c2f3c" stroke-width="3" stroke-linecap="round"/>`;

  return `<svg viewBox="0 0 120 130" role="img" aria-label="${p.nombre}">
    ${back}
    <path d="M14 130C16 96 40 92 60 92S104 96 106 130Z" fill="${p.bata}"/>
    <rect x="51" y="82" width="18" height="18" rx="6" fill="${p.piel}"/>
    <ellipse cx="60" cy="60" rx="31" ry="35" fill="${p.piel}"/>
    ${p.barba ? `<path d="M31 64C32 108 88 108 89 64C82 80 74 68 60 68S38 80 31 64Z" fill="${p.pelo}"/><ellipse cx="60" cy="79" rx="16" ry="9" fill="${p.piel}"/>` : ""}
    ${front}${brows}${eyes}${mouth}
    ${p.bigote ? `<path d="M46 72Q60 62 74 72Q60 70 46 72Z" fill="${p.pelo}" stroke="${p.pelo}" stroke-width="3" stroke-linejoin="round"/>` : ""}
    ${p.gafas ? `<g fill="none" stroke="#5b3f8c" stroke-width="2.5"><circle cx="47" cy="57" r="9"/><circle cx="73" cy="57" r="9"/><path d="M56 57H64"/></g>` : ""}
    ${mal ? `<path d="M93 36Q101 49 96 53Q89 57 88 50Q88 46 93 36Z" fill="#8fd8ff"/>` : ""}
    ${bien ? `<path d="M100 20C95 8 78 16 90 28L100 37L110 28C122 16 105 8 100 20Z" fill="#e63950"/>` : ""}
  </svg>`;
}
