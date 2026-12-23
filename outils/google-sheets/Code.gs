// Réservations du Café Hugo vers Google Sheets.
// Dans le tableau : Extensions, Apps Script, coller ce fichier, puis
// Déployer, Nouveau déploiement, Application Web, exécuter en tant que « Moi », accès « Tout le monde ».
var ONGLET = 'Réservations';
var EMAIL_ALERTE = ''; // e-mail à prévenir pour chaque demande, ou vide
var COLONNES = ['Reçu le', 'Statut', 'Demande', 'Date', 'Heure', 'Personnes', 'Placement', 'Nom', 'Téléphone', 'E-mail', 'Message'];

function doPost(e) {
  var verrou = LockService.getScriptLock();
  try {
    verrou.waitLock(10000);
    var p = (e && e.parameter) || {};
    if (p.site) return reponse({ ok: true }); // robot
    if (!p.nom || !p.tel || !/^\d{4}-\d{2}-\d{2}$/.test(p.date || '') || !p.heure) return reponse({ ok: false, erreur: 'Champs manquants' });
    var classeur = SpreadsheetApp.getActiveSpreadsheet();
    var feuille = classeur.getSheetByName(ONGLET) || classeur.insertSheet(ONGLET);
    if (feuille.getLastRow() === 0) { feuille.appendRow(COLONNES); feuille.setFrozenRows(1); feuille.getRange('1:1').setFontWeight('bold'); }
    feuille.appendRow([new Date(), 'À confirmer', t(p.demande), t(p.date), t(p.heure), t(p.couverts), t(p.placement), t(p.nom), t(p.tel), t(p.email), t(p.message)]);
    if (EMAIL_ALERTE) MailApp.sendEmail(EMAIL_ALERTE, 'Réservation du ' + p.date + ' à ' + p.heure, [p.demande, p.nom, p.tel, p.email, p.couverts + ' personnes', p.placement, p.message].join('\n'));
    return reponse({ ok: true });
  } catch (err) {
    return reponse({ ok: false, erreur: String(err) });
  } finally { verrou.releaseLock(); }
}
// Texte brut : limite la taille et empêche une formule d'être exécutée dans le tableau
function t(v) { v = String(v || '').slice(0, 1000); return /^[=+\-@0]/.test(v) ? "'" + v : v; }
function reponse(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
