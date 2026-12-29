(() => {
  'use strict';
  const $=s=>document.querySelector(s);
  const model=window.QuizModel;
  const isQuiz=document.body.classList.contains('quiz');
  const args=new URLSearchParams(location.search);
  const langKey='pawwer:landing-language', adKey='pawwer:advertising-consent';
  const get=k=>{try{return localStorage.getItem(k)}catch{return null}};
  const set=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
  const locale=v=>['es','en'].includes(v)?v:null;
  const specified=locale(args.get('lang'));
  let lang=specified || (isQuiz?'es':locale(get(langKey)) || (navigator.language?.startsWith('en')?'en':'es'));
  let advertising=get(adKey)==='granted';
  let config={preview:true},pixelLoaded=false,viewSent=false;
  const t=(es,en)=>lang==='es'?es:en;
  const legal=(name)=>'https://www.pawwerapp.com/'+(lang==='es'?name:name==='privacidad'?'en/privacy':'en/terms');
  const terms=()=>t(
    'Precios en USD al mes antes de impuestos. El diagnóstico es gratuito. El CRM ofrece 7 días de prueba con tarjeta a negocios elegibles. Si no aplican, se cobra al confirmar. Renovación automática. Cancela antes de terminar la prueba para evitar el primer cargo. Confirma el total y la moneda en el checkout.',
    'Monthly prices in USD before tax. The checkup is free. Eligible businesses can try the CRM for 7 days with a card. Otherwise you pay on confirmation. Plans renew automatically. Cancel before the trial ends to avoid the first charge. Check the total and currency at checkout.');
  const price=id=>{const p=model.plans[id];return p.usd?'US$'+p.usd.toLocaleString('en-US')+t(' al mes',' per month'):t('A cotizar','By quote')};
  const tracking=()=>model.cleanUtm(Object.fromEntries(args),advertising);
  const checkout=id=>{
    const data=tracking();
    if(advertising) for(const item of document.cookie.split('; ')) {
      const [key,val]=item.split('=');
      if(['_fbc','_fbp'].includes(key))data[key.slice(1)]=val;
    }
    return model.checkoutUrl(id,data,advertising);
  };
  function route(path,giro){
    const q=new URLSearchParams({...tracking(),lang});
    const chosen=giro || args.get('giro');
    if(model.validField('giro',chosen))q.set('giro',chosen);
    return path+'?'+q;
  }
  function updateLinks(){
    document.querySelectorAll('[data-route]').forEach(a=>a.href=route(a.dataset.route,a.dataset.giro));
    document.querySelectorAll('[data-legal]').forEach(a=>a.href=legal(a.dataset.legal));
    document.querySelectorAll('[data-plan]').forEach(a=>{
      a.href=config.preview?route('/quiz'):checkout(a.dataset.plan);
    });
  }
  function event(name) {
    if(!advertising || config.preview || !pixelLoaded || !['PageView','ViewContent','InitiateCheckout'].includes(name))return;
    window.fbq('track',name,{content_name:isQuiz?'PAWWER checkup':'PAWWER CRM'},{eventID:crypto.randomUUID()});
  }
  function initPixel(){
    if(!advertising || config.preview || !config.pixelId || location.hostname!=='getpawwer.app')return;
    // A Pixel page view includes the URL. Do not initialize on arbitrary query data.
    if ([...args].some(([key,value])=>key==='lang' ? !locale(value) :
      key==='giro' ? !model.validField('giro',value) : tracking()[key]!==value))return;
    if(!pixelLoaded){
      const q=window.fbq=(...params)=>q.callMethod?q.callMethod(...params):q.queue.push(params);
      q.push=q;q.loaded=true;q.version='2.0';q.queue=[];window._fbq=q;
      const script=document.createElement('script');script.async=true;
      script.src='https://connect.facebook.net/en_US/fbevents.js';document.head.append(script);
      q('set','autoConfig',false,config.pixelId);q('init',config.pixelId);pixelLoaded=true;
    }
    window.fbq('consent','grant');
    if(!viewSent){viewSent=true;event('PageView');event('ViewContent')}
  }
  $('#privacy').onclick=()=>$('#consent').showModal();
  $('#consent').onclose=()=>{
    const v=$('#consent').returnValue;
    if(!['granted','rejected'].includes(v))return;
    set(adKey,v);advertising=v==='granted';
    if(!advertising&&pixelLoaded)window.fbq('consent','revoke');
    if(advertising)initPixel();
    updateLinks();
  };
  document.addEventListener('click',e=>{
    if(e.target.closest('a[data-checkout]'))event('InitiateCheckout');
  });
  function render(){
    document.documentElement.lang=t('es-MX','en');
    document.title=(isQuiz?t('Diagnóstico de ventas gratis','Free sales checkup'):t('Marketing, atención y ventas con IA','AI marketing, support and sales'))+' | PAWWER';
    document.querySelectorAll('[data-en]').forEach(el=>{
      el.dataset.es??=el.textContent;
      el.textContent=t(el.dataset.es,el.dataset.en);
    });
    document.querySelectorAll('[data-label]').forEach(el=>{
      el.dataset.labelEs??=el.getAttribute('aria-label');
      el.setAttribute('aria-label',t(el.dataset.labelEs,el.dataset.label));
    });
    $('#lang').textContent=t('EN','ES');
    $('#lang').setAttribute('aria-label',t('Switch to English','Cambiar a español'));
    $('#previewNotice').hidden=!config.preview;
    if(!isQuiz)renderHome();
    updateLinks();
  }
  $('#lang').onclick=()=>{
    lang=t('en','es');set(langKey,lang);
    const url=new URL(location.href);url.searchParams.set('lang',lang);
    history.replaceState(history.state,'',url);
    render();window.dispatchEvent(new Event('localechange'));
  };
  window.Pawwer={t,terms,price,checkout,legal,tracking,route,get lang(){return lang},get preview(){return config.preview}};
  // The campaign route starts in Spanish even if the root picked another language.
  const settings=fetch('/api/meta-config',{cache:'no-store',signal:AbortSignal.timeout(3500)})
    .then(r=>r.ok?r.json():null).catch(()=>null);
  let demo=0,partner=0,creativeLang=null;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let still=reduced.matches,visible=false;
  function motion(){
    const video=$('.example video'), control=$('#motion');
    document.body.classList.toggle('still',still);
    control.setAttribute('aria-label',still?t('Reanudar movimiento','Resume motion'):t('Pausar movimiento','Pause motion'));
    control.innerHTML='<svg viewBox="0 0 24 24"><path d="'+(still?'M7 5l12 7L7 19Z':'M9 6v12M15 6v12')+'"/></svg>';
    if(!still && visible && !document.hidden){
      if(!video.src)video.src='/assets/gastronomia.mp4';
      video.play().catch(()=>{});
    }else video.pause();
  }
  function sample(){
    const lines=[
      t('¿Tienen servicio para un evento de 30 personas el sábado?','Can you cater an event for 30 people on Saturday?'),
      t('Solicitud de evento · 30 personas. El equipo de pedidos debe confirmar la hora y la ubicación.','Event inquiry · 30 guests. The orders team needs to confirm time and location.'),
      t('Gracias por escribirnos. ¿A qué hora sería el evento y en qué zona? Así podemos revisar disponibilidad.','Thanks for getting in touch. What time and area do you have in mind? We can check availability for you.')
    ];
    const actions=[t('Asignar al equipo','Assign to team'),t('Preparar respuesta','Draft a reply'),t('Repetir ejemplo','Replay example')];
    $('#sample').innerHTML='<small>0'+(demo+1)+' / 03 · '+[t('Mensaje','Inquiry'),t('Asignado','Assigned'),t('Borrador','Draft')][demo]+'</small><p>'+lines[demo]+'</p><button class="btn white">'+actions[demo]+'</button>';
    $('#sample button').onclick=()=>{demo=(demo+1)%3;sample();$('#sample button').focus({preventScroll:true})};
  }
  function creative(){
    const es=(creativeLang||lang)==='es';
    $('#creativeLang').textContent=es?'English':'Español';
    $('#creativeCopy').lang=es?'es':'en';
    $('#creativeCopy').textContent=es?'“¿Ya probaste el menú de primavera? Reserva tu mesa.”':'“Have you tried our spring menu? Book your table.”';
  }
  function choosePartner(){
    const options=[
      ['executive-wolf',t('Estrategia','Strategy'),t('Organiza las prioridades de tu campaña.','Organize your campaign priorities.')],
      ['realtor-rabbit',t('Ventas','Sales'),t('Define el siguiente paso de cada conversación.','Decide what to do next with each lead.')],
      ['zebra-strategist',t('Contenido','Content'),t('Explora otros ángulos para tus publicaciones.','Explore new angles for your posts.')]
    ];
    $('#partners').innerHTML=options.map((o,i)=>'<button aria-pressed="'+(i===partner)+'">'+o[1]+'</button>').join('');
    $('#partnerMascot').src='/assets/'+options[partner][0]+'.png';
    $('#partnerTagline').textContent=options[partner][2];
    $('#partners').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{partner=i;choosePartner();$('#partners').children[i].focus({preventScroll:true})});
  }
  function renderHome(){
    sample();creative();choosePartner();motion();
    $('#prices').innerHTML=['starter','pro','enterprise'].map(id=>{
      const p=model.plans[id];
      return '<article><h3>'+p[lang]+'</h3><p>'+t('Hasta '+p.seats+' integrantes','Up to '+p.seats+' team members')+'</p><strong>'+price(id)+'</strong><a class="textLink arrow" href="'+t('https://www.pawwerapp.com/planes/','https://www.pawwerapp.com/en/plans/')+p.es.toLowerCase()+'">'+t('Qué incluye','What’s included')+'</a><a class="btn primary" data-plan="'+id+'" '+(config.preview?'':'data-checkout')+'>'+ (config.preview?t('Evaluar mi equipo','Assess my team'):t('Elegir ','Choose ')+p[lang])+'</a></article>';
    }).join('');
    $('#terms').textContent=terms();
    const faqs=[
      [t('¿Qué mide el diagnóstico?','What does the checkup measure?'),t('Revisa respuesta, cobertura, seguimiento, contenido y visibilidad. Recibes prioridades para 30 días. Para calcular pérdidas reales se necesitan tus datos de ventas.','Review response time, coverage, follow-up, content and visibility. Get priorities for the next 30 days. Actual losses require your sales data.')],
      [t('¿Puedo revisar los mensajes antes de enviarlos?','Can I review messages before sending?'),t('Sí. Puedes trabajar de forma manual o habilitar Autopilot en los canales compatibles. Cada respuesta automática de ventas consume un crédito de IA.','Yes. You can work manually or enable Autopilot on supported channels. Each automatic sales reply uses one AI credit.')],
      [t('¿Qué necesito para conectar WhatsApp?','What do I need to connect WhatsApp?'),t('Un número del negocio que puedas autorizar. Las políticas del canal pueden exigir plantillas aprobadas y cargos por iniciar conversaciones.','A business number you can authorize. Channel policies may require approved templates and fees to start conversations.')],
      [t('¿Cómo cancelo?','How do I cancel?'),t('En el CRM abre Mi empresa y entra en Tu plan y créditos. Cancela antes de la próxima renovación.','In the CRM, open My business and go to Your plan and credits. Cancel before the next renewal.')]
    ];
    $('#faq').innerHTML=faqs.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('');
  }
  if(!isQuiz){
    $('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',String($('#links').classList.toggle('open')));
    const closeMenu=()=>{$('#links').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')};
    $('#links').onclick=closeMenu;
    document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
    $('#creativeLang').onclick=()=>{creativeLang=(creativeLang||lang)==='es'?'en':'es';creative()};
    $('#motion').onclick=()=>{still=!still;motion()};
    reduced.onchange=e=>{still=e.matches;motion()};
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;motion()}).observe($('.example'));
    document.addEventListener('visibilitychange',motion);
  }
  render();
  settings.then(data=>{
    if(!data)return;
    config=data;
    if(!isQuiz && !locale(get(langKey)) && !specified && locale(config.locale)) lang=config.locale;
    if(!isQuiz)render();else $('#previewNotice').hidden=!config.preview;
    if(!config.preview && config.pixelId && !get(adKey)) $('#consent').showModal();
    initPixel();
  });
})();
