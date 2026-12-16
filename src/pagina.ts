// Página-objeto: o envelope lacrado sobre a escrivaninha — papel
// creme, aba triangular, lacre de cera vermelha com o sinete 745 e a
// carta do manifesto para assinar/verificar. HTML/CSS/JS inline,
// sem CDN, 100% offline.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const aqui = dirname(fileURLToPath(import.meta.url));

function escapar(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function pagina(): string {
  const artefato = readFileSync(join(aqui, "..", "exemplo", "artefato.json"), "utf8");
  const bonito = JSON.stringify(JSON.parse(artefato), null, 2);
  return PAGINA.replace("__ARTEFATO_DEMO__", escapar(bonito));
}

const PAGINA = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 745 · Assinatura de Artefatos — lacre de cera</title>
<style>
  * { box-sizing: border-box; }
  body { margin:0; font-family: Georgia, 'Times New Roman', serif; color:#3b2a1a;
    background:
      repeating-linear-gradient(90deg, #4a3520 0 110px, #42301c 110px 220px);
    background-color:#4a3520; padding: 30px 16px 60px; }
  .escrivaninha { max-width: 1060px; margin: 0 auto; }
  .placa { text-align:center; color:#f3e5c3; margin-bottom:20px; }
  .placa h1 { margin:0; font-size:34px; letter-spacing:2px; text-transform:uppercase; text-shadow:0 2px 0 #241708; }
  .placa p { margin:6px 0 0; font-style:italic; color:#e2cfa3; }
  .envelope { position:relative; background:#f6ecd7; border:1px solid #cbb488;
    border-radius:6px; box-shadow: 0 22px 44px rgba(0,0,0,.55); padding: 64px 34px 34px; overflow:hidden; }
  .aba { position:absolute; top:0; left:0; right:0; height:120px;
    background:linear-gradient(180deg,#efe0c2,#e7d5ae);
    clip-path: polygon(0 0, 100% 0, 50% 100%);
    border-bottom:1px solid #cbb488; }
  .lacre { position:absolute; top:74px; left:50%; transform:translateX(-50%) rotate(-6deg);
    width:104px; height:104px; border-radius:48% 52% 50% 50% / 52% 48% 52% 48%;
    background: radial-gradient(circle at 36% 30%, #c0392b, #a52a21 58%, #7c1d16);
    box-shadow: 0 6px 16px rgba(60,10,5,.5), inset 0 0 0 4px rgba(124,29,22,.65);
    display:grid; place-items:center; color:#f7efdb; text-align:center; z-index:2;
    transition: transform .35s ease, filter .35s ease; }
  .lacre .anel { border:2px solid rgba(247,239,219,.75); border-radius:50%; width:76px; height:76px;
    display:grid; place-items:center; font-weight:bold; line-height:1.05; }
  .lacre.rompido { filter:grayscale(.55) brightness(.8); transform:translateX(-50%) rotate(9deg) scale(.94); }
  .lacre.rompido::after { content:""; position:absolute; left:50%; top:-6px; bottom:-6px; width:5px;
    background:#4a3520; transform:rotate(24deg); border-radius:3px; }
  .carta { position:relative; z-index:1; margin-top:56px; display:grid; grid-template-columns:1fr 1fr; gap:28px; }
  h2 { margin:0 0 8px; font-size:19px; text-transform:uppercase; letter-spacing:1px;
    border-bottom:2px double #a98d5f; padding-bottom:6px; }
  textarea { width:100%; height:250px; background:rgba(255,252,240,.7); border:1px dashed #a98d5f;
    font-family:'Courier New',monospace; font-size:12px; line-height:1.5; padding:10px; color:#3b2a1a; resize:vertical; }
  label.chave { display:block; margin-top:12px; font-style:italic; font-size:14px; }
  input.chave { width:100%; margin-top:4px; padding:9px 10px; font-family:'Courier New',monospace; font-size:13px;
    background:rgba(255,252,240,.85); border:1px solid #a98d5f; color:#3b2a1a; }
  .acoes { display:flex; gap:10px; flex-wrap:wrap; margin-top:14px; }
  button { font-family:Georgia,serif; cursor:pointer; padding:10px 18px; font-size:15px; font-weight:bold;
    background:#a52a21; color:#f7efdb; border:3px double #f7efdb; outline:2px solid #a52a21; letter-spacing:.5px; }
  button.secundario { background:#f6ecd7; color:#7c1d16; outline-color:#a98d5f; border-color:#a98d5f; }
  #veredito { display:none; margin:4px 0 14px; padding:9px 12px; text-align:center; font-weight:bold;
    letter-spacing:1.5px; text-transform:uppercase; border:3px double currentColor; transform:rotate(-1.6deg); }
  #veredito.bom { color:#2e6b34; } #veredito.ruim { color:#a52a21; }
  .linha { display:flex; justify-content:space-between; gap:10px; padding:4px 0; font-size:14px;
    border-bottom:1px dotted rgba(120,95,60,.55); font-family:'Courier New',monospace; }
  .linha .ok { color:#2e6b34; font-weight:bold; } .linha .mal { color:#a52a21; font-weight:bold; }
  pre.saida { max-height:200px; overflow:auto; background:#3b2a1a; color:#f3e5c3; padding:12px;
    font-size:11px; border-radius:4px; white-space:pre-wrap; word-break:break-all; display:none; }
  .rodape { text-align:center; color:#e2cfa3; font-style:italic; margin-top:22px; font-size:14px; }
  @media (max-width: 840px){ .carta{grid-template-columns:1fr} }
</style>
</head>
<body>
<div class="escrivaninha">
  <div class="placa">
    <h1>Assinatura de Artefatos</h1>
    <p>ARA 745 — builds assinados e verificáveis, lacrados com cera e sinete sobre o envelope</p>
  </div>
  <div class="envelope">
    <div class="aba"></div>
    <div class="lacre" id="lacre"><div class="anel">ARA<br>745</div></div>
    <div class="carta">
      <section>
        <h2>Carta do artefato</h2>
        <p>Manifesto de arquivos (caminho + conteúdo). O escrivão calcula o SHA-256 de cada um e assina o conjunto com HMAC e a sua chave local.</p>
        <textarea id="artefato" spellcheck="false">__ARTEFATO_DEMO__</textarea>
        <label class="chave">Chave local de assinatura (a de exemplo é pública e fictícia)
          <input class="chave" id="chave" value="chave-local-de-exemplo-ara745" autocomplete="off">
        </label>
        <div class="acoes">
          <button id="assinar">Derreter a cera e lacrar</button>
          <button id="adulterar" class="secundario">Adulterar um arquivo…</button>
        </div>
        <pre class="saida" id="saida"></pre>
      </section>
      <section>
        <h2>Conferência do lacre</h2>
        <div id="veredito"></div>
        <div id="resultado"><p>O envelope de <i>vitrine-exemplo 2.4.0</i> aguarda a cera: lacre para assinar, depois tente adulterar um arquivo e veja o sinete acusar.</p></div>
        <div class="acoes">
          <button id="verificar" class="secundario">Conferir o lacre</button>
          <button id="demo" class="secundario">Ver a demonstração completa</button>
        </div>
      </section>
    </div>
  </div>
  <p class="rodape">HMAC-SHA256 com chave local: quem tem a chave assina e verifica — guarde a sua fora do repositório. Servidor em 127.0.0.1:7450, sem telemetria.</p>
</div>
<script>
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let lacrado = null;
function mostrarVeredito(v, arquivos){
  const el = $('veredito'); el.style.display = 'block';
  el.textContent = v.veredito;
  el.className = v.valido ? 'bom' : 'ruim';
  $('lacre').classList.toggle('rompido', !v.valido);
  let h = '';
  const marca = (caminho, ok, rotulo) => '<div class="linha"><span>' + esc(caminho) + '</span><span class="' + (ok ? 'ok' : 'mal') + '">' + rotulo + '</span></div>';
  for (const c of v.integros) h += marca(c, true, 'íntegro ✓');
  for (const c of v.adulterados) h += marca(c, false, 'ADULTERADO ✗');
  for (const c of v.faltando) h += marca(c, false, 'faltando ✗');
  for (const c of v.extras) h += marca(c, false, 'extra ✗');
  h += '<p>Assinatura confere: <b>' + (v.assinatura_confere ? 'sim' : 'não') + '</b> · hash do manifesto confere: <b>' + (v.hash_confere ? 'sim' : 'não') + '</b></p>';
  $('resultado').innerHTML = h;
}
async function assinar(){
  let artefato;
  try { artefato = JSON.parse($('artefato').value); }
  catch(e){ alert('Artefato não é JSON válido: ' + e.message); return; }
  const resp = await fetch('/api/assinar', {method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({artefato, chave: $('chave').value})});
  const dados = await resp.json();
  if (!resp.ok){ alert(dados.erro || 'falha ao assinar'); return; }
  lacrado = dados;
  const s = $('saida'); s.style.display = 'block';
  s.textContent = JSON.stringify(dados, null, 2);
  await verificar();
}
async function verificar(){
  if (!lacrado){ alert('Lacre o envelope primeiro.'); return; }
  let artefato;
  try { artefato = JSON.parse($('artefato').value); }
  catch(e){ alert('Artefato não é JSON válido: ' + e.message); return; }
  const resp = await fetch('/api/verificar', {method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({assinado: lacrado, chave: $('chave').value, arquivos: artefato.arquivos})});
  mostrarVeredito(await resp.json());
}
$('assinar').addEventListener('click', assinar);
$('verificar').addEventListener('click', verificar);
$('adulterar').addEventListener('click', async () => {
  const artefato = JSON.parse($('artefato').value);
  artefato.arquivos[0].conteudo += '// código injetado depois do build\\n';
  $('artefato').value = JSON.stringify(artefato, null, 2);
  if (lacrado) await verificar();
});
$('demo').addEventListener('click', async () => {
  const d = await (await fetch('/api/demo')).json();
  lacrado = d.assinado;
  const s = $('saida'); s.style.display = 'block';
  s.textContent = JSON.stringify(d.assinado, null, 2);
  mostrarVeredito(d.verificacoes.adulterado);
});
assinar();
</script>
</body>
</html>
`;
