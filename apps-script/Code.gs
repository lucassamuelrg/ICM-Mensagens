/**
 * ICM Santa Efigênia — API ICM Mensagens
 * Esqueleto inicial. Amplie conforme os requisitos do app.
 */

const TOKEN = 'ICM-MENSAGENS-2026';

function doGet(e) {
  return rotear(e, 'GET');
}

function doPost(e) {
  return rotear(e, 'POST');
}

function rotear(e, metodo) {
  try {
    const p = (e && e.parameter) || {};
    let body = {};

    if (metodo === 'POST' && e.postData && e.postData.contents) {
      try {
        body = JSON.parse(e.postData.contents);
      } catch (errParse) {
        body = {};
      }
    }

    const dados = Object.assign({}, p, body);

    if (dados.token !== TOKEN) {
      return resposta({ ok: false, erro: 'Token inválido' });
    }

    const acao = dados.acao;

    switch (acao) {
      case 'ping':
        return resposta({ ok: true, app: 'ICM-Mensagens', agora: new Date().toISOString() });
      default:
        return resposta({ ok: false, erro: 'Ação desconhecida: ' + acao });
    }
  } catch (err) {
    return resposta({ ok: false, erro: String(err && err.message ? err.message : err) });
  }
}

function resposta(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}