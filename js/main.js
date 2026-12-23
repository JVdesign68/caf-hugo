(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const cfg = window.HUGO || {};
  if (cfg.maquette === false) $(".avis")?.remove();

  // Menu mobile
  const menu = $(".menu"), tiroir = $(".tiroir");
  const ouvrir = (o) => { tiroir.classList.toggle("ouvert", o); menu.setAttribute("aria-expanded", o); menu.textContent = o ? "Fermer" : "Menu"; };
  menu.addEventListener("click", () => ouvrir(!tiroir.classList.contains("ouvert")));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && tiroir.classList.contains("ouvert")) { ouvrir(false); menu.focus(); } });

  // Heure de Dijon, quel que soit le fuseau du visiteur
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", weekday: "short", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  const jour = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday), min = +p.hour * 60 + +p.minute;
  const aujourdhui = `${p.year}-${p.month}-${p.day}`;
  // Ouverture et fermeture en minutes, dimanche en premier (1500 = 1h du matin)
  const H = [[510, 1320], [450, 1500], [450, 1500], [450, 1500], [450, 1500], [450, 1500], [480, 1500]];
  const h = (m) => { m %= 1440; return Math.floor(m / 60) + "h" + (m % 60 ? String(m % 60).padStart(2, "0") : ""); };
  const veille = H[(jour + 6) % 7];
  let etat;
  if (min < veille[1] - 1440) etat = "Ouvert jusqu’à " + h(veille[1]);
  else if (min < H[jour][0]) etat = "Ouvre aujourd’hui à " + h(H[jour][0]);
  else if (min < H[jour][1]) etat = "Ouvert jusqu’à " + h(H[jour][1]);
  else etat = "Ouvre demain à " + h(H[(jour + 1) % 7][0]);
  $$("[data-etat]").forEach((e) => (e.textContent = etat));
  $$("[data-jours]").forEach((e) => e.classList.toggle("jour", e.dataset.jours.includes(jour)));

  // Matin, midi, soir : l'onglet du moment s'ouvre en premier
  const onglets = $$(".onglets button");
  if (onglets.length) {
    const choisir = (i, focus) => {
      onglets.forEach((b, n) => { b.setAttribute("aria-selected", n === i); b.tabIndex = n === i ? 0 : -1; $("#" + b.getAttribute("aria-controls")).hidden = n !== i; });
      $$(".journee .photo img").forEach((im, n) => im.classList.toggle("vu", n === i));
      if (focus) onglets[i].focus();
    };
    onglets.forEach((b, i) => {
      b.addEventListener("click", () => choisir(i));
      b.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) choisir((i + d + 3) % 3, true); });
    });
    choisir(min >= 300 && min < 690 ? 0 : min >= 690 && min < 1020 ? 1 : 2);
  }

  // Accueil : les photos s'enchaînent toutes les 5 secondes
  const dia = $(".diapo");
  if (dia) {
    const vues = $$("picture", dia), pause = $(".pause", dia);
    let k = 0, marche = !matchMedia("(prefers-reduced-motion: reduce)").matches, minuteur;
    const aller = (n) => { k = (n + vues.length) % vues.length; vues.forEach((v, i) => { v.classList.toggle("vu", i === k); v.setAttribute("aria-hidden", i !== k); }); relancer(); };
    const relancer = () => { clearTimeout(minuteur); if (marche && !document.hidden) minuteur = setTimeout(() => aller(k + 1), 5000); };
    const texte = () => (pause.textContent = marche ? "Arrêter le défilement" : "Lancer le défilement");
    pause.addEventListener("click", () => { marche = !marche; texte(); relancer(); });
    document.addEventListener("visibilitychange", relancer);
    let d0 = null;
    dia.addEventListener("touchstart", (e) => (d0 = e.touches[0].clientX), { passive: true });
    dia.addEventListener("touchend", (e) => { const d = e.changedTouches[0].clientX - d0; if (Math.abs(d) > 40) aller(k + (d < 0 ? 1 : -1)); });
    texte(); aller(0);
  }

  // Galerie en plein écran
  const dlg = $("dialog");
  if (dlg) {
    const photos = $$(".defile button"), grand = $("img", dlg), txt = $("p", dlg);
    let n = 0;
    const voir = (i) => { n = (i + photos.length) % photos.length; const im = $("img", photos[n]); grand.src = im.src; grand.alt = im.alt; txt.textContent = im.alt; };
    photos.forEach((b, i) => b.addEventListener("click", () => { voir(i); dlg.showModal(); }));
    $("[data-voir]").addEventListener("click", () => { voir(0); dlg.showModal(); });
    $("[data-av]", dlg).onclick = () => voir(n - 1);
    $("[data-ap]", dlg).onclick = () => voir(n + 1);
    $("[data-fin]", dlg).onclick = () => dlg.close();
    dlg.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") voir(n + 1); if (e.key === "ArrowLeft") voir(n - 1); });
    let x0 = null;
    dlg.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
    dlg.addEventListener("touchend", (e) => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) voir(n + (d < 0 ? 1 : -1)); });
  }

  // Carte Google, chargée seulement si le visiteur la demande
  const cg = $(".carte-google");
  if (cg) $("button", cg).addEventListener("click", () => {
    const i = document.createElement("iframe");
    i.src = cg.dataset.src; i.title = "Carte Google du Café Hugo"; i.allowFullscreen = true; i.referrerPolicy = "no-referrer-when-downgrade";
    cg.replaceChildren(i); i.focus();
  });

  // Réservation
  const f = $("#reservation");
  if (f) {
    const retour = $(".retour", f), btn = $("[type=submit]", f);
    const dire = (t, souci) => { retour.textContent = t; retour.classList.toggle("souci", !!souci); };
    f.date.min = aujourdhui;
    const veut = new URLSearchParams(location.search).get("demande");
    if (veut === "groupe") { f.demande.value = "Groupe de plus de 10"; f.couverts.value = 12; }
    if (veut === "privatisation") f.demande.value = "Privatisation";
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (f.date.value === aujourdhui) return dire("Pour une table aujourd’hui, appelez-nous au 03 80 53 19 69.", true);
      const d = new Date(f.date.value + "T12:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
      if (!cfg.sheetsUrl) return dire(`Démonstration : la demande pour le ${d} à ${f.heure.value} est bien remplie, mais rien n’a été envoyé et aucune table n’est réservée.`);
      btn.disabled = true; dire("Envoi en cours");
      try {
        const r = await fetch(cfg.sheetsUrl, { method: "POST", body: new URLSearchParams(new FormData(f)) });
        const j = await r.json();
        if (!j.ok) throw new Error(j.erreur);
        dire(cfg.maquette === false
          ? `Demande reçue pour le ${d} à ${f.heure.value}. La table est réservée dès que nous vous l’avons confirmée.`
          : `Démonstration : la demande pour le ${d} est arrivée dans le tableau de test. Aucune table n’est réservée.`);
        f.reset();
      } catch { dire("La demande n’est pas partie. Réessayez ou appelez-nous au 03 80 53 19 69.", true); }
      btn.disabled = false;
    });
  }
})();
