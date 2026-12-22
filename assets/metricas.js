// GA4 apenas no site público, após escolha afirmativa do responsável.
(() => {
  'use strict';
  const id = 'G-HM6197YY7S';
  const key = 'mc.metricas.v1';
  const origin = 'https://missaocrescer.com.br';
  const canonical = document.querySelector('link[rel=canonical]')?.href;
  if (location.origin !== origin || canonical !== origin + location.pathname || self !== top) return;
  const allowed = new Set(['clique_demonstracao','clique_quadro','inicio_demo_escola','inicio_demo_tela',
    'aprovacao_demo','conclusao_demo','quadro_pronto','impressao_solicitada','recompensa_escolhida','kit_pdf_gerado',
    'cidade_construir','cidade_rodada','abrir_materiais','abrir_aplicativo','ver_cidade','simular_meta','avatar_salvar_clique',
    'avatar_imagem_clique','quadro_personalizar_clique','modelo_a4_clique','rotina_visual_clique','semanal_pdf_clique']);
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
    recordPage();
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
  // Somente IDs públicos fixos. Não ler texto, nome, saldo ou configurações da família.
  const models = new Set(["rotina-infantil-3-a-4-anos", "rotina-infantil-5-a-7-anos", "rotina-infantil-8-a-11-anos", "rotina-infantil-12-anos-ou-mais", "rotina-matinal-infantil", "rotina-noturna-infantil", "rotina-infantil-de-ferias", "quadro-semanal-infantil-em-branco", "quadro-diario-infantil-em-branco", "quadro-semanal-economia-de-tinta", "colecao-quadros-de-rotina","meu-primeiro-cofrinho","metas-financeiras","tabela-de-mesada", "fichas","lojinha","minhas-moedas","padaria","cidade-de-papel"]);
  const actions = {'kit-land-pdf':'modelo_a4_clique','rv-pdf':'rotina_visual_clique','kit-week-pdf':'semanal_pdf_clique'};
  document.addEventListener('click', e => {
    if (!enabled) return;
    const button = e.target.closest('button');
    if (button && Object.hasOwn(actions,button.id)) window.cbEvent(actions[button.id]);
    if (button?.hasAttribute('data-comprar')) window.cbEvent('cidade_construir');
    if (button?.hasAttribute('data-turno')) window.cbEvent('cidade_rodada');
    const a = e.target.closest('a[href]');
    if (!a || a.origin !== origin) return;
    const model = a.pathname.match(/^\/materiais-gratuitos\/pdfs\/missao-crescer-([a-z0-9-]+)\.pdf$/)?.[1];
    if (models.has(model)) tag('event','quadro_pdf_clique',{send_to:id,modelo:model});
    if (a.pathname==='/quadro-de-rotina/' && ['#personalizar','#quadro-semanal'].includes(a.hash)) window.cbEvent('quadro_personalizar_clique');
  });
  document.getElementById('simulador')?.addEventListener('change',()=>window.cbEvent('simular_meta'));
  const studio=document.getElementById('estudio');
  if (studio) {
    const connect = () => {
      const doc=studio.contentDocument;
      if (!doc || doc.documentElement.dataset.mcConnected) return;
      doc.documentElement.dataset.mcConnected='1';
      doc.addEventListener('click',e=>{
        if(e.target.closest('#save')) window.cbEvent('avatar_salvar_clique');
        if(e.target.closest('#download')) window.cbEvent('avatar_imagem_clique');
      });
    };
    studio.addEventListener('load',connect);
    connect();
  }
  let viewed=false;
  function recordPage() {
    const event = {'/materiais-gratuitos/':'abrir_materiais','/aplicativo/':'abrir_aplicativo','/cidade-virtual/':'ver_cidade'}[location.pathname];
    if (enabled && event && !viewed) {window.cbEvent(event);viewed=true;}
  }
  apply(read());
})();

