# Plano — ecosistema de imagens da loja Caracol Lab

**Casa:** `chmulato/caracore-caracol-releases` · ponta medida `81657bb` (HEAD == `origin/master`, 0 atrás, 0 à frente, árvore limpa)
**Superfície publicada:** Pages `legacy`, fonte `master:/docs` → **push publica na hora**. Arquivo nesta raiz não é servido (`GUARDRAILS.md` = 404 no ar, medido 20/12).
**Data da medição:** 20/12/2026 · **Estado:** plano aprovado pendente — **nenhum arquivo de site ou imagem foi tocado.**

Este documento não é só sobre o livro. É o caminho repetível para toda imagem nova que entrar na loja, com a Rebeldia da Mecatrônica como primeiro lote de prova.

---

## 1. O que a loja é hoje (medido, não chutado)

| Item | Medido |
|---|---|
| Imagens rastreadas no git | **45** |
| Imagens referenciadas por alguma página | **40** |
| Órfãs (publicadas, ninguém aponta) | **5** = `03_cloud_deployment` 145.340 B · `06_enterprise_integration` 175.970 B · `08_community` 178.204 B · `09_docker_deployment` 189.006 B · `bioreator-4-0-galeria` 65.444 B → **753.964 B** |
| Peso total de mídia | **4.290.287 B** em `docs/assets/img` (42 arquivos) + `docs/wiki/assets/img` |
| Páginas HTML varridas pelo portão | 20 |
| Páginas que usam `srcset` | **2** (`index.html` com 9 tags, `galeria.html` com 6) — as outras 18 servem arquivo único |
| Páginas com SVG inline | `index.html` 8 · `galeria.html` 2 · `produto.html` 0 |
| Carrega antes da dobra (home) | **4 `<img>` = 43 KB**; as outras 12 são `lazy` = 937 KB sob demanda |
| `og:image` | **as 20 páginas com social (40 ocorrências: `og:image` + `twitter:image`) apontam para o MESMO `og-wiki-1200x630.png`** → zero imagem social própria por produto ou página |
| `decoding="async"` | presente em só **2** arquivos |
| Portão da loja | `python scripts/validar_loja.py` → **0 falhas / OK**, com **15 avisos** (4 deles: «imagem opta») |
| Cargas externas | **0** — offline-First é regra e o portão falha se nascer |
| Mestre de imagem no repo | **não existe**. Nenhum repo da matriz tem pasta de mestres; `docs/_galeria-orig` **não existe** (correção: eu tinha grafado 12 PNGs ali — nunca esteve no disco nem no git). Todo binário hoje está dentro de `docs/`, ou seja **toda imagem publicada é a versão final otimizada** |
| Esteira da loja | só `readme-encoding-check.yml` (push/PR) — **não roda `validar_loja.py`** |
| PWA da loja | `docs/sw.js` pré-carrega **3 arquivos** (logo, CSS e JS do Gasparzinho). Imagem não entra no precache → **arte nova não pede revisão de SW** |

### 1.1 Réguas de formato que a loja já pratica

| Família | Desktop | Mobile | Exemplo real | Peso típico |
|---|---|---|---|---|
| Retrato de personagem (carrossel da home) | `1536x1024` webp | `-mobile` `800x533` webp | `personagem-lady-oauth.webp` | 96.892 B (mobile) |
| Cena da galeria | `1672x941` webp **ou** png | `-mobile` `800x450` webp | `01_oidc_flow.png` 52.463 B | 50–189 KB |
| Arte de produto (cartão) | `1200x800` webp | — | `circuito-arte-curso.webp` 112.446 B | ~112 KB |
| Arte de simulador | `1200x575` webp | — | `minerador-simulador-terras-raras.webp` 58.898 B | ~59 KB |
| Social / og | `1200x630` png | — | `og-wiki-1200x630.png` 40.837 B | ~41 KB |
| Marca | SVG | — | `caracol-lab-logo.svg` 460 B | < 1 KB |

