(function(){
  'use strict';

  var GA_ID  = 'G-8620Z8BEFG';   // Google Analytics 4
  var GTM_ID = '';               // Si usás Google Tag Manager, poné acá 'GTM-WKT6ZRDB'
  var KEY    = 'chekeo-cookies';
  var PRIVACY_PATH = '/terminos-y-privacidad';
  var PRIVACY_SECTION = 'privacidad';

  /* ---------- Estado guardado ---------- */
  var memory = null;
  function readChoice(){
    try{
      var raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    }catch(e){ return memory; }
  }
  function saveChoice(analytics){
    var data = { analytics: !!analytics, ts: Date.now() };
    memory = data;
    try{ localStorage.setItem(KEY, JSON.stringify(data)); }catch(e){}
    return data;
  }

  /* ---------- Google (Consent Mode v2: todo denegado por defecto) ---------- */
  window.dataLayer = window.dataLayer || [];
  function gtag(){ window.dataLayer.push(arguments); }
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied'
  });

  var loaded = false;
  function addScript(src){
    var s = document.createElement('script');
    s.async = true; s.src = src;
    document.head.appendChild(s);
  }
  function loadAnalytics(){
    if(loaded) return;
    loaded = true;
    gtag('consent', 'update', { analytics_storage: 'granted' });
    if(GA_ID){
      addScript('https://www.googletagmanager.com/gtag/js?id=' + GA_ID);
      gtag('js', new Date());
      gtag('config', GA_ID);
    }
    if(GTM_ID){
      window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      addScript('https://www.googletagmanager.com/gtm.js?id=' + GTM_ID);
    }
  }

  function deleteAnalyticsCookies(){
    var parts = location.hostname.split('.');
    var domains = [location.hostname];
    for(var i = 1; i < parts.length - 1; i++){ domains.push('.' + parts.slice(i).join('.')); }
    domains.push('.' + location.hostname);
    document.cookie.split(';').forEach(function(c){
      var name = c.split('=')[0].trim();
      if(name.indexOf('_ga') === 0 || name === '_gid' || name === '_gat'){
        domains.forEach(function(d){
          document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=' + d;
        });
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
      }
    });
  }

  /* ---------- Estilos ---------- */
  var css = [
    '.ck{position:fixed; z-index:9999; left:16px; right:16px; bottom:calc(16px + env(safe-area-inset-bottom,0px)); max-width:460px;',
    '  background:var(--surface,#FCFCFB); color:var(--ink,#10132B); border:1px solid var(--line,#E1E0D9); border-radius:var(--r-lg,24px);',
    '  padding:22px 22px 20px; box-shadow:0 18px 50px rgba(16,19,43,.22); font-family:var(--f-body,system-ui,sans-serif);',
    '  opacity:0; transform:translateY(16px); transition:opacity .25s ease, transform .25s ease}',
    '.ck.on{opacity:1; transform:none}',
    '.ck[hidden]{display:none}',
    '@media (min-width:640px){ .ck{left:24px; bottom:calc(24px + env(safe-area-inset-bottom,0px))} }',
    '.ck h2{margin:0; font:800 1.1rem/1.25 var(--f-display,system-ui,sans-serif); letter-spacing:-.01em; color:inherit}',
    '.ck p{margin:10px 0 0; font-size:.92rem; line-height:1.5; color:var(--muted,#52514E)}',
    '.ck p a{color:var(--brand-ink,#1A33C7); font-weight:600}',
    '.ck-row{display:flex; gap:10px; margin-top:18px; flex-wrap:wrap}',
    '.ck-btn{flex:1 1 140px; display:inline-flex; align-items:center; justify-content:center; padding:12px 18px; border-radius:var(--r-pill,999px);',
    '  font:700 .95rem/1.1 var(--f-body,system-ui,sans-serif); cursor:pointer; border:2px solid transparent; transition:background .2s ease, border-color .2s ease}',
    '.ck-yes{background:var(--brand,#2547FF); color:#FFFFFF}',
    '.ck-yes:hover{background:var(--brand-hover,#101F8C)}',
    '.ck-no{background:transparent; color:var(--ink,#10132B); border-color:var(--line,#E1E0D9)}',
    '.ck-no:hover{border-color:var(--ink,#10132B)}',
    '@media (prefers-reduced-motion: reduce){ .ck{transition:none} }'
  ].join('\n');

  /* ---------- Banner ---------- */
  var box = null, current = null;

  function build(){
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);

    box = document.createElement('div');
    box.className = 'ck';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-labelledby', 'ck-title');
    box.setAttribute('aria-describedby', 'ck-text');
    box.hidden = true;
    box.innerHTML =
      '<h2 id="ck-title">Tu privacidad, tu decisión</h2>' +
      '<p id="ck-text">Usamos cookies de análisis (Google Analytics) para entender cómo se usa el sitio y mejorarlo. ' +
      'Solo se activan si las aceptás. Podés cambiar tu elección cuando quieras desde “Preferencias de cookies”, al pie de la página. ' +
      '<a href="' + PRIVACY_PATH + '" data-ck-privacy>Política de privacidad</a>.</p>' +
      '<div class="ck-row">' +
        '<button type="button" class="ck-btn ck-no" data-ck="no">Rechazar</button>' +
        '<button type="button" class="ck-btn ck-yes" data-ck="yes">Aceptar</button>' +
      '</div>';
    document.body.appendChild(box);

    box.addEventListener('click', function(e){
      var b = e.target.closest('[data-ck]');
      if(b){ decide(b.getAttribute('data-ck') === 'yes'); return; }
      var l = e.target.closest('[data-ck-privacy]');
      if(l && !(e.metaKey || e.ctrlKey || e.shiftKey || e.button)){
        e.preventDefault();
        goPrivacy();
      }
    });
    document.addEventListener('keydown', function(e){
      if(e.key === 'Escape' && current && !box.hidden) hide();
    });
  }

  function show(focus){
    if(!box) build();
    box.hidden = false;
    // fuerza el reflow para animar la entrada
    void box.offsetWidth;
    box.classList.add('on');
    if(focus){ var first = box.querySelector('.ck-yes'); if(first) first.focus(); }
  }
  function hide(){
    if(!box) return;
    box.classList.remove('on');
    setTimeout(function(){ if(!box.classList.contains('on')) box.hidden = true; }, 260);
  }

  function decide(accept){
    var before = current;
    current = saveChoice(accept);
    hide();
    if(accept){
      loadAnalytics();
    }else if(before && before.analytics){
      // Antes había aceptado: apagamos analítica, borramos cookies y recargamos
      gtag('consent', 'update', { analytics_storage: 'denied' });
      deleteAnalyticsCookies();
      location.reload();
    }
  }

  /* Ir a la sección de privacidad sin # en la URL */
  function goPrivacy(){
    if(location.pathname.indexOf(PRIVACY_PATH) === 0){
      var t = document.getElementById(PRIVACY_SECTION);
      if(t){ t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      return;
    }
    try{ sessionStorage.setItem('chekeo-goto', PRIVACY_SECTION); }
    catch(err){ location.href = PRIVACY_PATH + '#' + PRIVACY_SECTION; return; }
    location.href = PRIVACY_PATH;
  }

  /* ---------- Arranque ---------- */
  function init(){
    current = readChoice();
    if(current && current.analytics){ loadAnalytics(); }
    if(!current){ show(false); }

    document.addEventListener('click', function(e){
      var t = e.target.closest('[data-cookie-settings]');
      if(!t) return;
      e.preventDefault();
      show(true);
    });
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init);
  }else{
    init();
  }
})();
