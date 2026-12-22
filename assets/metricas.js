// GA4 apenas no site público, após escolha afirmativa do responsável.
(() => {
  'use strict';
  const id = 'G-HM6197YY7S';
  const key = 'mc.metricas.v1';
  const origin = 'https://missaocrescer.com.br';
  const canonical = document.querySelector('link[rel=canonical]')?.href;
  if (location.origin !== origin || canonical !== origin + location.pathname || self !== top) return;
  const allowed = new Set(['clique_demonstracao','clique_quadro','inicio_demo_escola','inicio_demo_tela',
    'aprovacao_demo','conclusao_demo','quadro_pronto','impressao_solicitada','recompensa_escolhida','kit_pdf_gerado']);
  const sources = ['instagram','facebook','whatsapp','google','youtube','pinterest','tiktok','bing'];
  const params = new URLSearchParams(location.search);
  const source = params.get('utm_source')?.toLowerCase();
  const medium = params.get('utm_medium')?.toLowerCase();
  const campaign = params.get('utm_campaign')?.toLowerCase();
  let enabled = false;
  let loaded = false;
  const read = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved?.until > Date.now()) return saved.choice;
    } catch {}
  };
  const panel = document.createElement('section');
  panel.className = 'mc-consent';
  panel.setAttribute('aria-label','Privacidade e estatísticas');
  panel.innerHTML = '<strong>Para os responsáveis</strong><p>Podemos usar cookies do Google Analytics para medir visitas e uso das ferramentas? Tudo funciona se você recusar. <a href="/#privacidade">Saiba mais</a></p><button type="button">Recusar</button> <button type="button">Permitir estatísticas</button>';
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'mc-settings';
  settings.textContent = 'Preferências de cookies';
  document.querySelector('.site-footer a[href$="#privacidade"]').after(settings);
  document.body.append(panel);
  const buttons = panel.querySelectorAll('button');
  settings.onclick = () => { panel.hidden = false; buttons[0].focus(); };
  panel.querySelector('a').onclick = () => { panel.hidden = true; };
  function tag() { window.dataLayer.push(arguments); }
  function apply(choice) {
    panel.hidden = choice === 'yes' || choice === 'no';
    enabled = choice === 'yes';
    window['ga-disable-' + id] = !enabled;
    if (!enabled) {
      if (loaded) tag('consent','update',{analytics_storage:'denied'});
      for (const name of ['_ga','_ga_' + id.slice(2)]) {
        for (const scope of ['', '; Domain=missaocrescer.com.br']) {
          document.cookie = name + '=; Max-Age=0; Path=/; Secure' + scope;
        }
      }
      return;
    }
    if (loaded) { tag('consent','update',{analytics_storage:'granted'}); return; }
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    tag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    tag('js', new Date());
    const options = {page_location:canonical,page_referrer:document.referrer ? new URL(document.referrer).origin + '/' : '',
      page_title:document.title,allow_google_signals:false,allow_ad_personalization_signals:false,
      cookie_expires:15552000,cookie_update:false,send_page_view:false};
    if (sources.includes(source)) {
      options.campaign_source = source;
      if (['social','organic','cpc','referral','email','paid_social'].includes(medium)) options.campaign_medium = medium;
      if (['rotina_em_familia','volta_as_aulas','educacao_financeira'].includes(campaign)) options.campaign_name = campaign;
    }
    tag('config',id,options);
    tag('event','page_view',{send_to:id});
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }
  for (const [i,choice] of ['no','yes'].entries()) buttons[i].onclick = () => {
    try { localStorage.setItem(key, JSON.stringify({choice,until:Date.now()+15552000000})); } catch {}
    apply(choice);
  };
  window.addEventListener('storage', e => { if (e.key === key || !e.key) apply(read()); });
  document.addEventListener('cb:acao', e => {
    if (enabled && allowed.has(e.detail?.name)) tag('event',e.detail.name,{send_to:id});
  });
  apply(read());
})();

