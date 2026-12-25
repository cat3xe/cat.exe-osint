/* Simulateurs : tout se passe dans la page, aucune requête réseau, aucun code saisi n'est exécuté. */
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/* Mini moteur SQL : évalue vraiment la clause WHERE, donc toute injection valide marche. */
const COMPTES = [{ user: "admin", pass: "Tr0p-L0ng-2026" }, { user: "lea", pass: "soleil" }];
const PRODUITS = [{ nom: "Café moulu", secret: 0 }, { nom: "Thé vert", secret: 0 }, { nom: "Mug Moka", secret: 0 }, { nom: "Accès admin — CODE{injection_lue}", secret: 1 }];
function tokeniseSQL(s) {
  const t = [];
  for (let i = 0; i < s.length;) {
    if (/\s/.test(s[i])) { i++; continue; }
    if (s.startsWith("--", i) || s[i] === "#") break;
    if (s[i] === "'") {
      let v = "", ferme = false; i++;
      while (i < s.length) { if (s[i] === "'") { if (s[i + 1] === "'") { v += "'"; i += 2; continue; } ferme = true; i++; break; } v += s[i++]; }
      if (!ferme) return { erreur: "apostrophe non fermée" };
      t.push({ k: "val", v }); continue;
    }
    const m = /^(\d+|[a-z_]\w*|<>|!=|[=();%])/i.exec(s.slice(i));
    if (!m) return { erreur: `caractère inattendu ${s[i]}` };
    i += m[0].length;
    if (m[0] === ";") break;
    t.push(/^\d/.test(m[0]) ? { k: "val", v: +m[0] } : /^(or|and|not|like|true|false)$/i.test(m[0]) ? { k: m[0].toLowerCase() } : /^\w/.test(m[0]) ? { k: "col", v: m[0].toLowerCase() } : { k: m[0] });
  }
  return { t };
}
const commeLIKE = (txt, motif) => new RegExp("^" + String(motif).replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*").replace(/_/g, ".") + "$", "is").test(txt);
function filtreSQL(rows, whereStr) {
  const tk = tokeniseSQL(whereStr); if (tk.erreur) return { erreur: tk.erreur };
  const evalue = l => {
    const t = tk.t; let i = 0;
    const est = k => t[i] && t[i].k === k && ++i;
    const atome = () => {
      if (est("(")) { const v = ou(); if (!est(")")) throw "parenthèse non fermée"; return v; }
      if (est("true")) return true; if (est("false")) return false;
      const x = t[i++]; if (!x) throw "requête incomplète";
      if (x.k === "val") return x.v;
      if (x.k === "col") { if (!(x.v in l)) throw `colonne inconnue ${x.v}`; return l[x.v]; }
      throw `erreur près de ${x.k}`;
    };
    const comp = () => { const a = atome(); if (est("like")) return commeLIKE(a, atome()); if (est("=")) return a == atome(); if (est("!=") || est("<>")) return a != atome(); return typeof a === "string" ? parseInt(a) > 0 : !!a; };
    const non = () => est("not") ? !non() : comp();
    const et = () => { let v = non(); while (est("and")) { const b = non(); v = v && b; } return v; };
    const ou = () => { let v = et(); while (est("or")) { const b = et(); v = v || b; } return v; };
    const v = ou(); if (i < t.length) throw "syntaxe incorrecte"; return v;
  };
  try { return { lignes: rows.filter(evalue) }; } catch (e) { return { erreur: String(e) }; }
}
function sqlConnexion(u, p) { const r = filtreSQL(COMPTES, `user='${u}' AND pass='${p}'`); return r.erreur ? { erreur: r.erreur } : { compte: r.lignes[0] }; }
function sqlRecherche(s) { const r = filtreSQL(PRODUITS, `nom LIKE '%${s}%' AND secret=0`); return r.erreur ? r : { lignes: r.lignes }; }

/* Analyse le HTML dans un document inerte : rien n'est exécuté ni chargé. */
function xssDetecte(html) {
  const d = new DOMParser().parseFromString(html, "text/html"), appel = /(alert|prompt|confirm|print)\s*[(`]/;
  return [...d.querySelectorAll("*")].some(e => (e.localName === "script" && appel.test(e.textContent)) ||
    [...e.attributes].some(a => (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value)) && appel.test(a.value)));
}

function forceMotDePasse(m) {
  if (!m) return { ans: 0, avis: "" };
  const base = m.toLowerCase().replace(/@/g, "a").replace(/0/g, "o").replace(/\$/g, "s").replace(/1/g, "i").replace(/3/g, "e").replace(/[^a-z]/g, "");
  const connu = ["password", "motdepasse", "azerty", "qwerty", "soleil", "doudou", "marseille", "bonjour", "admin", "iloveyou"].some(x => base.includes(x) && base.length < x.length + 5);
  if (connu || /^\d+$/.test(m) && m.length < 13 || /^(.)\1+$/.test(m)) return { ans: 0, avis: "Trouvé presque tout de suite : il est prévisible." };
  const jeu = (/[a-z]/.test(m) && 26) + (/[A-Z]/.test(m) && 26) + (/\d/.test(m) && 10) + (/[^a-zA-Z0-9]/.test(m) && 33);
  const mots = m.split(/[\s\-_.]+/).filter(x => /^[a-zà-ÿ]{3,}$/i.test(x));
  const log = mots.length >= 3 ? Math.log10(20000) * new Set(mots.map(x => x.toLowerCase())).size : new Set(m).size < 5 ? 5 : m.length * Math.log10(jeu);
  const ans = 10 ** (log - 10) / 31557600;
  return { ans, avis: ans > 1e6 ? "Plus d'un million d'années." : ans >= 1 ? `Environ ${Math.round(ans).toLocaleString("fr")} an(s).` : ans * 365 >= 1 ? `Environ ${Math.round(ans * 365)} jour(s).` : "Moins d'une journée." };
}

/* Mini terminal. fs : { "/chemin/fichier": "contenu" } */
function creerShell(fs, cmds = {}) {
  let cwd = "/home/toi";
  const abs = p => { const r = []; (p[0] === "/" ? p : p[0] === "~" ? "/home/toi" + p.slice(1) : cwd + "/" + p).split("/").forEach(x => x === ".." ? r.pop() : x && x !== "." && r.push(x)); return "/" + r.join("/"); };
  const dossier = d => d === "/" || d === "/home/toi" || Object.keys(fs).some(f => f.startsWith(d + "/"));
  return {
    invite: () => cwd.replace("/home/toi", "~") + " $",
    exec(ligne) {
      const l = ligne.trim().replace(/\s+/g, " "), [c, ...a] = l.split(" "), arg = a.filter(x => x[0] !== "-"), opt = a.filter(x => x[0] === "-").join("");
      for (const k in cmds) if (new RegExp(k, "i").test(l)) return cmds[k];
      if (!c) return "";
      if (c === "help") return "Commandes : ls, ls -a, cd, cat, pwd, grep, whoami" + (Object.keys(cmds).length ? ", et les outils de la leçon" : "");
      if (c === "whoami") return "toi";
      if (c === "pwd") return cwd;
      if (c === "cd") { const d = abs(arg[0] || "~"); if (!dossier(d)) return `cd: ${arg[0]} : dossier introuvable`; cwd = d; return ""; }
      if (c === "ls") {
        const d = abs(arg[0] || "."); if (!dossier(d)) return `ls: ${arg[0]} : introuvable`;
        const p = d === "/" ? "/" : d + "/";
        return [...new Set(Object.keys(fs).filter(f => f.startsWith(p)).map(f => { const r = f.slice(p.length).split("/"); return r[0] + (r[1] ? "/" : ""); }))].filter(x => opt.includes("a") || x[0] !== ".").join("  ");
      }
      if (c === "cat") return arg.length ? arg.map(f => fs[abs(f)] ?? `cat: ${f} : ${dossier(abs(f)) ? "est un dossier" : "fichier introuvable"}`).join("\n") : "cat: indique un fichier";
      if (c === "grep") {
        const m = /^grep (?:-i )?(?:"([^"]+)"|'([^']+)'|(\S+)) (\S+)$/.exec(l); if (!m) return "Usage : grep mot fichier";
        const f = fs[abs(m[4])], mot = (m[1] || m[2] || m[3]); if (f == null) return `grep: ${m[4]} : fichier introuvable`;
        return f.split("\n").filter(x => opt.includes("i") ? x.toLowerCase().includes(mot.toLowerCase()) : x.includes(mot)).join("\n");
      }
      return `${c} : commande inconnue. Tape help pour la liste.`;
    }
  };
}

/* Chaque simulateur affiche son interface dans el et appelle gagne() quand l'objectif est atteint. */
const SIMS = {
  sql(el, e, gagne) {
    el.innerHTML = `<form class="sim"><label>Identifiant<input class="champ mono" name="u" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
      <label>Mot de passe<input class="champ mono" name="p" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
      <div>Requête envoyée à la base :</div><div class="requete mono"></div><button class="btn">Se connecter</button><p class="msg" role="status"></p></form>`;
    const f = el.firstChild, r = el.querySelector(".requete"), m = el.querySelector(".msg");
    const maj = () => r.innerHTML = `SELECT * FROM users WHERE user='<mark>${esc(f.u.value)}</mark>' AND pass='<mark>${esc(f.p.value)}</mark>'`;
    f.oninput = maj; maj();
    f.onsubmit = ev => {
      ev.preventDefault(); const x = sqlConnexion(f.u.value, f.p.value);
      m.textContent = x.erreur ? `Erreur SQL : ${x.erreur}. Le site laisse donc passer ta saisie dans la requête.` : x.compte ? `Connecté en tant que ${x.compte.user}.` : "Identifiants refusés.";
      if (x.compte?.user === "admin") gagne();
    };
  },
  sqlr(el, e, gagne) {
    el.innerHTML = `<form class="sim"><p><b>Boutique Moka</b> — recherche d'un produit</p>
      <label>Rechercher<input class="champ mono" name="q" value="café" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
      <div>Requête envoyée à la base :</div><div class="requete mono"></div><button class="btn">Chercher</button><div class="zone"></div></form>`;
    const f = el.firstChild, r = el.querySelector(".requete"), z = el.querySelector(".zone");
    const maj = () => r.innerHTML = `SELECT nom FROM produits WHERE nom LIKE '%<mark>${esc(f.q.value)}</mark>%' AND secret=0`;
    f.oninput = maj; maj();
    f.onsubmit = ev => {
      ev.preventDefault(); const x = sqlRecherche(f.q.value);
      z.innerHTML = x.erreur ? `<p class="msg">Erreur SQL : ${esc(x.erreur)}. Ta saisie passe donc dans la requête.</p>`
        : x.lignes.length ? `<ul class="res">${x.lignes.map(l => `<li>${esc(l.nom)}</li>`).join("")}</ul>` : `<p class="msg">Aucun produit trouvé.</p>`;
      if (!x.erreur && x.lignes.some(l => l.secret)) gagne();
    };
  },
  xss(el, e, gagne) {
    el.innerHTML = `<form class="sim"><p><b>Livre d'or</b></p><p class="msg">Léa : super site !</p><div class="zone"></div>
      <label class="msg">Ton message<input class="champ mono" name="t" autocomplete="off" autocapitalize="off" spellcheck="false"></label><button class="btn">Publier</button></form>`;
    const f = el.firstChild;
    f.onsubmit = ev => {
      ev.preventDefault(); const v = f.t.value; if (!v.trim()) return;
      const ok = xssDetecte(v), txt = new DOMParser().parseFromString(v, "text/html").body.textContent;
      el.querySelector(".zone").innerHTML = ok ? `<div class="fausse-alerte" role="status"><b>Fenêtre d'alerte</b><br>Ton code s'est exécuté dans le navigateur du visiteur (simulation).</div>` : `<p class="msg">Toi : ${esc(txt)}</p>`;
      if (ok) gagne();
    };
  },
  idor(el, e, gagne) {
    const F = { 1040: ["Karim B.", "89,00 €"], 1041: ["Julie M.", "240,50 €"], 1042: ["Toi", "35,90 €"], 1043: ["Paul D.", "12,00 €"] };
    el.innerHTML = `<form class="sim"><label>Barre d'adresse<input class="champ mono" name="a" value="boutique.test/facture?id=1042" autocapitalize="off" spellcheck="false"></label><button class="btn">Aller à la page</button><p class="msg" role="status"></p></form>`;
    const f = el.firstChild, m = el.querySelector(".msg");
    const va = () => { const id = /[?&]id=(\d+)/.exec(f.a.value)?.[1], x = F[id]; m.textContent = x ? `Facture n° ${id} · Client : ${x[0]} · Total : ${x[1]}` : "Erreur 404 : page introuvable."; return x && id !== "1042"; };
    va(); f.onsubmit = ev => { ev.preventDefault(); if (va()) gagne(); };
  },
  mail(el, e, gagne, rate) {
    el.innerHTML = `<div class="sim mail">${e.lignes.map(l => `<button aria-pressed="false">${esc(l[0])}</button>`).join("")}</div><button class="btn" style="width:100%;margin-top:16px">Vérifier mes indices</button>`;
    const b = [...el.querySelectorAll(".mail button")]; b.forEach(x => x.onclick = () => x.setAttribute("aria-pressed", x.getAttribute("aria-pressed") !== "true"));
    el.lastChild.onclick = () => b.every((x, i) => (x.getAttribute("aria-pressed") === "true") === !!e.lignes[i][1]) ? gagne() : rate();
  },
  mdp(el, e, gagne) {
    el.innerHTML = `<form class="sim"><label>Mot de passe inventé (jamais un vrai)<input class="champ mono" name="m" autocomplete="off" autocapitalize="off" spellcheck="false"></label><p class="msg" role="status">Temps pour le casser : à toi d'essayer.</p><button class="btn">Tester</button></form>`;
    const f = el.firstChild; f.onsubmit = ev => { ev.preventDefault(); const x = forceMotDePasse(f.m.value); el.querySelector(".msg").textContent = "Temps estimé pour le casser : " + (x.avis || "aucun mot de passe saisi."); if (x.ans > 1000) gagne(); };
  },
  term(el, e, gagne) {
    const sh = creerShell(e.fs || {}, e.cmds);
    el.innerHTML = `<div class="term"><pre role="log">${esc(e.accueil || "Tape help pour voir les commandes.")}\n</pre><form><span></span><input aria-label="Commande" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"></form></div>`;
    const pre = el.querySelector("pre"), i = el.querySelector("input"), inv = el.querySelector("span"), hist = []; let h = 0;
    inv.textContent = sh.invite();
    i.onkeydown = ev => { if (ev.key === "ArrowUp" && h > 0) { ev.preventDefault(); i.value = hist[--h]; } else if (ev.key === "ArrowDown" && h < hist.length) i.value = hist[++h] || ""; };
    el.querySelector("form").onsubmit = ev => {
      ev.preventDefault(); const c = i.value; if (!c.trim()) return; hist.push(c); h = hist.length;
      const p = sh.invite(), s = sh.exec(c); pre.textContent += `${p} ${c}\n${s ? s + "\n" : ""}`; pre.scrollTop = 1e6; i.value = ""; inv.textContent = sh.invite();
      if (s.includes(e.but)) gagne();
    };
  }
};
