/**
 * Vitrine do Caracol Lab — controle do widget do Gasparzinho.
 * A flutuação vertical (ciclo de 3.5 s, só translateY) é CSS puro em
 * gasparzinho.css; este script decide quem convida na faixa atual: na banda
 * desktop (≥ 1024 px) com margem direita para o próprio fantasma, o fantasma
 * patrulha o canto e o cartão-convite abre junto; em qualquer outra caso
 * (tablet, celular ou janela desktop estreita demais), um chip-link com a
 * mesma loja assume o canto e o fantasma fica escondido — os dois elementos
 * nunca aparecem simultaneamente na mesma tela.
 * Também registra o service worker (docs/sw.js) que mantém os ativos do
 * widget disponíveis offline. IIFE leve, sem dependências externas.
 */
(function() {
  'use strict';

  var invite = document.querySelector('.gasparzinho-invite');
  if (!invite) return;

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

  var DESKTOP_MIN = 1024;
  var desktopQuery = window.matchMedia('(min-width: ' + DESKTOP_MIN + 'px)');

  function update() {
    var margin = document.documentElement.clientWidth - colRight();
    var width = invite.offsetWidth || 60;
    var ghostOn = desktopQuery.matches && margin >= width;
    invite.style.visibility = ghostOn ? 'visible' : 'hidden';
    invite.classList.toggle('has-bubble-room', ghostOn);
    document.body.classList.toggle('gaspar-chip', !ghostOn);
  }

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(function() {});
  }

  var resizeTimer = null;
  window.addEventListener('resize', function() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(update, 200);
  });

  /* O chip fixo não cobre a arte do herói: enquanto a mídia do herói ocupa o
     viewport o chip sai de cena e volta quando a leitura passa dela. */
  var heroMedia = document.querySelector('.cl-hero-media');
  if (heroMedia) {
    var updateChipCover = function() {
      var r = heroMedia.getBoundingClientRect();
      var vh = window.innerHeight || document.documentElement.clientHeight;
      document.body.classList.toggle('gaspar-hidechip', r.bottom > 0 && r.top < vh);
    };
    window.addEventListener('scroll', updateChipCover, { passive: true });
    window.addEventListener('resize', updateChipCover);
    updateChipCover();
  }

  update();
})();
