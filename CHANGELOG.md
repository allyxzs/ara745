# Changelog

## 1.0.0 — 2026-12-16

- Lançamento inicial do ARA 745 · Assinatura de Artefatos (família
  7xx, Engenharia & Qualidade).
- Manifesto de hashes SHA-256 por arquivo (caminho, hash, tamanho),
  JSON canônico com chaves ordenadas e assinatura HMAC-SHA256 com
  chave local (crypto da stdlib do Node, zero dependências), com
  `chave_id` público derivado da chave — nunca a chave em si.
- Verificação em tempo constante (`timingSafeEqual`): assinatura,
  hash do manifesto e, opcionalmente, arquivo a arquivo — adulterado,
  faltando e extra são apontados pelo nome.
- CLI: `demo`, `assinar <artefato.json> [--chave]`,
  `verificar <assinado.json> [--arquivos <artefato.json>] [--chave]`
  (exit 1 com lacre rompido), `grafico`, `serve`, `--version`,
  `--help`. Chave via `--chave` ou `ARA745_CHAVE`; sem nenhuma, a
  chave pública de exemplo (fictícia).
- Interface web-objeto: envelope lacrado sobre a escrivaninha, aba
  triangular e lacre de cera vermelha com sinete que racha ao
  detectar adulteração, em http://127.0.0.1:7450/ (HTML/CSS/JS
  inline, sem CDN).
- API JSON local: `GET /api/health`, `GET /api/demo`,
  `POST /api/assinar`, `POST /api/verificar`.
- `assets/grafico.svg` gerado pelo próprio código, determinístico.
