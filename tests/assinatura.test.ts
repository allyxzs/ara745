import { test } from "node:test";
import assert from "node:assert/strict";
import {
  assinar, verificar, canonico, sha256, chaveId, CHAVE_EXEMPLO,
} from "../src/assinatura.ts";
import { artefatoDemo, rodarDemo } from "../src/demo.ts";
import { graficoSVG } from "../src/grafico.ts";

test("sha256 e JSON canônico são os esperados", () => {
  assert.equal(
    sha256("abc"),
    "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
  );
  assert.equal(canonico({ b: 1, a: { d: [2], c: "x" } }), '{"a":{"c":"x","d":[2]},"b":1}');
  assert.equal(chaveId(CHAVE_EXEMPLO).length, 12);
});

test("assinar é determinístico e o manifesto vem ordenado", () => {
  const entrada = artefatoDemo();
  const a1 = assinar(entrada, CHAVE_EXEMPLO);
  const a2 = assinar(entrada, CHAVE_EXEMPLO);
  assert.deepEqual(a1, a2);
  assert.equal(a1.algoritmo, "HMAC-SHA256");
  assert.equal(a1.manifesto.arquivos.length, 5);
  const caminhos = a1.manifesto.arquivos.map((a) => a.caminho);
  assert.deepEqual(caminhos, [...caminhos].sort());
  assert.ok(!JSON.stringify(a1).includes(CHAVE_EXEMPLO), "a chave não pode vazar no assinado");
});

test("verificação íntegra passa arquivo a arquivo", () => {
  const { assinado, integro } = rodarDemo();
  assert.equal(integro.valido, true);
  assert.equal(integro.integros.length, 5);
  assert.deepEqual(integro.adulterados, []);
  assert.equal(verificar(assinado, CHAVE_EXEMPLO).valido, true);
});

test("adulteração, falta e extra são detectados pelo nome", () => {
  const entrada = artefatoDemo();
  const assinado = assinar(entrada, CHAVE_EXEMPLO);
  const mexidos = entrada.arquivos
    .filter((a) => a.caminho !== "dist/logo.svg")
    .map((a) => a.caminho === "dist/app.js" ? { ...a, conteudo: a.conteudo + "x" } : a);
  mexidos.push({ caminho: "dist/injetado.js", conteudo: "malware de exemplo" });
  const v = verificar(assinado, CHAVE_EXEMPLO, mexidos);
  assert.equal(v.valido, false);
  assert.deepEqual(v.adulterados, ["dist/app.js"]);
  assert.deepEqual(v.faltando, ["dist/logo.svg"]);
  assert.deepEqual(v.extras, ["dist/injetado.js"]);
  assert.equal(v.assinatura_confere, true);
});

test("chave errada e manifesto trocado rompem o lacre", () => {
  const { assinado, chaveErrada } = rodarDemo();
  assert.equal(chaveErrada.valido, false);
  assert.equal(chaveErrada.assinatura_confere, false);
  const trocado = structuredClone(assinado);
  trocado.manifesto.versao = "9.9.9";
  const v = verificar(trocado, CHAVE_EXEMPLO);
  assert.equal(v.valido, false);
  assert.equal(v.hash_confere, false);
});

test("entrada inválida é recusada", () => {
  assert.throws(() => assinar({}, CHAVE_EXEMPLO));
  assert.throws(() => assinar({ artefato: "x", arquivos: [] }, CHAVE_EXEMPLO));
  assert.throws(() => assinar(
    { artefato: "x", arquivos: [
      { caminho: "a", conteudo: "1" }, { caminho: "a", conteudo: "2" }] },
    CHAVE_EXEMPLO,
  ));
  assert.throws(() => assinar(artefatoDemo(), ""));
  assert.throws(() => verificar({}, CHAVE_EXEMPLO));
});

test("demo e gráfico são determinísticos", () => {
  const d1 = rodarDemo();
  const d2 = rodarDemo();
  assert.deepEqual(d1.assinado, d2.assinado);
  assert.deepEqual(d1.adulterado.adulterados, ["dist/app.js"]);
  const g = graficoSVG();
  assert.equal(g, graficoSVG());
  assert.ok(g.includes("Lacre de cera"));
});
