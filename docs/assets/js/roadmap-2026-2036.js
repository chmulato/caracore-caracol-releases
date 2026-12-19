/* Roadmap 2026–2036 do Caracol Lab: lê docs/assets/data/roadmap-2026-2036.json
   (fonte única de dados) e renderiza dentro de cada container
   [data-roadmap-root] / #caracol-roadmap-root. IIFE sem dependências externas.

   Regra de colisão W-1: o trilho do roadmap NÃO usa a classe do carrossel do
   Reino — este script nunca cria nem toca essa classe, para que o
   reino-personagens-carousel.js continue capturando exclusivamente o bloco do
   Reino em index.html (ele consulta o primeiro elemento dessa classe no
   documento). A renderização é por container (querySelectorAll + loop), sem
   seletores globais de elemento. */
(function() {
  'use strict';

  var containers = document.querySelectorAll('[data-roadmap-root]');
  if (!containers.length) return;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function renderHead(data, frag) {
    var head = el('div', 'rm-head');
    head.appendChild(el('p', 'rm-eyebrow', 'Compromisso · ' + data.horizonte.inicio + ' → ' + data.horizonte.fim));
    var title = el('h2', 'rm-title', data.titulo);
    title.id = 'caracol-roadmap-title';
    head.appendChild(title);
    head.appendChild(el('p', 'rm-subtitle', data.subtitulo));
    head.appendChild(el('p', 'rm-nota', data.horizonte.nota));
    frag.appendChild(head);

    var principios = el('ul', 'rm-principios');
    data.principios.forEach(function(pr) {
      var li = el('li');
      li.appendChild(el('strong', null, pr.titulo));
      li.appendChild(document.createTextNode(pr.descricao));
     principios.appendChild(li);
    });
    frag.appendChild(principios);
  }

  function renderFrentes(frentes) {
    var ul = el('ul', 'rm-frentes');
    frentes.forEach(function(frente) {
      var li = el('li', 'rm-frente');
      li.appendChild(el('p', 'rm-frente-nome', frente.produto));
      if (frente.estadoAtual) li.appendChild(el('span', 'rm-frente-estado', frente.estadoAtual));
      var marcos = el('ul', 'rm-marcos');
      (frente.marcos || []).forEach(function(marco) {
        var liM = el('li');
        liM.appendChild(el('span', 'rm-marco-periodo', marco.periodo));
        liM.appendChild(el('span', 'rm-marco-titulo', marco.titulo));
        liM.appendChild(document.createTextNode(' — ' + marco.descricao));
        marcos.appendChild(liM);
      });
      li.appendChild(marcos);
      ul.appendChild(li);
    });
    return ul;
  }

  function renderPhase(phase) {
    var card = el('article', 'rm-phase');
    var head = el('div', 'rm-phase-head');
    head.appendChild(el('p', 'rm-phase-rotulo', phase.rotulo));
    head.appendChild(el('h3', 'rm-phase-titulo', phase.titulo));
    head.appendChild(el('p', 'rm-phase-resumo', phase.resumo));
    card.appendChild(head);
    card.appendChild(renderFrentes(phase.frentes));
    return card;
  }

  function renderFooter(data) {
    var footer = el('div', 'rm-footer');
    footer.appendChild(el('p', 'rm-eyebrow', 'Onde baixar hoje'));
    var p = el('p');
    p.appendChild(document.createTextNode('As versões publicadas de cada frente vivem nas lojas da casa: '));
    var links = [
      ['Circuito Ferradura', data.fonte.lojaCircuito],
      ['Reino OIDC', data.fonte.lojaReino],
      ['Minerador 4.0', data.fonte.lojaMinerador],
      ['BioReator 4.0 / Reactur 4.0', data.fonte.lojaBioReator],
      ['Central de Downloads', data.fonte.loja]
    ];
    links.forEach(function par(link, idx) {
      var a = el('a', null, link[0]);
      a.href = link[1];
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      p.appendChild(a);
      if (idx < links.length - 1) p.appendChild(document.createTextNode(' · '));
    });
    p.appendChild(document.createTextNode('.'));
    footer.appendChild(p);
    footer.appendChild(el('p', null, data.fonte.nota));
    return footer;
  }

  function render(data, container) {
    container.classList.add('rm-root');
    var frag = document.createDocumentFragment ? document.createDocumentFragment() : container;
    renderHead(data, frag);
    var phases = el('div', 'rm-phases');
    data.fases.forEach(function(phase) { phases.appendChild(renderPhase(phase)); });
    frag.appendChild(phases);
    frag.appendChild(renderFooter(data));
    container.textContent = '';
    container.appendChild(frag);
  }

  function fail(container, message) {
    container.textContent = '';
    container.appendChild(el('p', 'rm-fallback', message));
  }

  fetch('assets/data/roadmap-2026-2036.json', { credentials: 'omit' })
    .then(function(response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    })
    .then(function(data) {
      containers.forEach(function(container) { render(data, container); });
    })
    .catch(function() {
      containers.forEach(function(container) {
        fail(container, 'O roadmap 2026–2036 não carregou os dados da escola. As quatro frentes seguem descritas na seção Produtos desta página.');
      });
    });
})();