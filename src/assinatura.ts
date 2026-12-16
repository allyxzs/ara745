// Núcleo do lacre: manifesto de hashes SHA-256 assinado com
// HMAC-SHA256 e chave local (crypto da stdlib do Node, zero
// dependências). Verificar detecta arquivo adulterado, faltando ou
// extra, e assinatura feita com outra chave. Tudo local e
// determinístico: mesma entrada e mesma chave, mesmo lacre.

import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const DATA_REFERENCIA = "2026-12-16T00:00:00Z";
export const CHAVE_EXEMPLO = "chave-local-de-exemplo-ara745";

export interface ArquivoEntrada {
  caminho: string;
  conteudo: string;
}

export interface ArtefatoEntrada {
  artefato: string;
  versao: string;
  arquivos: ArquivoEntrada[];
}

export interface ArquivoManifesto {
  caminho: string;
  sha256: string;
  tamanho: number;
}

export interface Manifesto {
  artefato: string;
  versao: string;
  arquivos: ArquivoManifesto[];
}

export interface ArtefatoAssinado {
  manifesto: Manifesto;
  algoritmo: "HMAC-SHA256";
  hash_manifesto: string;
  assinatura: string;
  assinado_em: string;
  chave_id: string;
}

export interface Verificacao {
  valido: boolean;
  assinatura_confere: boolean;
  hash_confere: boolean;
  integros: string[];
  adulterados: string[];
  faltando: string[];
  extras: string[];
  veredito: string;
}

export function sha256(texto: string): string {
  return createHash("sha256").update(texto, "utf8").digest("hex");
}

/** Impressão digital pública da chave (nunca a chave em si). */
export function chaveId(chave: string): string {
  return sha256(`ara745:${chave}`).slice(0, 12);
}

/** JSON canônico: chaves ordenadas em todos os níveis. */
export function canonico(valor: unknown): string {
  if (valor === null || typeof valor !== "object") {
    return JSON.stringify(valor) ?? "null";
  }
  if (Array.isArray(valor)) {
    return `[${valor.map(canonico).join(",")}]`;
  }
  const entradas = Object.entries(valor as Record<string, unknown>)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([k, v]) => `${JSON.stringify(k)}:${canonico(v)}`);
  return `{${entradas.join(",")}}`;
}

export function validarEntrada(entrada: unknown): ArtefatoEntrada {
  const e = entrada as Partial<ArtefatoEntrada> | null;
  if (!e || typeof e !== "object") throw new Error("artefato não é um objeto JSON");
  if (!e.artefato || typeof e.artefato !== "string") throw new Error('artefato sem "artefato"');
  if (!Array.isArray(e.arquivos) || e.arquivos.length === 0) {
    throw new Error('artefato sem lista "arquivos" (ou vazia)');
  }
  const vistos = new Set<string>();
  for (const a of e.arquivos) {
    if (!a || typeof a.caminho !== "string" || typeof a.conteudo !== "string") {
      throw new Error('cada arquivo precisa de "caminho" e "conteudo" (texto)');
    }
    if (vistos.has(a.caminho)) throw new Error(`arquivo duplicado: ${a.caminho}`);
    vistos.add(a.caminho);
  }
  return {
    artefato: e.artefato,
    versao: typeof e.versao === "string" ? e.versao : "0.0.0",
    arquivos: e.arquivos,
  };
}

export function montarManifesto(entrada: ArtefatoEntrada): Manifesto {
  const arquivos = entrada.arquivos
    .map((a) => ({
      caminho: a.caminho,
      sha256: sha256(a.conteudo),
      tamanho: Buffer.byteLength(a.conteudo, "utf8"),
    }))
    .sort((a, b) => (a.caminho < b.caminho ? -1 : 1));
  return { artefato: entrada.artefato, versao: entrada.versao, arquivos };
}

export function assinar(
  entradaBruta: unknown,
  chave: string,
  assinadoEm: string = DATA_REFERENCIA,
): ArtefatoAssinado {
  if (!chave) throw new Error("chave de assinatura vazia");
  const manifesto = montarManifesto(validarEntrada(entradaBruta));
  const hashManifesto = sha256(canonico(manifesto));
  const assinatura = createHmac("sha256", chave)
    .update(`ara745\n${assinadoEm}\n${hashManifesto}`, "utf8")
    .digest("hex");
  return {
    manifesto,
    algoritmo: "HMAC-SHA256",
    hash_manifesto: hashManifesto,
    assinatura,
    assinado_em: assinadoEm,
    chave_id: chaveId(chave),
  };
}

function iguaisHex(a: string, b: string): boolean {
  const ba = Buffer.from(a, "hex");
  const bb = Buffer.from(b, "hex");
  return ba.length === bb.length && ba.length > 0 && timingSafeEqual(ba, bb);
}

/**
 * Verifica o lacre. Se `arquivosAtuais` for dado, confere arquivo a
 * arquivo contra o manifesto assinado (adulterado/faltando/extra).
 */
export function verificar(
  assinadoBruto: unknown,
  chave: string,
  arquivosAtuais?: ArquivoEntrada[],
): Verificacao {
  const a = assinadoBruto as Partial<ArtefatoAssinado> | null;
  if (!a || typeof a !== "object" || !a.manifesto || !a.assinatura || !a.hash_manifesto) {
    throw new Error("artefato assinado incompleto (manifesto, hash_manifesto, assinatura)");
  }
  const hashRecalculado = sha256(canonico(a.manifesto));
  const hashConfere = iguaisHex(hashRecalculado, a.hash_manifesto);
  const assinaturaEsperada = createHmac("sha256", chave)
    .update(`ara745\n${a.assinado_em ?? DATA_REFERENCIA}\n${a.hash_manifesto}`, "utf8")
    .digest("hex");
  const assinaturaConfere = iguaisHex(assinaturaEsperada, a.assinatura);

  const integros: string[] = [];
  const adulterados: string[] = [];
  const faltando: string[] = [];
  const extras: string[] = [];
  if (arquivosAtuais) {
    const atuais = new Map(arquivosAtuais.map((f) => [f.caminho, f.conteudo]));
    for (const item of a.manifesto.arquivos) {
      const conteudo = atuais.get(item.caminho);
      if (conteudo === undefined) {
        faltando.push(item.caminho);
      } else if (sha256(conteudo) !== item.sha256) {
        adulterados.push(item.caminho);
      } else {
        integros.push(item.caminho);
      }
      atuais.delete(item.caminho);
    }
    extras.push(...[...atuais.keys()].sort());
  }

  const valido =
    hashConfere && assinaturaConfere &&
    adulterados.length === 0 && faltando.length === 0 && extras.length === 0;
  const veredito = valido
    ? "lacre íntegro — artefato autêntico"
    : !assinaturaConfere
      ? "lacre rompido — assinatura não confere (chave errada ou manifesto trocado)"
      : !hashConfere
        ? "lacre rompido — manifesto adulterado depois da assinatura"
        : "lacre rompido — conteúdo diverge do manifesto assinado";
  return {
    valido,
    assinatura_confere: assinaturaConfere,
    hash_confere: hashConfere,
    integros,
    adulterados,
    faltando,
    extras,
    veredito,
  };
}
