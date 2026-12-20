"""Varre a vitrine da Caracol Lab: cartoes, carrossel, SEO, imagens e higiene.

Leitura pura - nao escreve nada. Referencia: docs/assets/inc/loja-memoria.txt
Uso: python scripts/validar_loja.py [--so-cartoes]
"""
import re
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DOCS = RAIZ / "docs"
FALHAS = []
AVISOS = []
MEDIDAS = []
PISO_METRICAS = 4


def le(caminho):
    return caminho.read_text(encoding="utf-8", errors="replace")


def falha(msg):
    FALHAS.append(msg)


def aviso(msg):
    AVISOS.append(msg)


def mede(rotulo, valor):
    MEDIDAS.append((rotulo, valor))


def limpa(bloco):
    """Casco comparavel: tira o marcador de pagina aberta e o ruido de espaco."""
    return bloco.replace(' aria-current="page"', "").replace("\r", "").strip()


def paginas():
    return sorted(p for p in DOCS.rglob("*.html") if "assets" not in p.parts)


def url_para_arquivo(loc):
    resto = loc.split("caracore.com.br", 1)[-1].lstrip("/")
    if resto == "":
        return DOCS / "index.html"
    if resto.endswith("/"):
        return DOCS / resto / "index.html"
    return DOCS / resto


def local_do_arquivo(arq):
    rel = arq.relative_to(DOCS).as_posix()
    base = "https://caracol.caracore.com.br/"
    return base + ("" if rel == "index.html" else rel)


def checa_sitemap():
    xml = le(DOCS / "sitemap.xml")
    pares = re.findall(r"<loc>(.*?)</loc>\s*<lastmod>(.*?)</lastmod>", xml)
    if not pares:
        falha("sitemap sem pares loc/lastmod")
        return
    mede("loc no sitemap", len(pares))
    mapeados = set()
    atrasos = 0
    for loc, lastmod in pares:
        arq = url_para_arquivo(loc)
        mapeados.add(arq)
        if not arq.exists():
            falha("loc sem arquivo: %s" % loc)
            continue
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", lastmod):
            falha("lastmod fora de AAAA-MM-DD em %s: %r" % (arq.name, lastmod))
            continue
        data = subprocess.run(["git", "-C", str(RAIZ), "log", "-1", "--date=format-local:%Y-%m-%d",
                               "--format=%cd", "--", arq.relative_to(RAIZ).as_posix()],
                              capture_output=True).stdout.decode().strip()
        if data and data > lastmod:
            atrasos += 1
            falha("lastmod atrasado em %s: mapa %s, git %s" % (arq.name, lastmod, data))
    mede("lastmod atrasados", atrasos)
    for arq in paginas():
        if arq not in mapeados and arq.name != "404.html":
            aviso("pagina fora do sitemap: %s" % arq.relative_to(DOCS).as_posix())


def checa_metadados():
    h1_unicos = 0
    for p in paginas():
        html = le(p)
        rel = p.relative_to(DOCS).as_posix()
        for marca, rotulo in [('rel="canonical"', "canonical"), ('property="og:title"', "og:title"),
                              ('property="og:description"', "og:description"),
                              ('name="twitter:title"', "twitter:title"), ('lang="pt-BR"', "lang")]:
            if marca not in html:
                falha("sem %s: %s" % (rotulo, rel))
        if "application/ld+json" not in html:
            aviso("sem JSON-LD: %s" % rel)
        if len(re.findall(r"<h1\b", html)) == 1:
            h1_unicos += 1
        else:
            aviso("h1 != 1 em %s" % rel)
    mede("paginas varridas", len(paginas()))
    mede("paginas com h1 unico", h1_unicos)


def cartoes_da_home():
    html = le(DOCS / "index.html")
    saida = []
    for slug, corpo in re.findall(r'class="[^"]*cl-card cl-card--([a-z0-9-]+)"(.*?)</article>', html, re.S):
        blocos = re.findall(r'<ul class="cl-stats">(.*?)</ul>', corpo, re.S)
        saida.append({"slug": slug,
                      "badge": len(re.findall(r'class="cl-badge"', corpo)),
                      "stats": sum(len(re.findall(r"<li\b", b)) for b in blocos),
                      "foot": len(re.findall(r'class="sf-card-foot"', corpo)),
                      "fig": len(re.findall(r"<figure\b", corpo)),
                      "imgs": re.findall(r'src="([^"]+)"', corpo)})
    return saida


