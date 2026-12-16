// CLI do ARA 745 · Assinatura de Artefatos:
// demo, assinar, verificar, grafico, serve, --version, --help.

import { readFileSync } from "node:fs";
import { assinar, verificar, validarEntrada, CHAVE_EXEMPLO } from "./assinatura.ts";
import { demoTexto } from "./demo.ts";
import { graficoSVG } from "./grafico.ts";
import { servir, PORTA_PADRAO } from "./servidor.ts";

const VERSAO = "1.0.0";

const AJUDA = `ARA 745 · Assinatura de Artefatos — lacre de cera e sinete no seu build
Assina um manifesto de hashes SHA-256 com HMAC-SHA256 e chave local;
verificar detecta arquivo adulterado, faltando ou extra. 100% local,
só stdlib do Node (crypto), zero dependências.

Uso:
  ara745 demo                                   assina, adultera e detecta (exemplo)
  ara745 assinar <artefato.json>                imprime o artefato assinado (JSON)
  ara745 assinar <artefato.json> --chave <chave>
  ara745 verificar <assinado.json>              confere só o lacre (exit 1 se rompido)
  ara745 verificar <assinado.json> --arquivos <artefato.json>
  ara745 grafico                                imprime o SVG do lacre
  ara745 serve [porta]                          envelope web em http://127.0.0.1:7450/
  ara745 --version                              versão
  ara745 --help                                 esta ajuda

A chave pode vir de --chave ou da variável ARA745_CHAVE. Sem nenhuma,
usa a chave pública de exemplo (fictícia — nunca use em produção:
quem tem a chave assina e verifica).

Formato do artefato (JSON):
  {"artefato":"meu-app","versao":"1.0.0","arquivos":[
    {"caminho":"dist/app.js","conteudo":"..."}]}

Nada sai da sua máquina: o servidor escuta só em 127.0.0.1.`;

function chaveDosArgs(args: string[]): string {
  const i = args.indexOf("--chave");
  if (i >= 0 && args[i + 1]) return args[i + 1];
  const igual = args.find((a) => a.startsWith("--chave="));
  if (igual) return igual.slice("--chave=".length);
  return process.env.ARA745_CHAVE || CHAVE_EXEMPLO;
}

function posicionais(args: string[]): string[] {
  const saida: string[] = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--chave" || args[i] === "--arquivos") { i++; continue; }
    if (args[i].startsWith("--")) continue;
    saida.push(args[i]);
  }
  return saida;
}

function lerJSON(caminho: string): unknown {
  return JSON.parse(readFileSync(caminho, "utf8"));
}

function main(): number {
  const args = process.argv.slice(2);
  const comando = args[0] ?? "--help";
  try {
    switch (comando) {
      case "demo":
        console.log(`ARA 745 · Assinatura de Artefatos — lacratura de demonstração`);
        process.stdout.write(demoTexto());
        return 0;
      case "assinar": {
        const [caminho] = posicionais(args.slice(1));
        if (!caminho) { console.error("uso: ara745 assinar <artefato.json> [--chave <chave>]"); return 1; }
        const assinado = assinar(lerJSON(caminho), chaveDosArgs(args));
        console.log(JSON.stringify(assinado, null, 2));
        return 0;
      }
      case "verificar": {
        const [caminho] = posicionais(args.slice(1));
        if (!caminho) {
          console.error("uso: ara745 verificar <assinado.json> [--arquivos <artefato.json>] [--chave <chave>]");
          return 1;
        }
        const i = args.indexOf("--arquivos");
        const arquivos = i >= 0 && args[i + 1]
          ? validarEntrada(lerJSON(args[i + 1])).arquivos
          : undefined;
        const v = verificar(lerJSON(caminho), chaveDosArgs(args), arquivos);
        console.log(JSON.stringify(v, null, 2));
        return v.valido ? 0 : 1;
      }
      case "grafico":
        process.stdout.write(graficoSVG());
        return 0;
      case "serve": {
        const porta = Number(args[1]) || PORTA_PADRAO;
        servir(porta);
        return 0;
      }
      case "--version": case "-V": case "version":
        console.log(`ara745 ${VERSAO}`);
        return 0;
      case "--help": case "-h": case "help":
        console.log(AJUDA);
        return 0;
      default:
        console.error(`comando desconhecido: ${comando}\n\n${AJUDA}`);
        return 1;
    }
  } catch (e) {
    console.error(e instanceof Error ? e.message : String(e));
    return 1;
  }
}

const codigo = main();
if ((process.argv[2] ?? "") !== "serve") {
  process.exit(codigo);
}
