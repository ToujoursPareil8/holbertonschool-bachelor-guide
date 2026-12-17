// Navigation par hash (#/slug) + notes et avancement sauvegardés dans le navigateur

// Stockage local protégé (certains navigateurs le bloquent en file://)
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignoré */ } },
};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const isDone = (slug) => store.get("done:" + slug, false);
const list = (items) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;

function renderNav(filter = "") {
  const f = filter.toLowerCase();
  const current = location.hash.replace("#/", "");
  document.getElementById("nav").innerHTML = MODULES.map((m) => {
    const items = PROJECTS.filter((p) => p.module === m.id && p.title.toLowerCase().includes(f));
    if (!items.length) return "";
    return `<div class="nav-module">${esc(m.name)}</div>` + items.map((p) =>
      `<a class="nav-link ${p.slug === current ? "active" : ""}" href="#/${p.slug}">
        <span class="dot ${isDone(p.slug) ? "done" : ""}"></span>${esc(p.title)}</a>`).join("");
  }).join("");
}

function renderHome() {
  const done = PROJECTS.filter((p) => isDone(p.slug)).length;
  const pct = Math.round((done / PROJECTS.length) * 100);
  return `
    <h1>Bachelor — Agentic AI Developer</h1>
    <p class="meta">${PROJECTS.length} projets · ${PROJECTS.filter((p) => p.status === "open").length} débloqués sur l'intranet</p>
    <div class="progress"><div style="width:${pct}%"></div></div>
    <p class="meta">${done} / ${PROJECTS.length} projets marqués comme terminés (${pct} %)</p>
    <div class="notice">Chaque fiche résume en détail un projet de l'intranet : énoncés reformulés, pas recopiés.
      Les solutions officielles et les QCM ne sont pas inclus.</div>
    <div class="grid">${MODULES.map((m) => `
      <div class="card"><h3>${esc(m.name)}</h3><ol>${PROJECTS.filter((p) => p.module === m.id)
        .map((p) => `<li><a href="#/${p.slug}">${esc(p.title)}</a>${isDone(p.slug) ? " ✓" : ""}</li>`).join("")}</ol></div>`).join("")}
    </div>`;
}

function renderProject(p) {
  const i = PROJECTS.indexOf(p);
  const prev = PROJECTS[i - 1], next = PROJECTS[i + 1];
  const mod = MODULES.find((m) => m.id === p.module);
  return `
    <p class="meta">${esc(mod.name)}</p>
    <h1>${esc(p.title)}</h1>
    <div class="meta">
      <span class="badge ${p.status}">${p.status === "open" ? "Débloqué" : "À compléter au déblocage"}</span>
      ${p.intranetId ? `<a href="https://intranet.hbtn.io/projects/${p.intranetId}" target="_blank" rel="noopener">Voir sur l'intranet</a>` : ""}
      ${p.repo ? `<span>Dépôt : ${esc(p.repo)}</span>` : ""}
    </div>
    ${p.status === "locked" ? `<div class="notice">Projet encore verrouillé : cette fiche est une préparation. Complète les tâches et les objectifs exacts quand il s'ouvre.</div>` : ""}

    <h2>Objectifs et concepts</h2>
    <p>${esc(p.intro)}</p>
    ${p.objectives ? list(p.objectives) : ""}
    <ul class="tags">${p.concepts.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>

    <h2>Tâches</h2>
    ${p.tasks ? list(p.tasks) : `<p class="meta">Liste des tâches disponible au déblocage du projet.</p>`}
    ${p.rules ? `<h2>Règles et exigences</h2>${list(p.rules)}` : ""}
    ${p.ideas ? `<h2>Exemples d'idées</h2>${list(p.ideas)}` : ""}

    <h2>Ressources</h2>
    <ul>${p.resources.map((r) => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.label)}</a></li>`).join("")}</ul>

    <h2>Mes notes</h2>
    <textarea id="notes" placeholder="Ce que j'ai compris, mes blocages, mes commandes utiles…">${esc(store.get("notes:" + p.slug, ""))}</textarea>
    <div class="row">
      <label><input type="checkbox" id="done" ${isDone(p.slug) ? "checked" : ""}> Projet terminé</label>
      <span id="saved"></span>
    </div>

    <div class="pager">
      ${prev ? `<a href="#/${prev.slug}">← ${esc(prev.title)}</a>` : "<span></span>"}
      ${next ? `<a href="#/${next.slug}">${esc(next.title)} →</a>` : ""}
    </div>`;
}

function route() {
  const slug = location.hash.replace("#/", "");
  const p = PROJECTS.find((x) => x.slug === slug);
  const view = document.getElementById("view");
  view.innerHTML = p ? renderProject(p) : renderHome();
  document.title = (p ? p.title + " — " : "") + "Guide Bachelor";
  window.scrollTo(0, 0);

  if (p) {
    // Sauvegarde automatique des notes à chaque frappe
    document.getElementById("notes").addEventListener("input", (e) => {
      store.set("notes:" + p.slug, e.target.value);
      document.getElementById("saved").textContent = "Notes enregistrées";
    });
    document.getElementById("done").addEventListener("change", (e) => {
      store.set("done:" + p.slug, e.target.checked);
      renderNav(document.getElementById("search").value);
    });
  }
  renderNav(document.getElementById("search").value);
}

document.getElementById("search").addEventListener("input", (e) => renderNav(e.target.value));
window.addEventListener("hashchange", route);
route();