def checa_cartoes():
    cartoes = cartoes_da_home()
    slugs = [c["slug"] for c in cartoes]
    mede("cartoes na home", len(cartoes))
    mede("slugs", ",".join(slugs))
    if len(slugs) != len(set(slugs)):
        falha("slug de cartao repetido: %s" % slugs)
    css = le(DOCS / "assets/css/store-public.css")
    for c in cartoes:
        if c["badge"] != 1:
            falha("cartao %s com %d badges (piso: 1)" % (c["slug"], c["badge"]))
        if c["stats"] != PISO_METRICAS:
            falha("cartao %s com %d metricas (piso da casa: %d)" % (c["slug"], c["stats"], PISO_METRICAS))
        if c["foot"] != 1:
            falha("cartao %s com %d sf-card-foot (piso: 1)" % (c["slug"], c["foot"]))
        if c["fig"] < 1:
            falha("cartao %s sem figura propria" % c["slug"])
        if ".cl-card--%s" % c["slug"] not in css:
            falha("cartao %s sem cor propria em store-public.css" % c["slug"])
        for img in c["imgs"]:
            if img.startswith("assets/") and not (DOCS / img).exists():
                falha("cartao %s aponta para imagem ausente: %s" % (c["slug"], img))
    nome = {3: "tres", 4: "quatro", 5: "cinco", 6: "seis"}.get(len(cartoes))
    prosa = []
    for arq in sorted(DOCS.rglob("*.html")) + [RAIZ / "README.md"]:
        if not arq.exists():
            continue
        corpo = le(arq)
        for m in re.finditer(r"\b(tres|quatro|cinco)\b[^\n]{0,60}?\b(ferramentas|cartoes|produtos|apps)\b",
                             corpo, re.I):
            linha = corpo[:m.start()].count("\n") + 1
            prosa.append((arq.relative_to(RAIZ).as_posix(), linha, m.group(1).lower()))
    mede("contagens em prosa", len(prosa))
    if nome:
        for arq, linha, palavra in prosa:
            if palavra != nome:
                falha("prosa diz %r (%s:%d) mas ha %d cartoes" % (palavra, arq, linha, len(cartoes)))


def checa_carrossel():
    for arq in sorted(DOCS.rglob("*.html")):
        html = le(arq)
        if "cl-carousel-slide" not in html:
            continue
        rel = arq.relative_to(DOCS).as_posix()
        slides = len(re.findall(r'class="cl-carousel-slide"', html))
        dots = len(re.findall(r'class="cl-carousel-dot"', html))
        mede("slides x dots em %s" % rel, "%d x %d" % (slides, dots))
        if slides != dots:
            falha("carrossel %s: %d slides x %d dots" % (rel, slides, dots))
        for fig in re.findall(r"<img\b[^>]*>", html):
            if "assets/img/" not in fig:
                continue
            m = re.search(r'alt="([^"]*)"', fig)
            if not m:
                falha("imagem sem alt em %s" % rel)
            elif m.group(1) == "" and 'aria-hidden' not in fig:
                aviso("imagem com alt vazio sem aria-hidden em %s" % rel)
            for atributo in ("width", "height"):
                if '%s="' % atributo not in fig:
                    falha("imagem sem %s em %s" % (atributo, rel))
            if 'loading="lazy"' not in fig:
                aviso("imagem sem loading=lazy em %s" % rel)
            for alvo in re.findall(r'(?:src="|,\s*)([^"\'\s,]+assets/img/[^"\'\s,]+)', fig):
                if not (arq.parent / alvo).exists():
                    falha("imagem ausente: %s (%s)" % (alvo, rel))
        for alvo in re.findall(r"openModal\('([^']+)'\)", html):
            if not (arq.parent / "assets/img" / alvo).exists():
                falha("openModal aponta para arquivo ausente: %s (%s)" % (alvo, rel))


def checa_imagens():
    quebradas = 0
    resolvidas = set()
    for arq in list(DOCS.rglob("*.html")) + list(DOCS.rglob("*.css")) + list(DOCS.rglob("*.js")):
        for alvo in re.findall(r"assets/img/([A-Za-z0-9._-]+)", le(arq)):
            candidato = next((c for c in [arq.parent / "assets/img" / alvo, DOCS / "assets/img" / alvo]
                              if c.exists()), None)
            if candidato is None:
                quebradas += 1
                falha("referencia a imagem inexistente: %s (em %s)"
                      % (alvo, arq.relative_to(DOCS).as_posix()))
            else:
                resolvidas.add(candidato.name)
    mede("referencias quebradas", quebradas)
    rastreadas = subprocess.run(["git", "-C", str(RAIZ), "ls-files", "*assets/img/*"],
                                capture_output=True).stdout.decode().splitlines()
    nomes = {Path(r).name: r for r in rastreadas}
    mede("imagens rastreadas", len(rastreadas))
    mede("imagens referenciadas", len(resolvidas))
    for nome, caminho in sorted(nomes.items()):
        if nome not in resolvidas:
            aviso("imagem opta (publicada, sem referencia): %s (%d B)"
                  % (caminho, (RAIZ / caminho).stat().st_size))


