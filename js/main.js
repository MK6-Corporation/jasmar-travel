/* JasMar Travel · prévia MK6 */
(function () {
  'use strict';
  var WHATSAPP = '5544997124603';
  var PIXEL_ID = ''; // Meta Pixel: não informado (pendência)

  /* topo muda ao rolar */
  var topo = document.getElementById('topo');
  function rolou() { topo.classList.toggle('rolou', window.scrollY > 40); }
  rolou();
  window.addEventListener('scroll', rolou, { passive: true });

  /* UTMs e fbclid */
  var params = new URLSearchParams(location.search);
  var form = document.getElementById('cotacao');
  var origemContato = [];
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'].forEach(function (k) {
    var v = params.get(k) || sessionStorage.getItem(k) || '';
    if (v) { sessionStorage.setItem(k, v); if (k !== 'fbclid') origemContato.push(k.replace('utm_', '') + '=' + v); }
    if (form && form.elements[k]) form.elements[k].value = v;
  });

  /* datas: não permitir passado; volta depois da ida */
  var hoje = new Date();
  var iso = new Date(hoje.getTime() - hoje.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  var ida = form.elements.ida, volta = form.elements.volta;
  ida.min = iso; volta.min = iso;
  ida.addEventListener('change', function () {
    volta.min = ida.value || iso;
    if (volta.value && ida.value && volta.value < ida.value) volta.value = '';
  });

  /* levar ao montador */
  function irParaCotacao(foco) {
    form.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    form.classList.remove('pisca'); void form.offsetWidth; form.classList.add('pisca');
    setTimeout(function () { (foco || form.elements.origem).focus({ preventScroll: true }); }, 600);
  }
  document.querySelectorAll('[data-ir-cotacao]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); irParaCotacao(); });
  });

  /* destinos preenchem o campo */
  document.querySelectorAll('.dest').forEach(function (b) {
    b.addEventListener('click', function () {
      var d = b.getAttribute('data-destino');
      form.elements.destino.value = d;
      irParaCotacao(d ? form.elements.origem : form.elements.destino);
    });
  });

  /* envio para o WhatsApp */
  var erro = form.querySelector('.montador__erro');
  function dataBR(v) { if (!v) return ''; var p = v.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var faltando = [];
    form.querySelectorAll('.campo').forEach(function (c) { c.classList.remove('erro'); });
    ['nome', 'origem', 'destino'].forEach(function (n) {
      var el = form.elements[n];
      if (!el.value.trim()) { faltando.push(el); el.closest('.campo').classList.add('erro'); }
    });
    var servicos = Array.prototype.slice.call(form.querySelectorAll('input[name="servico"]:checked')).map(function (i) { return i.value; });
    if (!servicos.length) {
      erro.textContent = 'Marque pelo menos um serviço: aéreo, hotel, carro, seguro ou rodoviária.';
      erro.hidden = false; form.querySelector('.chip input').focus(); return;
    }
    if (faltando.length) {
      erro.textContent = 'Preencha origem, destino e seu nome para montarmos a cotação.';
      erro.hidden = false; faltando[0].focus(); return;
    }
    erro.hidden = true;
    var f = form.elements;
    var linhas = [
      'Olá, JasMar Travel! Vim pelo site e quero uma cotação.',
      '',
      '*Nome:* ' + f.nome.value.trim(),
      '*Serviços:* ' + servicos.join(', '),
      '*Saindo de:* ' + f.origem.value.trim(),
      '*Destino:* ' + f.destino.value.trim(),
      '*Ida:* ' + (dataBR(f.ida.value) || 'a definir') + '  |  *Volta:* ' + (dataBR(f.volta.value) || 'a definir'),
      '*Viajantes:* ' + f.adultos.value + ' adulto(s), ' + f.criancas.value + ' criança(s)'
    ];
    if (origemContato.length) linhas.push('', '(Origem: ' + origemContato.join(', ') + ')');
    var url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(linhas.join('\n'));
    if (window.fbq) { fbq('track', 'Lead', { content_name: f.destino.value.trim() }); }
    if (window.gtag) { gtag('event', 'generate_lead'); }
    window.open(url, '_blank', 'noopener') || (location.href = url);
  });
  form.addEventListener('focusin', function () {
    if (window.fbq && !form.dataset.iniciou) { form.dataset.iniciou = '1'; fbq('track', 'InitiateCheckout'); }
  });
  document.querySelectorAll('[data-wa]').forEach(function (a) {
    a.addEventListener('click', function () { if (window.fbq) fbq('track', 'Contact'); });
  });

  /* vídeos dos depoimentos: um toca por vez */
  var videos = Array.prototype.slice.call(document.querySelectorAll('.depo__video video'));
  document.querySelectorAll('.depo__video').forEach(function (box) {
    var video = box.querySelector('video'), play = box.querySelector('.depo__play');
    if (!video || !play) return;
    video.removeAttribute('controls');
    play.addEventListener('click', function () {
      video.setAttribute('controls', '');
      box.classList.add('tocando');
      video.play();
    });
    video.addEventListener('play', function () {
      videos.forEach(function (v) { if (v !== video) v.pause(); });
    });
  });

  /* entrada das paradas da rota */
  var paradas = document.querySelectorAll('.rota__parada');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('visivel'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    paradas.forEach(function (p) { io.observe(p); });
  } else {
    paradas.forEach(function (p) { p.classList.add('visivel'); });
  }
})();