**Convenção viva:** par `<nome>.webp` + `<nome>-mobile.webp`, referenciado por `srcset="<nome>-mobile.webp 800w, <nome>.webp 1536w"`, `sizes="(max-width: 767px) 92vw, 42vw"`, `width="800" height="533"`, `loading="lazy"`, `decoding="async"`, `alt` real, e na galeria `onclick="openModal('<arquivo>')"` + `role="button" tabindex="0"` + handler de teclado.

---

## 2. As 6 regras que qualquer imagem nova tem de cumprir

R1. **Nenhuma imagem entra órfã.** Se nasce em `docs/assets/img/`, o mesmo commit abre o HTML que a referencia. Órfã é aviso hoje e **vira falha na onda 0**.
R2. **Nenhuma origem externa.** Nada de CDN, nada de hot-link ao `eng.caracore.com.br` — o portão falha fora de `caracore.com.br`, e o compromisso da casa é offline-First. Arte entra como arquivo no repo.
R3. **Par e régua.** Retrato/cena entram em duas medidas (desktop + `-mobile`) ligadas por `srcset`, com `width`/`height` verdadeiros (o portão falha sem eles) e `alt` que diz o que se vê.
R4. **Mestre fora do repo.** O PNG grande fica em `%USERPROFILE%\Downloads\cc_facebook\selecao` (berço da campanha), **não** entra no git; o que entra é a derivação já otimizada.
R5. **Procedência grafada.** Toda arte nova ganha uma linha no registro com digest SHA-256, origem, corte e byte — para a prova «servido == blob» ter com o que conferir.
R6. **Orçamento de byte.** Arte de cartão ≤ 120 KB, retrato ≤ 100 KB, cena ≤ 190 KB, og ≤ 45 KB. Estourou, é decisão do dono (registrar a exceção) e não silêncio.
R7. **Cuidado com número por extenso dentro de `alt`.** O portão lê a frase «(três|quatro|cinco) … (ferramentas|cartões|produtos|apps)» em **todo** o HTML, inclusive dentro de atributo: das **23** ocorrências medidas, uma está no `alt` de `galeria.html:123` («As quatro ferramentas da escola Caracol Lab.») e outra num `aria-label` (`galeria.html:139`). A palavra tem de bater com os **4** cartões de `#produtos` — texto de imagem nova não pode inventar contagem.

## 3.1 Onde a vitrine já ilustrou e onde não

| Seção da home | Cartões | `<img>` | `<figure>` | SVG inline |
|---|---|---|---|---|
| `#produtos` (Minerador, BioReator, Reino, Circuito) | 4 homologados pelo portão | 12 | 12 | 6 |
| `#pacote` (estante: Como começar, Galeria, FAQ, **A Rebeldia da Mecatrônica**) | 4 | **0** | **0** | **0** |

O cartão do livro **já existe** e já é a 4ª entrada da estante — o que falta é arte, não lugar. A estante é a única seção da home sem nenhuma imagem.


---

## 3. Onde as imagens entram (os 7 slots reais)

| Slot | Arquivo | Estado hoje | O que imagem nova muda |
|---|---|---|---|
| Carrossel da home | `docs/index.html` | 9 slides × 9 dots (portão bate os dois) | entra slide + dot + `aria-label` no mesmo commit |
| Estante de materiais (`#pacote`) | `docs/index.html` | 4 cartões, **zero** imagem (a única seção da home sem arte) | capa por material → decisão do dono (§ 6) |
| Galeria | `docs/galeria.html` | 6 slides × 6 dots, 16 referências | nova cena com par `-mobile` + `openModal` |
| Imprensa | `docs/imprensa.html` | 5 `<img>` eager (258 KB antes da dobra) | só se o material for pauta |
| Índice da wiki | `docs/wiki/index.html` | 4 referências | lista de materiais |
| Ficha do projeto | `docs/wiki/projeto-*.html` | **5 das 6 fichas não têm nenhum `<img>`** (bioreator 2 · técnico 1 · minerador, python, reino, rebeldia **0**) | a ficha nova precisa de capa própria |
| Social (`og:image` / `twitter:image`) | **20** das **24** páginas HTML (40 ocorrências) | todas apontam para o mesmo `og-wiki-1200x630.png` | **uma por produto** é o ganho real de difusão |

