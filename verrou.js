/* Code d'ouverture - protection légère, sur cet appareil seulement.
   Le code est choisi à la première ouverture. Il n'est jamais écrit dans GitHub.
   Code oublié : remplacer VERSION = '1' par '2' (les données ne sont pas touchées). */
(function () {
  var VERSION = '1';
  var CLE = 'verrou-code-' + VERSION, OUVERT = 'verrou-ouvert-' + VERSION;
  var racine = document.documentElement;
  var enregistre = localStorage.getItem(CLE);
  if (enregistre && sessionStorage.getItem(OUVERT) === enregistre) return;

  var style = document.createElement('style');
  style.textContent = 'html.verrouille body{visibility:hidden!important}' +
    '#verrou{position:fixed;inset:0;z-index:2147483647;background:#f6f5f1;color:#1f2328;' +
    'font:16px/1.5 system-ui,sans-serif;padding:48px 16px;overflow:auto}' +
    '#verrou form{max-width:320px;margin:0 auto}' +
    '#verrou input,#verrou button{display:block;width:100%;box-sizing:border-box;font:inherit;' +
    'padding:12px;margin:12px 0;border-radius:6px;border:1px solid #1f5f8b}' +
    '#verrou input{background:#fff;color:#1f2328}' +
    '#verrou button{background:#1f5f8b;color:#fff}' +
    '#verrou p.erreur{color:#a8322d}';
  racine.appendChild(style);
  racine.classList.add('verrouille');

  var boite = document.createElement('div');
  boite.id = 'verrou';
  boite.innerHTML = '<form><h2></h2>' +
    '<input id="v1" type="password" autocomplete="off" placeholder="Code">' +
    (enregistre ? '' : '<input id="v2" type="password" autocomplete="off" placeholder="Confirmez le code">') +
    '<button type="submit">Valider</button><p class="erreur"></p></form>';
  boite.querySelector('h2').textContent = enregistre ? 'Entrez votre code' : 'Choisissez votre code';
  racine.appendChild(boite);

  function empreinte(texte) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode('qualiopi:' + texte)).then(function (b) {
      return Array.from(new Uint8Array(b)).map(function (o) { return o.toString(16).padStart(2, '0'); }).join('');
    });
  }

  boite.querySelector('form').addEventListener('submit', function (e) {
    e.preventDefault();
    var code = boite.querySelector('#v1').value;
    var erreur = boite.querySelector('.erreur');
    if (!enregistre) {
      if (code.length < 4) { erreur.textContent = 'Au moins 4 caractères.'; return; }
      if (code !== boite.querySelector('#v2').value) { erreur.textContent = 'Les deux saisies sont différentes.'; return; }
    }
    empreinte(code).then(function (h) {
      if (enregistre && h !== enregistre) { erreur.textContent = 'Code incorrect.'; return; }
      localStorage.setItem(CLE, h);
      sessionStorage.setItem(OUVERT, h);
      boite.remove();
      racine.classList.remove('verrouille');
    });
  });
})();
