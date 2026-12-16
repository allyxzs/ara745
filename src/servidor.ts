// Servidor web local (só 127.0.0.1): health, demo, assinar, verificar.

import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { assinar, verificar, CHAVE_EXEMPLO } from "./assinatura.ts";
import { demoJSON } from "./demo.ts";
import { pagina } from "./pagina.ts";

export const PORTA_PADRAO = 7450;

function responder(res: ServerResponse, status: number, tipo: string, corpo: string) {
  res.writeHead(status, { "Content-Type": tipo, "Content-Length": Buffer.byteLength(corpo) });
  res.end(corpo);
}

function json(res: ServerResponse, status: number, valor: unknown) {
  responder(res, status, "application/json; charset=utf-8", JSON.stringify(valor));
}

async function lerCorpo(req: IncomingMessage): Promise<string> {
  const partes: Buffer[] = [];
  let total = 0;
  for await (const parte of req) {
    total += (parte as Buffer).length;
    if (total > 1_048_576) throw new Error("corpo grande demais");
    partes.push(parte as Buffer);
  }
  return Buffer.concat(partes).toString("utf8");
}

/** Roteador testável sem socket de verdade (req/res mínimos). */
export async function rotear(
  metodo: string,
  caminho: string,
  corpoTexto: string,
): Promise<{ status: number; tipo: string; corpo: string }> {
  const rota = caminho.split("?")[0];
  const saida = (status: number, valor: unknown) => ({
    status, tipo: "application/json; charset=utf-8", corpo: JSON.stringify(valor),
  });
  try {
    if (metodo === "GET" && rota === "/") {
      return { status: 200, tipo: "text/html; charset=utf-8", corpo: pagina() };
    }
    if (metodo === "GET" && rota === "/api/health") {
      return saida(200, { ok: true, agente: "ara745", porta: PORTA_PADRAO });
    }
    if (metodo === "GET" && rota === "/api/demo") {
      return saida(200, demoJSON());
    }
    if (metodo === "POST" && rota === "/api/assinar") {
      const corpo = JSON.parse(corpoTexto || "{}");
      const artefato = corpo.artefato ?? corpo;
      const chave = typeof corpo.chave === "string" && corpo.chave ? corpo.chave : CHAVE_EXEMPLO;
      return saida(200, assinar(artefato, chave));
    }
    if (metodo === "POST" && rota === "/api/verificar") {
      const corpo = JSON.parse(corpoTexto || "{}");
      if (!corpo.assinado) return saida(400, { erro: 'envie {"assinado": {...}, "chave": "...", "arquivos": [...]}' });
      const chave = typeof corpo.chave === "string" && corpo.chave ? corpo.chave : CHAVE_EXEMPLO;
      return saida(200, verificar(corpo.assinado, chave, corpo.arquivos));
    }
    if (["/", "/api/health", "/api/demo", "/api/assinar", "/api/verificar"].includes(rota)) {
      return saida(405, { erro: "método não permitido nesta rota" });
    }
    return saida(404, { erro: "rota não encontrada" });
  } catch (e) {
    return saida(400, { erro: e instanceof Error ? e.message : String(e) });
  }
}

export function servir(porta: number = PORTA_PADRAO) {
  const servidor = createServer(async (req, res) => {
    try {
      const corpo = req.method === "POST" ? await lerCorpo(req) : "";
      const r = await rotear(req.method ?? "GET", req.url ?? "/", corpo);
      responder(res, r.status, r.tipo, r.corpo);
    } catch (e) {
      json(res, 400, { erro: e instanceof Error ? e.message : String(e) });
    }
  });
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 745 · Assinatura de Artefatos — envelope em http://127.0.0.1:${porta}/ (Ctrl+C para fechar)`);
  });
  return servidor;
}