---

## 4. Ondas

### Onda 0 — instrumento e casa (meio dia, nenhum HTML muda)
- `scripts/validar_loja.py`: (a) órfã vira **falha** com lista no diagnóstico; (b) pino novo: `og:image` de página de produto tem de existir como arquivo; (c) pino do registro de procedência.
- `scripts/preparar_arte.py` (novo): recebe mestre + família (`retrato`/`cena`/`cartao`/`og`) e escreve o par otimizado + imprime o bloco `<img>` pronto. Sem rede, só Pillow.
- Registro `docs/REGISTRO_DE_IMAGEM.md`: tabela caminho × bytes × SHA-256 × origem × corte × dono.
- `scripts/__pycache__` no `.gitignore` da loja (fecho a onda 0.5 que estava aberta).
- Prova: rodar o portão antes × depois — as **5 órfãs** hoje viram falha declarada e a lista das 5 sai no diagnóstico.

### Onda 1 — a Rebeldia da Mecatrônica (o primeiro lote real)
- **Fonte recomendada:** `rebeldia-mecatronica-natal-2026-v2.png` **1536×1024** / 3.256.260 B / `d5b7a8069772` — está na proporção exata do carrossel da home.
- Derivação (fora do repo, pelo script da onda 0):
  - `rebeldia-mecatronica-arte.webp` **1200×800** ≤ 120 KB → cartão/estante e topo da ficha;
  - `rebeldia-mecatronica-arte-mobile.webp` **800×450** ≤ 25 KB → par do `srcset`;
  - `og-rebeldia-1200x630.png` ≤ 45 KB → og da ficha (corte da mesma arte, sem texto cortado).
- Slots: ficha `docs/wiki/projeto-rebeldia.html` (capa + troca do og genérico), `docs/galeria.html` (1 cena do universo do livro), `docs/wiki/index.html` (material na lista). Onda 2 decide a estante.
- Portão antes × depois esperado: `imagens rastreadas 45 → 48`, `referenciadas 40 → 43`, **órfãs 5 → 5** (nenhuma nasce órfã), falhas **0**, cargas externas **0**.

### Onda 2 — estante com capa (decisão do dono, § 6)
- Se capa só do livro: 1 arquivo. Se os 4 materiais: 4 artes no mesmo molde + 1 do livro = 5, com budget de **≤ 100 KB antes da dobra** na home.
- Se a home ganhar slide do livro: portão bate `slides × dots` → entram juntos.

### Onda 3 — og por material (as 20 páginas genéricas)
- 6 og novos (PDV não é desta casa; aqui são: reino, circuito, minerador, bioreator, livro, escola).
- Consequência registrada: as páginas wiki fora de `WIKI_CURRENT` continuam sem casco sincronizado — `sync_store_shell.py` só governa `wiki/index.html`. O og se troca à mão nestas, ou a onda 0.6 amplia o dicionário.

### Onda 4 — limpeza das 5 órfãs (753.964 B) — **EXECUTADA local `6657abc`, sem push**
- Todos os cinco saíram por `git rm` (destino «git rm», não «referenciar»), depois de dois censores darem o mesmo veredito: o portão e uma varredura dos 46 arquivos de imagem contra **todo** texto rastreado do repo (html, css, js, json, md, txt, xml, webmanifest, yml, py) — 0 citações — mais `git grep` em 12 casas irmas por cada nome e por `caracol.caracore.com.br/assets/img` — 0 arquivos.
- Consequência medida: `imagens rastreadas 45 → 40`, `referenciadas 40 → 40` (**zero órfã**), avisos `15 → 10`, falhas `0 → 0`; as outras 16 medidas idênticas. Nenhum HTML, CSS ou JS tocado. A série numerada da galeria fica com buraco de nome (`01, 02, 04, 05, 07, 10`) de propósito: renumerar trocaria URL já publicada.
- Como os cinco respondiam **200** no ar, depois do empurrão essas 5 URLs passam a **404**, e o Pages não tem mapa de redirecionamento — é o único efeito visível do corte.
- Volta provada: `git checkout 81657bb -- docs/assets/img/<arquivo>` (blob conferido: 178.204 B). A casa não tem pasta de mestre, então **o histórico é o mestre** desses pixels.


