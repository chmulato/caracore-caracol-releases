/**
 * Vitrine do Caracol Lab — controle do widget do Gasparzinho.
 * A flutuação vertical (ciclo de 3.5 s, só translateY) é CSS puro em
 * gasparzinho.css; este script decide onde o convite pode aparecer: esconde
 * o fantasma quando a margem direita não tem espaço para ele e abre o
 * cartão-convite com o link junto — onde o fantasma aparece, o link aparece.
 * Também registra o service worker (docs/sw.js) que mantém os ativos do
 * widget disponíveis offline. IIFE leve, sem dependências externas.
 */
(function() {
  'use strict';

  var invite = document.querySelector('.gasparzinho-invite');
  if (!invite) return;
  var bubble = invite.querySelector('.gasparzinho-invite-bubble');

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
    var visible = margin >= width;
    invite.style.visibility = visible ? 'visible' : 'hidden';
    if (!bubble) return;
    /* O cartão-convite nasce invisível (visibility: hidden) e o offsetWidth
       mede a largura real mesmo antes de ser liberado; ele abre junto com o
       fantasma, mesmo quando invade a borda da coluna de conteúdo. */
    invite.classList.toggle('has-bubble-room', visible);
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