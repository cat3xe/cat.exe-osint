const app = document.getElementById("app"), CLE = "crochet-v1", ESSAIS = 4;
const TOUTES = UNITES.flatMap(u => u.lecons);
let etat = { xp: 0, serie: 0, jour: "", faites: [] };
try { etat = { ...etat, ...JSON.parse(localStorage.getItem(CLE)) }; } catch {}
etat.faites = (Array.isArray(etat.faites) ? etat.faites : []).filter(id => TOUTES.some(l => l.id === id));
if (typeof etat.xp !== "number" || etat.xp < 0) etat.xp = 0;
const sauve = () => { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch {} };
const jour = (d = 0) => { const x = new Date(); x.setDate(x.getDate() + d); return x.toLocaleDateString("sv"); };
const texte = s => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");
const melange = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const cadenas = ouvert => `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M15 22v-7a9 9 0 0 1 18 0v${ouvert ? 1 : 7}" fill="none" stroke="var(--doux)" stroke-width="5" stroke-linecap="round"/><rect x="8" y="21" width="32" height="23" rx="8" fill="var(--laiton)"/><circle cx="18" cy="31" r="2.6" fill="#33240a"/><circle cx="30" cy="31" r="2.6" fill="#33240a"/><path d="M20 37q4 3 8 0" fill="none" stroke="#33240a" stroke-width="2.4" stroke-linecap="round"/></svg>`;

function accueil() {
  const suiv = TOUTES.find(l => !etat.faites.includes(l.id)), serie = etat.jour >= jour(-1) ? etat.serie : 0;
  app.innerHTML = `<header class="haut"><div class="logo">${cadenas(false)}Crochet</div><div class="stats"><span>Série <b>${serie} j</b></span><span>XP <b>${etat.xp}</b></span></div></header>
  <section class="intro"><h1>${!suiv ? "Toutes les serrures sont ouvertes" : etat.faites.length ? "On reprend ?" : "Apprends à penser comme un hacker"}</h1>
  <p>${suiv ? "Comprends une attaque, reproduis-la sur une cible simulée, puis apprends à la bloquer." : "Tu peux refaire n'importe quelle leçon pour réviser."}</p>
  ${suiv ? `<button class="btn" data-l="${suiv.id}">${etat.faites.length ? "Continuer" : "Commencer"} : ${esc(suiv.titre)}</button>` : ""}</section>
  ${UNITES.map(u => `<section class="unite"><h2>${esc(u.titre)}</h2><p>${esc(u.desc)}</p><div class="serrure">${u.lecons.map((l, i) => {
    const f = etat.faites.includes(l.id), o = f || l === suiv;
    return `<button class="gou ${f ? "faite" : o ? "ouverte" : ""}" data-l="${l.id}" ${o ? "" : "disabled"} aria-label="${esc(l.titre)}, ${f ? "terminée" : o ? "à faire" : "verrouillée"}"><span class="puits"><span class="ressort"></span><span class="corps">${i + 1}</span></span><span class="nom">${esc(l.titre)}</span></button>`;
  }).join("")}</div></section>`).join("")}
  <footer class="pied">Entraîne-toi ici, sur ton propre matériel ou sur des plateformes prévues pour ça. Attaquer un système sans autorisation est un délit.
  ${etat.faites.length ? `<br><button class="lien" id="raz">Effacer ma progression</button>` : ""}</footer>`;
  app.querySelectorAll("[data-l]").forEach(b => b.onclick = () => lecon(TOUTES.find(l => l.id === b.dataset.l)));
  const r = document.getElementById("raz"); if (r) r.onclick = () => { if (confirm("Effacer toute ta progression ?")) { etat = { xp: 0, serie: 0, jour: "", faites: [] }; sauve(); accueil(); } };
  scrollTo(0, 0);
}

