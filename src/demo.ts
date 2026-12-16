// Demonstração determinística: assina o artefato de exemplo com a
// chave local de exemplo, verifica íntegro, adultera um arquivo e
// mostra o lacre rompido; por fim tenta a chave errada.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import {
  assinar, verificar, validarEntrada, CHAVE_EXEMPLO,
  type ArtefatoAssinado, type Verificacao,
} from "./assinatura.ts";

const aqui = dirname(fileURLToPath(import.meta.url));

export function artefatoDemo() {
  const texto = readFileSync(join(aqui, "..", "exemplo", "artefato.json"), "utf8");
  return validarEntrada(JSON.parse(texto));
}

export interface ResultadoDemo {
  assinado: ArtefatoAssinado;
  integro: Verificacao;
  adulterado: Verificacao;
  chaveErrada: Verificacao;
}

export function rodarDemo(): ResultadoDemo {
  const entrada = artefatoDemo();
  const assinado = assinar(entrada, CHAVE_EXEMPLO);
  const integro = verificar(assinado, CHAVE_EXEMPLO, entrada.arquivos);
  const arquivosMexidos = entrada.arquivos.map((a) =>
    a.caminho === "dist/app.js"
      ? { ...a, conteudo: a.conteudo + "// código injetado depois do build\n" }
      : a,
  );
  const adulterado = verificar(assinado, CHAVE_EXEMPLO, arquivosMexidos);
  const chaveErrada = verificar(assinado, "chave-que-nao-e-a-de-exemplo", entrada.arquivos);
  return { assinado, integro, adulterado, chaveErrada };
}

export function demoTexto(): string {
  const { assinado, integro, adulterado, chaveErrada } = rodarDemo();
  const linhas: string[] = [];
  linhas.push(
    `Envelope lacrado: ${assinado.manifesto.artefato} ${assinado.manifesto.versao} ` +
    `(${assinado.manifesto.arquivos.length} arquivos, ${assinado.algoritmo}, chave ${assinado.chave_id})`,
  );
  for (const a of assinado.manifesto.arquivos) {
    linhas.push(`  ${a.caminho} — sha256 ${a.sha256.slice(0, 16)}… (${a.tamanho} bytes)`);
  }
  linhas.push(`Hash do manifesto: ${assinado.hash_manifesto}`);
  linhas.push(`Assinatura HMAC:   ${assinado.assinatura}`);
  linhas.push(`1) verificação íntegra: ${integro.veredito} (${integro.integros.length} arquivos conferem)`);
  linhas.push(
    `2) depois de adulterar dist/app.js: ${adulterado.veredito} ` +
    `(adulterados: ${adulterado.adulterados.join(", ")})`,
  );
  linhas.push(`3) com a chave errada: ${chaveErrada.veredito}`);
  linhas.push("Chave de exemplo pública e fictícia — em uso real, guarde a sua fora do repositório.");
  return linhas.join("\n") + "\n";
}

export function demoJSON() {
  const { assinado, integro, adulterado, chaveErrada } = rodarDemo();
  return { assinado, verificacoes: { integro, adulterado, chave_errada: chaveErrada } };
}
