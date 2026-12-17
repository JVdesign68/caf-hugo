// Café Hugo — scripts du site
(function () {
  // Menu mobile
  var burger = document.querySelector('.burger');
  var nav = document.querySelector('.nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }


  // En-tête transparent sur la bannière d'accueil
  var header = document.querySelector('.site-header.is-home');
  if (header) {
    var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 40 || (nav && nav.classList.contains('open'))); };
    window.addEventListener('scroll', onScroll, { passive: true });
    if (burger) burger.addEventListener('click', onScroll);
    onScroll();
  }

  // Apparition au défilement
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('visible'); });
  }

  // Onglets de la carte
  var tabs = document.querySelectorAll('.menu-tabs button');
  tabs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      tabs.forEach(function (b) { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
      document.querySelectorAll('.menu-panel').forEach(function (p) { p.classList.remove('active'); });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      var panel = document.getElementById(btn.dataset.target);
      if (panel) panel.classList.add('active');
    });
  });

  // Année du footer
  document.querySelectorAll('.year').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // Formulaire de réservation : prépare un e-mail (site statique, pas de serveur)
  var form = document.getElementById('resa-form');
  if (form) {
    var dateInput = form.querySelector('#date');
    var today = new Date();
    var iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    if (dateInput) dateInput.min = iso;

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var msg = document.getElementById('form-msg');
      msg.className = 'form-msg';
      if (!form.checkValidity()) {
        msg.textContent = 'Merci de remplir tous les champs obligatoires.';
        msg.classList.add('err');
        form.reportValidity();
        return;
      }
      var d = new FormData(form);
      var dateFr = d.get('date').split('-').reverse().join('/');
      var subject = 'Demande de réservation – ' + dateFr + ' à ' + d.get('heure') + ' – ' + d.get('couverts') + ' pers.';
      var body =
        'Bonjour,\n\nJe souhaite réserver une table au Café Hugo.\n\n' +
        'Nom : ' + d.get('nom') + '\n' +
        'Téléphone : ' + d.get('tel') + '\n' +
        'E-mail : ' + d.get('email') + '\n' +
        'Date : ' + dateFr + '\n' +
        'Heure : ' + d.get('heure') + '\n' +
        'Nombre de personnes : ' + d.get('couverts') + '\n' +
        'Placement : ' + d.get('placement') + '\n' +
        'Occasion / remarques : ' + (d.get('message') || '-') + '\n\nMerci !';
      var to = form.dataset.email;
      window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      msg.textContent = 'Votre messagerie va s\u2019ouvrir avec la demande pré-remplie. Il ne reste qu\u2019à l\u2019envoyer ! Nous vous confirmons la réservation par téléphone ou e-mail.';
      msg.classList.add('ok');
    });
  }
})();
