// Gráfico SVG determinístico: o envelope com o lacre e as barras da
// verificação da demo (íntegros × adulterado).

import { rodarDemo } from "./demo.ts";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function graficoSVG(): string {
  const { assinado, integro, adulterado } = rodarDemo();
  const linhas: Array<[string, number, string]> = [
    ["arquivos no manifesto", assinado.manifesto.arquivos.length, "#7a5c33"],
    ["íntegros na verificação", integro.integros.length, "#2e6b34"],
    ["adulterados detectados", adulterado.adulterados.length, "#a52a21"],
  ];
  const maior = Math.max(1, ...linhas.map((l) => l[1]));
  const barras = linhas.map(([rotulo, valor, cor], i) => {
    const y = 150 + i * 58;
    const largura = Math.max(4, Math.round((valor / maior) * 380));
    return `<text x="48" y="${y + 21}" font-family="Georgia,serif" font-size="17" fill="#3b2a1a">${esc(rotulo)}</text>` +
      `<rect x="320" y="${y}" width="${largura}" height="30" fill="${cor}" stroke="#3b2a1a" stroke-width="1.5"/>` +
      `<text x="${332 + largura}" y="${y + 21}" font-family="Georgia,serif" font-size="18" font-weight="bold" fill="#3b2a1a">${valor}</text>`;
  }).join("\n");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="400" viewBox="0 0 820 400">
<rect width="820" height="400" fill="#f6ecd7"/>
<rect x="14" y="14" width="792" height="372" fill="none" stroke="#a98d5f" stroke-width="3"/>
<text x="48" y="64" font-family="Georgia,serif" font-size="26" font-weight="bold" fill="#3b2a1a">Lacre de cera — ${esc(assinado.manifesto.artefato)} ${esc(assinado.manifesto.versao)}</text>
<text x="48" y="94" font-family="Georgia,serif" font-size="16" fill="#6b543a">manifesto de hashes assinado com HMAC-SHA256 · chave ${esc(assinado.chave_id)}</text>
${barras}
<circle cx="712" cy="322" r="46" fill="#a52a21" stroke="#7c1d16" stroke-width="4"/>
<circle cx="712" cy="322" r="34" fill="none" stroke="#f3d9c8" stroke-width="2"/>
<text x="712" y="332" text-anchor="middle" font-family="Georgia,serif" font-size="24" font-weight="bold" fill="#f7efdb">745</text>
</svg>
`;
}
