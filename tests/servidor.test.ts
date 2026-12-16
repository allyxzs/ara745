import { test } from "node:test";
import assert from "node:assert/strict";
import { rotear } from "../src/servidor.ts";
import { artefatoDemo } from "../src/demo.ts";
import { CHAVE_EXEMPLO } from "../src/assinatura.ts";

test("health, demo e página", async () => {
  const health = await rotear("GET", "/api/health", "");
  assert.equal(health.status, 200);
  assert.equal(health.corpo, '{"ok":true,"agente":"ara745","porta":7450}');

  const demo = await rotear("GET", "/api/demo", "");
  assert.equal(demo.status, 200);
  const dados = JSON.parse(demo.corpo);
  assert.equal(dados.verificacoes.integro.valido, true);
  assert.equal(dados.verificacoes.adulterado.valido, false);
  assert.equal(dados.verificacoes.chave_errada.valido, false);

  const pagina = await rotear("GET", "/", "");
  assert.equal(pagina.status, 200);
  assert.ok(pagina.tipo.startsWith("text/html"));
  assert.ok(pagina.corpo.includes("lacre"));
  assert.ok(pagina.corpo.includes("vitrine-exemplo"));
});

test("POST assinar e verificar (íntegro e adulterado)", async () => {
  const entrada = artefatoDemo();
  const ass = await rotear("POST", "/api/assinar",
    JSON.stringify({ artefato: entrada, chave: CHAVE_EXEMPLO }));
  assert.equal(ass.status, 200);
  const assinado = JSON.parse(ass.corpo);
  assert.equal(assinado.algoritmo, "HMAC-SHA256");

  const ok = await rotear("POST", "/api/verificar",
    JSON.stringify({ assinado, chave: CHAVE_EXEMPLO, arquivos: entrada.arquivos }));
  assert.equal(JSON.parse(ok.corpo).valido, true);

  const mexidos = entrada.arquivos.map((a) =>
    a.caminho === "dist/index.html" ? { ...a, conteudo: "<title>invadido</title>" } : a);
  const mal = await rotear("POST", "/api/verificar",
    JSON.stringify({ assinado, chave: CHAVE_EXEMPLO, arquivos: mexidos }));
  const v = JSON.parse(mal.corpo);
  assert.equal(v.valido, false);
  assert.deepEqual(v.adulterados, ["dist/index.html"]);
});

test("erros de rota e de corpo", async () => {
  assert.equal((await rotear("GET", "/nada", "")).status, 404);
  assert.equal((await rotear("DELETE", "/api/demo", "")).status, 405);
  assert.equal((await rotear("POST", "/api/assinar", "{quebrado")).status, 400);
  assert.equal((await rotear("POST", "/api/verificar", "{}")).status, 400);
});
