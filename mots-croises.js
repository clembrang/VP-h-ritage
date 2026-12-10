/* ===== MOTS CROISÉS : La Provence ===== */
(function () {
  const zone = document.getElementById("mots-croises");
  if (!zone) return;

  // [numéro, "H" ou "V", colonne, ligne, réponse, définition]
  const mots = [
    [2, "H", 4, 2, "FICHU", "Petit foulard carré en tissu traditionnel que l’on porte sur les épaules"],
    [5, "H", 7, 4, "AIOLI", "La fameuse mayonnaise à l’ail qui accompagne parfaitement la morue et les légumes"],
    [7, "H", 2, 6, "PAPE", "Ils ont vécu dans le plus grand palais gothique du monde"],
    [9, "H", 7, 9, "CIGALE", "L’insecte star de l’été qui chante dans les pins"],
    [10, "H", 0, 11, "NAVETTE", "Biscuit sec parfumé à la fleur d’oranger en forme de barque"],
    [1, "V", 8, 0, "BOUTIS", "Matelassage provençal minutieux cousu en relief pour garder le chaud avec élégance"],
    [3, "V", 5, 2, "INDIENNE", "Tissu en coton aux motifs colorés imprimés, emblématique de la mode provençale"],
    [4, "V", 11, 3, "MISTRAL", "Le vent mythique qui balaie la vallée du Rhône et décoiffe Avignon"],
    [6, "V", 3, 5, "LAVANDE", "Fleur violette au parfum d’été qui colore les plateaux de la région"],
    [8, "V", 0, 7, "PETANQUE", "« Tu tires ou tu pointes »"]
  ];

  const style = document.createElement("style");
  style.textContent = `
    .mc-plateau{display:grid;grid-template-columns:minmax(220px,1fr) minmax(0,520px);gap:2rem;align-items:start;margin-top:1rem}
    .mc-grille{width:100%;display:grid;grid-template-columns:repeat(13,1fr);gap:2px}
    .mc-case{position:relative;grid-column:var(--x);grid-row:var(--y);aspect-ratio:1}
    .mc-case input{width:100%;height:100%;min-width:0;padding:0;border:1px solid var(--olive-d);border-radius:0;background:#fff;color:var(--ink);text-align:center;text-transform:uppercase;font:500 clamp(.8rem,2.8vw,1.2rem) Jost,sans-serif}
    .mc-case input:focus{outline:2px solid var(--lavd);background:#EEEAF6}
    .mc-case span{position:absolute;top:1px;left:2px;font:500 .6rem/1 Jost,sans-serif;pointer-events:none}
    .mc-defs{font-size:.95rem}
    .mc-defs h4{margin:0 0 .4rem}
    .mc-defs ul+h4,.mc-defs div+div{margin-top:1.2rem}
    @media(max-width:760px){.mc-plateau{grid-template-columns:1fr}.mc-grille{order:-1}}
    .mc-defs ul{list-style:none;padding:0;margin:0}
    .mc-resultat{margin-top:1.2rem;padding:1.2rem;text-align:center;border:2px solid;font:italic 500 1.8rem "Cormorant Garamond",serif}
    .mc-resultat:empty{display:none}
    .mc-gagne{border-color:#4F7A3A;color:#35592A;background:#EDF4E6}
    .mc-perdu{border-color:#A8432F;color:#8A3322;background:#F8EAE6}
  `;
  document.head.appendChild(style);

  zone.innerHTML = '<div class="mc-plateau"><div class="mc-defs"></div><div class="mc-grille"></div></div>' +
    '<p><button type="button" class="btn">Valider</button></p>' +
    '<div class="mc-resultat" aria-live="polite"></div>';
  const grille = zone.querySelector(".mc-grille");
  const resultat = zone.querySelector(".mc-resultat");
  const cases = {};       // "colonne,ligne" -> { champ, lettre }
  let sens = "H";

  // Création des cases
  mots.forEach(([num, dir, x, y, mot]) => {
    [...mot].forEach((lettre, i) => {
      const cx = dir === "H" ? x + i : x;
      const cy = dir === "V" ? y + i : y;
      const cle = cx + "," + cy;
      if (!cases[cle]) {
        const div = document.createElement("div");
        div.className = "mc-case";
        div.style.setProperty("--x", cx + 1);
        div.style.setProperty("--y", cy + 1);
        const champ = document.createElement("input");
        champ.maxLength = 1;
        champ.autocomplete = "off";
        champ.setAttribute("aria-label", "Colonne " + (cx + 1) + ", ligne " + (cy + 1));
        div.appendChild(champ);
        grille.appendChild(div);
        cases[cle] = { champ, lettre, x: cx, y: cy, div, dirs: [] };
      }
      cases[cle].dirs.push(dir);
      if (i === 0) cases[cle].div.insertAdjacentHTML("beforeend", "<span>" + num + "</span>");
    });
  });

  // Passage automatique d'une case à l'autre
  const voisine = (c, pas) => cases[(c.x + (sens === "H" ? pas : 0)) + "," + (c.y + (sens === "V" ? pas : 0))];
  Object.values(cases).forEach(c => {
    c.champ.addEventListener("focus", () => {
      if (!c.dirs.includes(sens)) sens = c.dirs[0];
      c.champ.select();
    });
    c.champ.addEventListener("input", () => {
      resultat.textContent = "";
      resultat.className = "mc-resultat";
      const suivante = c.champ.value && voisine(c, 1);
      if (suivante) suivante.champ.focus();
    });
    c.champ.addEventListener("keydown", e => {
      const avant = voisine(c, -1);
      if (e.key === "Backspace" && !c.champ.value && avant) {
        e.preventDefault();
        avant.champ.value = "";
        avant.champ.focus();
      }
    });
  });

  // Définitions
  [["H", "Horizontal"], ["V", "Vertical"]].forEach(([dir, titre]) => {
    const liste = mots.filter(m => m[1] === dir)
      .map(m => "<li><b>" + m[0] + ".</b> " + m[5] + "</li>").join("");
    zone.querySelector(".mc-defs").insertAdjacentHTML("beforeend",
      "<div><h4>" + titre + "</h4><ul>" + liste + "</ul></div>");
  });

  // Validation (les accents sont acceptés)
  const nettoyer = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
  zone.querySelector("button").addEventListener("click", () => {
    const juste = Object.values(cases).every(c => nettoyer(c.champ.value) === c.lettre);
    resultat.textContent = juste ? "Bien joué !" : "Perdu !";
    resultat.className = "mc-resultat " + (juste ? "mc-gagne" : "mc-perdu");
  });
})();