### Onda 5 — esteira
- Job `validar-loja` no `readme-encoding-check.yml` (ou workflow próprio) rodando `python scripts/validar_loja.py` em PR, sem empacotar nada. Hoje o portão é só local: verde no disco não prova verde no runner.

---

## 5. Protocolo de execução de cada onda (o mesmo que publicou as Fases 1–3)

1. `git fetch origin` e exigir **0 atrás** no momento do toque. Se nascer commit de outra mão, âncora sobe e a medição refaz.
2. Manifesto dos blobs afetados: caminho × bytes × SHA-256 (`git cat-file blob HEAD:path`, nunca a cópia de disco — CRLF engana).
3. Print da(s) página(s) afetada(s) em **390 / 768 / 1280** antes do toque; depois do toque, o mesmo print. Censo de estouro horizontal **0** e alvos de toque ≥ **44 px**.
4. `python scripts/validar_loja.py` → **0 falhas**; anotar as medições que mudaram.
5. `python scripts/sync_store_shell.py` → **0 arquivos sujos** (o script agora escreve LF e não suja mais 11 páginas).
6. Higiene dos textos tocados: BOM 0 · CR 0 · U+FFFD 0; mensagem de commit em ASCII puro.
7. Commit **local**, sem push, sem etiqueta. Mostras o diff e esperas o «vai».
8. No «vai»: push fast-forward (nunca `--force`), Pages `built`, depois prova **servido == blob** com cache-buster `?v=<sha>` contra o `max-age=600`, arquivo a arquivo.
9. Registro na matriz (`docs/ECOSYSTEM_MEMORIA.md` + adendo do `AGENTS.md`) na passada seguinte ao push.
10. Comando de volta ensaiado antes do toque em `git clone --no-hardlinks`: `git revert --no-commit <âncora>..<ponta>` tem de dar **0 arquivos** contra a âncora.

---

## 6. Duas decisões que são tuas, não minhas

**(a) Fonte da arte do livro.** Três caminhos, com consequência:
- *Berço da campanha* (`rebeldia-mecatronica-natal-2026-v2.png`, 1536×1024, já aprovado por ti para o Facebook) — **recomendado**: mesma linha visual dos demais cards e já na régua do carrossel. Custo: nada de criação, só corte e compressão.
- *Capa do repo do livro* (`docs/capa.png` 1024×1536 / `capa.jpg` 234.781 B) — é retrato, precisaria de recorte lateral e perde título ou autor.
- *Arte nova por geração* — mais coerente com a vitrine, mas cria uma quarta linhagem visual e exige tua aprovação antes de entrar.

**(b) Estante `#pacote`: capa só no cartão do livro, ou arte nos 4 cartões?**
O cartão do livro já está lá («A Rebeldia da Mecatrônica», 4ª entrada), então nenhuma das duas opções mexe nos **4** cartões de `#produtos` nem nas **23** frases de contagem — a trava é só visual.
- Só o do livro: **1** arquivo, lote de 1 dia, mas a estante fica com um cartão ilustrado entre três de texto.
- Os 4 (Como começar, Galeria, FAQ, Livro): **4** artes no mesmo molde, ~2 dias de derivação, e a estante deixa de ser a única seção da home sem imagem. Não há mestre para «Como começar» nem para «FAQ», e a vitrine do Circuito só tem logo e artes de módulo (`imagem_inicial.webp` 288.476 B na loja do Circuito) — nenhuma delas está na régua da estante, então esses dois sairiam de retrato aprovado ou de geração nova.

*(Secundária, adio salvo ordem: as 5 órfãs são da onda 4, cada uma pede «referenciar» ou «git rm».)*

---

## 7. Fora deste plano (para não virar favor invisível)

- Ícones do PWA da loja (`favicon.ico` já pago no budget; `apple-touch-icon` é do Circuito).
- Mídia de página nenhuma: **nenhum JPEG entra** no repo; o mestre fica fora.
- O trabalho de arte das 13 ilustrações de capítulo do livro — isso é da casa do livro, não da loja.
- Esteira de empacotamento de loja alheia: nada de `caracore-cso-*`, `caracore-ete`, `caracore-hub` neste lote.

