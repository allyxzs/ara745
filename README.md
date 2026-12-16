# ARA 745 — Assinatura de Artefatos

![demo](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="logo ARA 745">

**Builds assinados e verificáveis — o lacre de cera e o sinete sobre o envelope do seu artefato: se alguém mexer num arquivo depois do build, o lacre racha e aponta o culpado pelo nome.**

O ARA 745 monta um **manifesto de hashes SHA-256** (caminho, hash e tamanho de cada arquivo, em JSON canônico com chaves ordenadas) e assina o conjunto com **HMAC-SHA256 e uma chave local** — só `crypto` da stdlib do Node, zero dependências. Verificar confere a assinatura em tempo constante, o hash do manifesto e, se você entregar os arquivos atuais, **arquivo a arquivo**: adulterado, faltando ou extra aparecem pelo nome. Tudo local e determinístico: mesma entrada e mesma chave, mesmo lacre.

> 🔑 **Sobre a chave:** HMAC é assinatura simétrica — quem tem a chave assina *e* verifica. Guarde a sua fora do repositório (variável `ARA745_CHAVE` ou `--chave`). A chave embutida de exemplo é **pública e fictícia**, só para a demonstração funcionar de primeira; nunca assine nada real com ela. O artefato assinado carrega só um `chave_id` (impressão digital pública), nunca a chave.

![print do envelope lacrado](assets/print.png)

## O que ele detecta

| Situação | Veredito |
|---|---|
| tudo confere | `lacre íntegro — artefato autêntico` |
| arquivo alterado, faltando ou extra | `lacre rompido — conteúdo diverge do manifesto assinado` (+ nomes) |
| manifesto editado depois de assinar | `lacre rompido — manifesto adulterado depois da assinatura` |
| chave errada / assinatura trocada | `lacre rompido — assinatura não confere` |

## Exemplo real (demo)

`./bin/ara745 demo` lacra o artefato fictício `exemplo/artefato.json` (`vitrine-exemplo 2.4.0`, 5 arquivos) com a chave de exemplo, adultera `dist/app.js` e tenta a chave errada:

```text
Envelope lacrado: vitrine-exemplo 2.4.0 (5 arquivos, HMAC-SHA256, chave dc916500c86f)
  MANIFESTO.txt — sha256 56bf3467f937624c… (54 bytes)
  dist/app.js — sha256 5d2c63bda653da44… (38 bytes)
  dist/estilo.css — sha256 b207f4cc3ba74949… (45 bytes)
  dist/index.html — sha256 d7907b26b84c02d4… (46 bytes)
  dist/logo.svg — sha256 4bc67fb686f88d5f… (63 bytes)
Hash do manifesto: f6c67c1a7d82ab04b4419618aa65c9cd984317aac77aa0a7e7cce45f9faee010
Assinatura HMAC:   1ced07958fe6ae0fcac03941f95e7ff96a2002fe075fa8c8dec01f8c8b855658
1) verificação íntegra: lacre íntegro — artefato autêntico (5 arquivos conferem)
2) depois de adulterar dist/app.js: lacre rompido — conteúdo diverge do manifesto assinado (adulterados: dist/app.js)
3) com a chave errada: lacre rompido — assinatura não confere (chave errada ou manifesto trocado)
```

![gráfico do lacre](assets/grafico.svg)

## Como rodar (CLI)

Requer Node 22+ (type stripping nativo, sem build e sem dependências).

```bash
./bin/ara745 demo                                            # assina, adultera e detecta
./bin/ara745 assinar exemplo/artefato.json                   # artefato assinado em JSON
ARA745_CHAVE=minha-chave ./bin/ara745 assinar meu-build.json > assinado.json
./bin/ara745 verificar exemplo/artefato-assinado.json --arquivos exemplo/artefato.json
./bin/ara745 verificar assinado.json --chave minha-chave     # exit 1 se o lacre estiver rompido
./bin/ara745 grafico > assets/grafico.svg                    # regenera o gráfico (determinístico)
./bin/ara745 serve                                           # envelope web local
./bin/ara745 --version
```

Formato do artefato:

```json
{"artefato": "meu-app", "versao": "1.0.0", "arquivos": [
  {"caminho": "dist/app.js", "conteudo": "…"}]}
```

## Interface web

`./bin/ara745 serve` abre o **envelope lacrado sobre a escrivaninha** em <http://127.0.0.1:7450>: aba triangular, lacre de cera vermelha com o sinete 745 e a carta do manifesto. Lacre, depois clique em “Adulterar um arquivo…” e veja a cera rachar na conferência.

API JSON (só localhost):

- `GET /api/health` → `{"ok":true,"agente":"ara745","porta":7450}`
- `GET /api/demo` → artefato assinado + as três verificações da demo
- `POST /api/assinar` com `{"artefato": {...}, "chave": "..."}` → artefato assinado
- `POST /api/verificar` com `{"assinado": {...}, "chave": "...", "arquivos": [...]}` → veredito

## Testes

```bash
make test    # node --test (núcleo HMAC, adulteração, demo, gráfico, servidor)
make check   # testes + gráfico byte a byte + demo + verificação do exemplo
```

## Privacidade

Tudo roda localmente: sem rede externa, sem CDN, sem telemetria, sem dependências além da stdlib do Node. O servidor escuta só em `127.0.0.1:7450`. Nem o artefato nem a sua chave saem da sua máquina — e a chave nunca é escrita no artefato assinado.

## Licença

MIT © 2026 allyxzs. Família ARA 7xx — Engenharia & Qualidade.
