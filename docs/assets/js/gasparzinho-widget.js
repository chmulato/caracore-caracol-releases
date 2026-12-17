/**
 * Vitrine do Caracol Lab — controle do widget do Gasparzinho.
 * A flutuação vertical (ciclo de 3.5 s, só translateY) é CSS puro em
 * gasparzinho.css; este script só decide onde o convite pode aparecer sem
 * cobrir a leitura: esconde o fantasma quando a margem direita é estreita,
 * libera o cartão-convite com o link em resoluções maiores (≥ 1440 px) ou
 * quando sobra espaço ao lado do personagem.
 * Também registra o service worker (docs/sw.js) que mantém os ativos do
 * widget disponíveis offline. IIFE leve, sem dependências externas.
 */
(function() {
  'use strict';

  var invite = document.querySelector('.gasparzinho-invite');
  if (!invite) return;
  var bubble = invite.querySelector('.gasparzinho-invite-bubble');
  var BUBBLE_GAP = 8;
  var EDGE_CLEARANCE = 8;

  /* Direita da coluna de conteúdo: o .sf-header-inner carrega o mesmo
     max-width (--sf-max) do main, então serve de régua em qualquer página
     do shell; sem ele, calcula a coluna centralizada pelo --sf-max. */
  function colRight() {
    var col = document.querySelector('.sf-header-inner');
    if (col) return col.getBoundingClientRect().right;
    var vw = document.documentElement.clientWidth;
    var maxW = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sf-max')) || 1120;
    return (vw + Math.min(vw, maxW)) / 2;
  }

  function update() {
    var margin = document.documentElement.clientWidth - colRight();
    var width = invite.offsetWidth || 60;
    var visible = margin >= width + 12;
    invite.style.visibility = visible ? 'visible' : 'hidden';
    if (!bubble) return;
    /* O balão nasce invisível (visibility: hidden), então offsetWidth já
       mede a largura real mesmo antes de ele ser liberado. */
    var inviteLeft = invite.getBoundingClientRect().left;
    /* Em resoluções maiores o cartão-convite fica visível mesmo quando a
       margem direita é curta, para o link não-sumir; abaixo disso só abre
       com espaço físico ao lado do fantasma, para nunca cobrir leitura. */
    var CARD_BREAKPOINT = 1440;
    var room = window.innerWidth >= CARD_BREAKPOINT ||
        (inviteLeft - BUBBLE_GAP - (bubble.offsetWidth || 0)) >= colRight() + EDGE_CLEARANCE;
    invite.classList.toggle('has-bubble-room', visible && room);
  }

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(function() {});
  }

  var resizeTimer = null;
  window.addEventListener('resize', function() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(update, 200);
  });

  update();
})();