def checa_rede_e_higiene():
    externo = 0
    boms = 0
    citacoes = 0
    for arq in subprocess.run(["git", "-C", str(RAIZ), "ls-files"],
                              capture_output=True).stdout.decode().splitlines():
        p = RAIZ / arq
        if not p.exists() or p.suffix.lower() not in (".html", ".css", ".js", ".txt", ".md", ".xml"):
            continue
        bruto = p.read_bytes()
        if bruto.startswith(b"\xef\xbb\xbf"):
            boms += 1
            aviso("BOM em %s" % arq)
        if b"\xef\xbf\xbd" in bruto:
            falha("caractere de substituicao em %s" % arq)
        corpo = bruto.decode("utf-8", "replace")
        if p.suffix.lower() == ".html":
            # Carga = o navegador busca. href de ancora e citacao, nao carga.
            carrega = re.findall(r'<(?:script|img|link|source|iframe)[^>]*?(?:src|href)="https?://([^/"]+)', corpo)
            for host in carrega:
                if not host.endswith("caracore.com.br"):
                    externo += 1
                    falha("carga externa em %s: //%s" % (arq, host))
            citacoes += len(re.findall(r'<a[^>]*href="https?://(?!.*caracore\.com\.br)', corpo))
        if p.suffix.lower() in (".css", ".js"):
            for url in re.findall(r'url\(["\']?https?://([^/)"\']+)', corpo):
                if not url.endswith("caracore.com.br"):
                    externo += 1
                    falha("recurso externo em %s: //%s" % (arq, url))
    mede("cargas externas", externo)
    mede("citacoes externas (ancoras)", citacoes)
    mede("BOM", boms)


def checa_shell():
    """O bloco institucional tem de ser identico em todas as paginas da vitrine."""
    cab = {}
    rod = {}
    sem_bloco = []
    for p in sorted(DOCS.glob("*.html")):
        html = le(p)
        h = re.search(r'<header class="sf-header">(.*?)</header>', html, re.S)
        f = re.search(r'<footer class="sf-footer">(.*?)</footer>', html, re.S)
        if not h or not f:
            sem_bloco.append(p.name)
            continue
        # aria-current marca a pagina aberta e muda por design; o casco nao.
        cab[p.name] = limpa(h.group(1))
        rod[p.name] = limpa(f.group(1))
    mede("paginas da vitrine", len(list(DOCS.glob("*.html"))))
    if sem_bloco:
        falha("sem header/footer institucional: %s" % sem_bloco)
    mede("cabecalhos distintos", len(set(cab.values())))
    mede("rodapes distintos", len(set(rod.values())))
    if len(set(cab.values())) > 1:
        padrao = next(iter(cab.values()))
        falha("cabecalho divergente do de %s em: %s" % (next(iter(cab)), [n for n, v in cab.items() if v != padrao]))
    if len(set(rod.values())) > 1:
        padrao = next(iter(rod.values()))
        falha("rodape divergente do de %s em: %s" % (next(iter(rod)), [n for n, v in rod.items() if v != padrao]))


def main():
    so_cartoes = "--so-cartoes" in sys.argv
    checa_cartoes()
    if not so_cartoes:
        checa_sitemap()
        checa_metadados()
        checa_carrossel()
        checa_imagens()
        checa_rede_e_higiene()
        checa_shell()
    print("== MEDICOES ==")
    for rotulo, valor in MEDIDAS:
        print("  %-32s %s" % (rotulo + ":", valor))
    print("== AVISOS (%d) ==" % len(AVISOS))
    for a in AVISOS[:40]:
        print("  ~", a)
    if len(AVISOS) > 40:
        print("  ~ ... mais %d avisos" % (len(AVISOS) - 40))
    print("== FALHAS (%d) ==" % len(FALHAS))
    for f in FALHAS[:40]:
        print("  x", f)
    if len(FALHAS) > 40:
        print("  x ... mais %d falhas" % (len(FALHAS) - 40))
    print("veredito:", "OK" if not FALHAS else "REPROVADO")
    return 1 if FALHAS else 0


if __name__ == "__main__":
    sys.exit(main())