---

## 8. Saúde e viabilidade com a Rebeldia junto dos pares (medido 20/12, ponta local `6657abc`)

### 8.1 Matriz de paridade — o «par» de hoje não é uniforme

| Material | cartão `#produtos` | arte no cartão | slide na galeria | ficha na wiki | `<img>` na ficha | og próprio | citação na imprensa |
|---|---|---|---|---|---|---|---|
| Minerador 4.0 | sim | 1 | 0 | sim | **0** | não | 1 |
| BioReator 4.0 | sim | 1 | 0 | sim | 2 | não | 1 |
| Reino OIDC | sim | **9** | 1 | sim | **0** | não | 1 |
| Circuito Ferradura | sim | 1 | 0 | sim — mas o arquivo se chama `projeto-python.html` | **0** | não | 2 |
| A Rebeldia da Mecatrônica | **não** | — | 0 | sim | 0 | não | **0** |

Nenhuma das 20 páginas tem og próprio. 4 das 5 fichas não têm nenhum `<img>`. O Reino tem 9 artes no cartão e os outros três têm 1. **Não há um piso definido de paridade** — é isso, e não o livro, que impede «atender junto com os pares».

### 8.2 Controle em clone limpo (`git clone --no-hardlinks`, portão rodado dentro do clone)

| Braço | Toque | Falhas | Veredito |
|---|---|---|---|
| C | nenhum (controle negativo) | **0** | OK — o instrumento funciona |
| B | arte própria na ficha + og do livro, sem mexer em cartão | **0** | **OK** · 43 rastreadas / 43 referenciadas · avisos 10 |
| A | livro entra como 5º cartão `cl-card--rebeldia` | **24** | REPROVADO — 23 × «prosa diz quatro» + 1 × «sem cor própria em `store-public.css`» |
| D | A + reescrita das 23 frases | **1** | REPROVADO — falta só a cor do cartão |

D Custos do caminho A medidos: **23 trocas em 8 arquivos** (`apresentacao-tecnica` 1 · `faq` 1 · `galeria` 3 · `imprensa` 1 · `index` 5 · `produto` 5 · `wiki/index` 6 · `README.md` 1), e dessas **3 estão dentro de `alt`/`aria-label`** — trocar é reescrever descrição de imagem. A trava semântica: as 18 frases dizem «(as) quatro **ferramentas** reais da casa», e um romance instrutivo não é ferramenta.

### 8.3 Veredito

- **Viável agora, sem tocar a categoria:** caminho B. Zero falhas no primeiro toque, e é o que as ondas 1 e 3 do plano já fazem.
- **Viável, mas caro e editorialmente falso agora:** caminho A. Faltariam 1 regra de CSS + 23 trocas em 8 arquivos, e a frase passaria a chamar livro de ferramenta.
- **Orçamento:** o corte das órfãs liberou **753.964 B**. Um piso de paridade (4 figuras de ficha ≤135 KB + 5 og ≤30 KB) cabe em **~690 KB** dentro do que já foi pago.

### 8.4 Saúde das guardas

| Guarda | Estado |
|---|---|
| Órfã de imagem | hoje **aviso** (`validar_loja.py:215`) → onda 0 promove a falha |
| Portão na esteira | **não roda** — só `readme-encoding-check.yml`; o portão é local |
| `og` por material | **0** regras; as 20 páginas compartilham um arquivo |
| Par `-mobile` sem desktop (ou vice-versa) | nenhuma regra; medido: 2 cenas servem PNG 1672 e 13 servem webp |
| Registro de procedência | **não existe** → onda 0 cria |
| Peso por página | medido (43 KB antes da dobra na home), sem teto |

Os dois erros que o próprio lote me mostrou: contei falhas procurando `!` quando o portão imprime `x` (o braço A quase passou como verde) e troquei o og só depois de `<main>`, deixando a arte nova órfã — a guarda de aviso pegou. Os dois se fecham na onda 0.