function lecon(l) {
  const file = [...l.etapes], total = file.length; let essais = ESSAIS, reussies = 0;
  const suite = () => { if (!file.length) return fin(l, essais); affiche(file.shift()); };

  function affiche(e) {
    app.innerHTML = `<div class="barre"><button aria-label="Quitter la leçon">×</button><div class="jauge" role="progressbar" aria-label="Progression" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${reussies}"><i style="width:${reussies / total * 100}%"></i></div><span class="essais">Essais : ${essais}</span></div>
      <section class="etape"><h2 tabindex="-1">${texte(e.q || e.t)}</h2>${(e.p || []).map(p => `<p>${texte(p)}</p>`).join("")}${e.code ? `<pre class="bloc"><code>${esc(e.code)}</code></pre>` : ""}<div class="zone-ex"></div></section><div class="bas" role="status"></div>`;
    const z = app.querySelector(".zone-ex"), bas = app.querySelector(".bas");
    app.querySelector(".barre button").onclick = accueil;
    app.querySelector("h2").focus({ preventScroll: true }); app.querySelector("h2").style.outline = "none"; scrollTo(0, 0);
    const bouton = (t, fn, off) => { const b = document.createElement("button"); b.className = "btn"; b.textContent = t; b.disabled = !!off; b.onclick = fn; bas.append(b); return b; };
    let clos = false;
    const juge = (ok, sol) => {
      if (clos) return; clos = true;
      if (ok) reussies++; else { essais--; file.push(e); }
      app.querySelector(".jauge i").style.width = reussies / total * 100 + "%"; app.querySelector(".essais").textContent = "Essais : " + essais;
      z.querySelectorAll(".choix button,.mots button,.mail button,.mail+button").forEach(b => b.disabled = true);
      bas.className = "bas " + (ok ? "bien" : "mal");
      bas.innerHTML = `<h3>${ok ? "Bien joué" : "Pas tout à fait"}</h3><p>${!ok && sol ? `Réponse : ${texte(sol)}. ` : ""}${texte(e.x || "")}</p>`;
      const b = essais ? bouton("Continuer", suite) : bouton("Recommencer la leçon", () => lecon(l));
      b.focus({ preventScroll: true }); bas.scrollIntoView({ block: "nearest" });
    };

    if (e.sim) {
      SIMS[e.sim](z, e, () => juge(true), () => juge(false, e.sol));
      if (e.aide) { const a = document.createElement("div"); a.className = "indice"; a.innerHTML = `<button class="lien">Voir un indice</button>`; a.firstChild.onclick = () => a.innerHTML = `<p>${texte(e.aide)}</p>`; z.append(a); }
    } else if (e.r) {
      z.innerHTML = `<div class="choix">${melange(e.r).map(r => `<button aria-pressed="false">${texte(r)}</button>`).join("")}</div>`;
      const bs = [...z.querySelectorAll("button")], bon = texte(e.r[0]); let c;
      const v = bouton("Vérifier", () => { const ok = c === bonB; bonB.classList.add("bon"); if (!ok) c.classList.add("faux"); juge(ok); }, true);
      const ref = document.createElement("div"); ref.innerHTML = bon;
      const bonB = bs.find(b => b.innerHTML === ref.innerHTML);
      bs.forEach(b => b.onclick = () => { c = b; bs.forEach(x => x.setAttribute("aria-pressed", x === b)); v.disabled = false; });
    } else if (e.ordre) {
      z.innerHTML = `<div class="mots rep" aria-label="Ta réponse"></div><div class="mots"></div>`;
      const [rep, src] = z.children;
      const v = bouton("Vérifier", () => juge([...rep.children].every((b, i) => b.textContent === e.ordre[i]), e.ordre.join(" → ")), true);
      let m; do m = melange(e.ordre); while (m.join() === e.ordre.join());
      m.forEach(t => { const b = document.createElement("button"); b.textContent = t; b.onclick = () => { (b.parentNode === src ? rep : src).append(b); v.disabled = src.children.length > 0; }; src.append(b); });
    } else if (e.saisie) {
      z.innerHTML = `<form><input class="champ mono" aria-label="Ta réponse" autocomplete="off" autocapitalize="off" spellcheck="false"></form>`;
      const i = z.querySelector("input"), v = bouton("Vérifier", () => juge(e.saisie.includes(i.value.trim().toLowerCase()), "`" + e.saisie[0] + "`"), true);
      i.oninput = () => v.disabled = !i.value.trim(); z.firstChild.onsubmit = ev => { ev.preventDefault(); if (!v.disabled && !clos) v.click(); };
    } else bouton("Continuer", () => { reussies++; suite(); });
  }
  suite();
}

function fin(l, essais) {
  const neuve = !etat.faites.includes(l.id), gain = (neuve ? 10 : 3) + (essais === ESSAIS ? 5 : 0);
  etat.xp += gain; if (neuve) etat.faites.push(l.id);
  if (etat.jour !== jour()) { etat.serie = etat.jour === jour(-1) ? etat.serie + 1 : 1; etat.jour = jour(); }
  sauve();
  app.innerHTML = `<section class="fin">${cadenas(true)}<h1>Goupille en place</h1><p>« ${esc(l.titre)} » terminée : +${gain} XP${essais === ESSAIS ? ", dont 5 pour un sans-faute" : ""}. Série : ${etat.serie} jour${etat.serie > 1 ? "s" : ""}.</p><button class="btn">Retour au parcours</button></section>`;
  const b = app.querySelector("button"); b.onclick = accueil; b.focus(); scrollTo(0, 0);
}
accueil();
