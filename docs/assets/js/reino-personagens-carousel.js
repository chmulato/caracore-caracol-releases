/* Carrosseis da home da loja Caracol Lab: o dos nove personagens do Reino OIDC
   e o de navegação do herói, com as cinco pastilhas dos produtos. Controles
   anterior/próximo, bolhas de posição, setas do teclado e arrasto horizontal no
   toque; o trilho anda em translate de porcentagem, sem medir pixel, para seguir
   fluido entre celular, tablet e desktop. Um monte por carrossel na página, para
   que cada um lembre a própria posição. IIFE leve, sem dependências externas. */
(function() {
  'use strict';

  function montar(carousel) {
    var track = carousel.querySelector('.cl-carousel-track');
    var viewport = carousel.querySelector('.cl-carousel-viewport');
    if (!track || !viewport) return;
    var slides = track.children;
    var dots = carousel.querySelectorAll('.cl-carousel-dot');
    var count = slides.length;
    var index = 0;

    function go(next) {
      index = (next + count) % count;
      track.style.transform = 'translate3d(-' + (index * 100) + '%, 0, 0)';
      for (var i = 0; i < count; i++) {
        var active = i === index;
        slides[i].setAttribute('aria-hidden', active ? 'false' : 'true');
        /* Pastilha fora da vista não se alcança com Tab: o herói tem link em
           cada slide, e aria-hidden sozinho deixaria o foco caindo no escuro. */
        slides[i].toggleAttribute('inert', !active);
        if (dots[i]) {
          if (active) {
            dots[i].setAttribute('aria-current', 'true');
          } else {
            dots[i].removeAttribute('aria-current');
          }
        }
      }
    }

    carousel.addEventListener('click', function(event) {
      var btn = event.target.closest('button');
      if (!btn || !carousel.contains(btn)) return;
      if (btn.hasAttribute('data-cl-step')) {
        go(index + parseInt(btn.getAttribute('data-cl-step'), 10));
      } else if (btn.hasAttribute('data-cl-index')) {
        go(parseInt(btn.getAttribute('data-cl-index'), 10));
      }
    });

    carousel.addEventListener('keydown', function(event) {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        go(index - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        go(index + 1);
      }
    });

    /* Arrasto horizontal no toque e no mouse: acima de 40 px vira passo;
       touch-action pan-y no CSS deixa a rolagem vertical da página passar. */
    var startX = null;
    viewport.addEventListener('pointerdown', function(event) {
      startX = event.clientX;
    });
    viewport.addEventListener('pointerup', function(event) {
      if (startX === null) return;
      var dx = event.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
    });
    viewport.addEventListener('pointercancel', function() {
      startX = null;
    });

    go(0);
  }

  var carrosseis = document.querySelectorAll('.cl-carousel');
  for (var i = 0; i < carrosseis.length; i++) montar(carrosseis[i]);
})();
