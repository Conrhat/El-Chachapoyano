// Reconstruye la web en Cloudflare cuando cambia la hoja (máx. 1 build cada 10 min).
// Instalar: en la hoja → Extensiones → Apps Script → pegar esto → poner HOOK → ejecutar `instalar` una vez.
// Gratis: Apps Script no cobra y solo hay build si alguien editó la hoja.

// ponytail: la URL real va SOLO en Apps Script; el repo es público y cualquiera podría lanzar builds.
const HOOK = "PEGA_AQUI_LA_URL_DEL_DEPLOY_HOOK_DE_CLOUDFLARE";

function marcar() {
  PropertiesService.getScriptProperties().setProperty("pendiente", "1");
}

function publicar() {
  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty("pendiente")) return;
  p.deleteProperty("pendiente");
  try {
    UrlFetchApp.fetch(HOOK, { method: "post" });
  } catch (e) {
    marcar(); // reintenta en la próxima vuelta
    throw e;
  }
}

function instalar() {
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  const hoja = SpreadsheetApp.getActive();
  ScriptApp.newTrigger("marcar").forSpreadsheet(hoja).onEdit().create();
  ScriptApp.newTrigger("marcar").forSpreadsheet(hoja).onChange().create();
  ScriptApp.newTrigger("publicar").timeBased().everyMinutes(10).create();
}
