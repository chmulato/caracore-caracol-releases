# caracore-caracol-releases — Caracol Lab - Ensino e Aprendizagem

**Objetivo:** vitrine pública e documentação da escola Caracol Lab e dos seus cinco produtos: Minerador 4.0, BioReator 4.0 / Reactur 4.0, Reino OIDC, Circuito Ferradura e A Rebeldia da Mecatrônica.

Publicação: [caracol.caracore.com.br](https://caracol.caracore.com.br/) · conteúdo estático em `docs/` (GitHub Pages).

Titularidade: Cara Core Informática — códigos-fonte privados, acesso 100% gratuito para educação.

## O que é este repositório

| Aqui (vitrine) | Nas oficinas dos produtos |
|----------------|---------------------------|
| HTML, CSS, wiki | Código, testes, build |
| Comercial, conceitual e educacional | Engenharia de cada ferramenta |

A vitrine **não** distribui pacote por download público avulso — explica a escola e canaliza pedidos via [licença](docs/licenca-uso.html) e [contato](docs/canal-feedback.html).

## Os cinco produtos

| Ferramenta | Wiki da escola | Loja dedicada |
|------------|----------------|---------------|
| Minerador 4.0 | [wiki/projeto-minerador.html](docs/wiki/projeto-minerador.html) | [ete.caracore.com.br](https://ete.caracore.com.br/) |
| BioReator 4.0 / Reactur 4.0 | [wiki/projeto-bioreator.html](docs/wiki/projeto-bioreator.html) · [apresentação técnica](docs/wiki/bioreator-tecnico.html) | [ru.caracore.com.br](https://ru.caracore.com.br/) |
| Reino OIDC | [wiki/projeto-reino.html](docs/wiki/projeto-reino.html) | [oidc.caracore.com.br](https://oidc.caracore.com.br/) |
| Circuito Ferradura | [wiki/projeto-python.html](docs/wiki/projeto-python.html) · [roteiro pedagógico](docs/wiki/circuito/roteiro-pedagogico.html) | [circuito.caracore.com.br](https://circuito.caracore.com.br/) |
| A Rebeldia da Mecatrônica | [wiki/projeto-rebeldia.html](docs/wiki/projeto-rebeldia.html) | [eng.caracore.com.br](https://eng.caracore.com.br/) |

## Onde ir

| Público | Página |
|---------|--------|
| Visitante / estudante | [Início](docs/index.html) · [Produto](docs/produto.html) · [Serviços](docs/servicos.html) |
| Técnico | [Wiki](docs/wiki/index.html) · [Apresentação técnica](docs/apresentacao-tecnica.html) |
| Manutenção deste site | [loja-memoria.txt](docs/assets/inc/loja-memoria.txt) |

## Manutenção

```bash
python scripts/sync_store_shell.py   # cabeçalho e rodapé: as 10 páginas de docs/*.html e docs/wiki/index.html
```

Fragmentos modelo que restam: `docs/assets/inc/store-nav.html` e `docs/assets/inc/store-footer.html`. Os dois espelhos do wiki (`docs/wiki/assets/inc/wiki-nav.html` e `docs/wiki/assets/inc/wiki-footer.html`) saíram do repositório em 22/12/2026: nenhuma página, script, service worker ou manifest os carregava — o markup vive nas funções `wiki_header` e `wiki_footer` do gerador — e eles seguiam bloqueados no `robots.txt` e fora do `sitemap.xml`. A pasta `docs/wiki/assets/inc/` ficou vazia e também saiu.

**Contato:** suporte@caracore.com.br
