.PHONY: build test demo assinar verificar grafico serve assets check clean

build:
	./bin/ara745 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara745 demo

assinar:
	./bin/ara745 assinar exemplo/artefato.json

verificar:
	./bin/ara745 verificar exemplo/artefato-assinado.json --arquivos exemplo/artefato.json

grafico:
	./bin/ara745 grafico > assets/grafico.svg

serve:
	./bin/ara745 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara745 grafico > /tmp/ara745-grafico-check.svg
	diff assets/grafico.svg /tmp/ara745-grafico-check.svg
	./bin/ara745 demo > /dev/null
	./bin/ara745 verificar exemplo/artefato-assinado.json --arquivos exemplo/artefato.json > /dev/null

clean:
	rm -rf node_modules dist
