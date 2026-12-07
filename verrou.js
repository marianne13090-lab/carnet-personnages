/* Code d'accès fixé par la propriétaire du site. Protection légère (côté navigateur).
   1) Laisser EMPREINTE vide, ouvrir le site, taper le code voulu : une empreinte s'affiche.
   2) La coller entre les apostrophes ci-dessous. Ne jamais écrire le code lui-même ici. */
(function () {
  var EMPREINTE = '72b29f0e9b416f5c8be5209e0d1975b69fbdeaa72743d32086c4d20f57ace1e4';

  var OUVERT = 'verrou-fixe-ouvert';
  if (EMPREINTE && sessionStorage.getItem(OUVERT) === EMPREINTE) return;
  var racine = document.documentElement;
  var style = document.createElement('style');
  style.textContent = 'html.verrouille body{visibility:hidden!important}' +
    '#verrou{position:fixed;inset:0;z-index:2147483647;background:#f6f5f1;color:#1f2328;' +
    'font:16px/1.5 system-ui,sans-serif;padding:48px 16px;overflow:auto}' +
    '#verrou form{max-width:320px;margin:0 auto}' +
    '#verrou input,#verrou button,#verrou textarea{display:block;width:100%;box-sizing:border-box;' +
    'font:inherit;padding:12px;margin:12px 0;border-radius:6px;border:1px solid #1f5f8b;background:#fff;color:#1f2328}' +
    '#verrou button{background:#1f5f8b;color:#fff}#verrou p{color:#a8322d}';
  racine.appendChild(style);
  racine.classList.add('verrouille');

  var boite = document.createElement('div');
  boite.id = 'verrou';
  boite.innerHTML = '<form><h2></h2><input id="v1" type="password" autocomplete="off" placeholder="Code">' +
    '<button type="submit"></button><p></p></form>';
  boite.querySelector('h2').textContent = EMPREINTE ? 'Accès réservé' : 'Préparation du code';
  boite.querySelector('button').textContent = EMPREINTE ? 'Entrer' : 'Créer l\'empreinte';
  racine.appendChild(boite);

  function calculer(code) {
    var enc = new TextEncoder();
    return crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveBits']).then(function (cle) {
      return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('verrou-site'), iterations: 600000 }, cle, 256);
    }).then(function (b) {
      return Array.from(new Uint8Array(b)).map(function (o) { return o.toString(16).padStart(2, '0'); }).join('');
    });
  }

  boite.querySelector('form').addEventListener('submit', function (e) {
    e.preventDefault();
    var code = boite.querySelector('#v1').value, msg = boite.querySelector('p');
    if (!EMPREINTE && code.length < 12) { msg.textContent = 'Au moins 12 caractères.'; return; }
    msg.textContent = 'Vérification…';
    calculer(code).then(function (h) {
      if (!EMPREINTE) {
        var zone = boite.querySelector('textarea') || boite.querySelector('form').appendChild(document.createElement('textarea'));
        zone.readOnly = true; zone.rows = 4; zone.value = h;
        msg.textContent = 'Copiez cette empreinte dans verrou.js.';
        return;
      }
      if (h !== EMPREINTE) { msg.textContent = 'Code incorrect.'; return; }
      sessionStorage.setItem(OUVERT, h);
      boite.remove();
      racine.classList.remove('verrouille');
    });
  });
})();
