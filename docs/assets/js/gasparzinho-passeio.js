/**
 * Vitrine do Caracol Lab — passeio do Gasparzinho.
 * IIFE leve, sem dependências externas: usa Element.animate() e sai em
 * silêncio quando a API não existe ou quando prefers-reduced-motion está
 * ativo. Mesma pegada do passeio do Gaspar na matriz (caracore-site
 * assets/js/main.js) sem a dependência do banner de LGPD (que não existe
 * aqui): o teto vem do .sf-header e a folga da margem direita vem da
 * coluna de conteúdo (--sf-max / .sf-header-inner).
 */
(function() {
  'use strict';

  var invite = document.querySelector('.gasparzinho-invite');
  var travel = document.querySelector('.gasparzinho-invite-travel');
  if (!invite || !travel || typeof travel.animate !== 'function') return;

  var motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches) return;

  var x = 0;
  var y = 0;
  var running = null;
  var waiting = null;
  var hovering = false;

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

  /* O convite só fica visível onde existe folga na margem direita: coluna
     encostada na borda (telas estreitas, mesmo acima de 1024) esconde o
     fantasma para nunca cobrir texto. */
  function updateVisibility() {
    var margin = document.documentElement.clientWidth - colRight();
    var width = invite.offsetWidth || 60;
    invite.style.visibility = margin >= width + 12 ? '' : 'hidden';
    return margin;
  }

  /* O personagem só anda pela margem direita: sobe até a barra do topo e,
     onde a coluna de conteúdo deixa folga, encosta um pouco para dentro. */
  function limits() {
    var box = invite.getBoundingClientRect();
    var nav = document.querySelector('.sf-header');
    var ceiling = nav ? nav.getBoundingClientRect().bottom + 16 : 16;
    var room = box.top - ceiling;
    var up = Math.max(0, Math.min(window.innerHeight * 0.4, 320, room));
    var margin = document.documentElement.clientWidth - colRight();
    var gap = margin - box.width - 24;
    var inward = gap > 0 ? Math.max(0, Math.min(48, gap * 0.4)) : 0;
    return { up: up, inward: inward };
  }

  function schedule(delay) {
    clearTimeout(waiting);
    waiting = setTimeout(step, delay);
  }

  function step() {
    waiting = null;
    if (hovering || document.hidden) {
      schedule(900);
      return;
    }
    updateVisibility();
    var room = limits();
    if (room.up < 60) {
      schedule(4000);
      return;
    }
    var targetY = -(room.up * (0.15 + Math.random() * 0.85));
    var targetX = room.inward ? -(Math.random() * room.inward) : 0;
    var dx = targetX - x;
    var dy = targetY - y;
    var duration = Math.min(9000, Math.max(2600, Math.sqrt(dx * dx + dy * dy) * 26));
    running = travel.animate(
      [
        { transform: 'translate3d(' + x + 'px,' + y + 'px,0)' },
        { transform: 'translate3d(' + targetX + 'px,' + targetY + 'px,0)' }
      ],
      { duration: duration, easing: 'cubic-bezier(.45,.05,.55,.95)', fill: 'forwards' }
    );
    x = targetX;
    y = targetY;
    running.finished.then(function() {
      running = null;
      schedule(1600 + Math.random() * 2400);
    }).catch(function() {});
  }

  function restart(delay) {
    clearTimeout(waiting);
    if (running) {
      running.cancel();
      running = null;
    }
    travel.style.transform = '';
    x = 0;
    y = 0;
    schedule(delay);
  }

  invite.addEventListener('mouseenter', function() {
    hovering = true;
    if (running) running.pause();
  });

  invite.addEventListener('mouseleave', function() {
    hovering = false;
    if (running) running.play();
  });

  invite.addEventListener('focusin', function() {
    hovering = true;
    if (running) running.pause();
  });

  invite.addEventListener('focusout', function() {
    hovering = false;
    if (running) running.play();
  });

  document.addEventListener('visibilitychange', function() {
    if (!running) return;
    if (document.hidden) running.pause();
    else running.play();
  });

  motion.addEventListener('change', function() {
    if (!motion.matches) return;
    clearTimeout(waiting);
    if (running) {
      running.cancel();
      running = null;
    }
  });

  var resizeTimer = null;
  window.addEventListener('resize', function() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function() {
      updateVisibility();
      restart(600);
    }, 200);
  });

  updateVisibility();
  schedule(900);
})();
