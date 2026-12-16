#!/usr/bin/env python3
"""Gera assets/logo.svg, assets/print.png e assets/demo.gif do ARA 745.

Print e GIF desenhados com PIL: o envelope lacrado sobre a
escrivaninha de madeira — aba triangular, lacre de cera vermelha com
sinete e a carta do manifesto. No GIF, a cera desce, o sinete
pressiona e depois o lacre racha ao detectar a adulteração.
Determinístico, sem rede.
"""
import os

from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
ASSETS = os.path.join(RAIZ, "assets")
os.makedirs(ASSETS, exist_ok=True)

SERIF_B = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"
MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"


def fonte(caminho, tamanho):
    return ImageFont.truetype(caminho, tamanho)


LOGO = """<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
  <rect x="20" y="52" width="200" height="136" rx="8" fill="#f6ecd7" stroke="#cbb488" stroke-width="3"/>
  <polygon points="20,52 220,52 120,140" fill="#efe0c2" stroke="#cbb488" stroke-width="3"/>
  <circle cx="120" cy="138" r="44" fill="#a52a21" stroke="#7c1d16" stroke-width="5"/>
  <circle cx="120" cy="138" r="32" fill="none" stroke="#f7efdb" stroke-width="2.5"/>
  <text x="120" y="134" text-anchor="middle" font-family="Georgia,serif" font-size="17" font-weight="bold" fill="#f7efdb">ARA</text>
  <text x="120" y="158" text-anchor="middle" font-family="Georgia,serif" font-size="21" font-weight="bold" fill="#f7efdb">745</text>
</svg>
"""

ARQUIVOS = [
    ("dist/app.js", "5d2c63…", True),
    ("dist/estilo.css", "b207f4…", True),
    ("dist/index.html", "d7907b…", True),
    ("dist/logo.svg", "4bc67f…", True),
    ("MANIFESTO.txt", "56bf34…", True),
]


def desenhar(lacre=1.0, rompido=False):
    """lacre: 0..1 descida/pressão do sinete; rompido: racha desenhada."""
    img = Image.new("RGB", (1200, 750), (74, 53, 32))
    d = ImageDraw.Draw(img)
    for x in range(0, 1200, 220):
        d.rectangle([x + 110, 0, x + 220, 750], fill=(66, 48, 28))
        d.line([x, 0, x, 750], fill=(46, 32, 16), width=3)
    d.text((600, 44), "ASSINATURA DE ARTEFATOS", font=fonte(SERIF_B, 38),
           fill=(243, 229, 195), anchor="mm")
    d.text((600, 82), "ARA 745 — builds assinados e verificáveis, lacrados com cera e sinete",
           font=fonte(SERIF, 20), fill=(226, 207, 163), anchor="mm")
    # envelope
    d.rounded_rectangle([150, 150, 1050, 640], 10, fill=(246, 236, 215),
                        outline=(203, 180, 136), width=3)
    d.polygon([(150, 150), (1050, 150), (600, 400)], fill=(239, 224, 194),
              outline=(203, 180, 136))
    d.line([(150, 640), (520, 420)], fill=(203, 180, 136), width=2)
    d.line([(1050, 640), (680, 420)], fill=(203, 180, 136), width=2)
    # carta do manifesto (esquerda) e conferência (direita), abaixo da aba
    d.text((210, 452), "vitrine-exemplo 2.4.0", font=fonte(SERIF_B, 22), fill=(59, 42, 26))
    for i, (caminho, resumo, _) in enumerate(ARQUIVOS):
        y = 492 + i * 28
        cor = (165, 42, 33) if (rompido and caminho == "dist/app.js") else (59, 42, 26)
        d.text((210, y), caminho, font=fonte(MONO, 17), fill=cor)
        d.text((430, y), "sha256 " + resumo, font=fonte(MONO, 15), fill=(122, 92, 51))
    if rompido:
        d.text((990, 452), "LACRE ROMPIDO", font=fonte(SERIF_B, 24),
               fill=(165, 42, 33), anchor="ra")
        d.text((990, 492), "dist/app.js adulterado", font=fonte(SERIF, 19),
               fill=(165, 42, 33), anchor="ra")
        d.text((990, 524), "assinatura não bate", font=fonte(SERIF, 19),
               fill=(59, 42, 26), anchor="ra")
        d.text((990, 556), "com o conteúdo", font=fonte(SERIF, 19),
               fill=(59, 42, 26), anchor="ra")
    else:
        d.text((990, 452), "LACRE ÍNTEGRO", font=fonte(SERIF_B, 24),
               fill=(46, 107, 52), anchor="ra")
        d.text((990, 492), "5 arquivos conferem", font=fonte(SERIF, 19),
               fill=(59, 42, 26), anchor="ra")
        d.text((990, 524), "HMAC-SHA256 · chave local", font=fonte(SERIF, 19),
               fill=(59, 42, 26), anchor="ra")
    # lacre de cera (desce e achata conforme `lacre`)
    cx, cy = 600, int(300 + 78 * lacre)
    r = int(58 + 26 * lacre)
    if lacre > 0:
        # respingos de cera
        for dx, dy, rr in [(-r - 8, 18, 13), (r + 4, 26, 10), (-r + 16, r - 4, 9), (r - 20, -r + 8, 8)]:
            d.ellipse([cx + dx - rr, cy + dy - rr, cx + dx + rr, cy + dy + rr],
                      fill=(165, 42, 33))
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(165, 42, 33),
                  outline=(124, 29, 22), width=5)
        d.ellipse([cx - r + 16, cy - r + 16, cx + r - 16, cy + r - 16],
                  outline=(247, 239, 219), width=3)
        d.text((cx, cy - 20), "ARA", font=fonte(SERIF_B, 26),
               fill=(247, 239, 219), anchor="mm")
        d.text((cx, cy + 16), "745", font=fonte(SERIF_B, 32),
               fill=(247, 239, 219), anchor="mm")
        if rompido:
            d.line([(cx - 12, cy - r - 4), (cx + 16, cy + r + 4)],
                   fill=(74, 53, 32), width=9)
            d.line([(cx - 12, cy - r - 4), (cx - 40, cy - 6)],
                   fill=(74, 53, 32), width=5)
    d.text((600, 700), "127.0.0.1:7450 · local e privado · chave de exemplo pública e fictícia",
           font=fonte(SERIF, 17), fill=(226, 207, 163), anchor="mm")
    return img


def main():
    with open(os.path.join(ASSETS, "logo.svg"), "w", encoding="utf-8") as f:
        f.write(LOGO)
    desenhar(1.0, False).save(os.path.join(ASSETS, "print.png"))
    quadros = [desenhar(i / 5, False) for i in range(6)]
    quadros += [desenhar(1.0, False)] * 3
    quadros += [desenhar(1.0, True)] * 4
    quadros[0].save(os.path.join(ASSETS, "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=460, loop=0)
    print("assets do ARA 745 gerados: logo.svg, print.png, demo.gif")


if __name__ == "__main__":
    main()
