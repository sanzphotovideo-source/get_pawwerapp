// Shared by the browser and the Preview endpoint. No open-text answers or personal data.
(function () {
  'use strict';
  const fields = {
    giro: ['inmobiliaria','autos','clinica','restaurante','funeraria','tienda','servicios','otro'],
    canal: ['wa','ig','fb','referidos','pocos'],
    responsable: ['yo','equipo','nadie'],
    tiempo: ['minutos','horas','manana'],
    senales: ['final','irregular','competencia','ninguna'],
    satisfaccion: ['1','2','3','4','5'],
    intentos: ['manual','agencia','anuncios','crm','nada'],
    auditoria: ['ads','constancia','google','seguimiento','ninguna'],
    control: ['total','veto'],
    equipo: ['solo','2-3','4-5','6-25','26-50','51+'],
    presupuesto: ['bajo','medio','alto','pendiente'],
    precio: ['ok','revisar','dudas'],
    plazo: ['semana','mes','exploro']
  };
  const multi = ['senales','auditoria'];
  const plans = {
    starter: {usd:99, seats:3, es:'Esencial', en:'Essential'},
    pro: {usd:349, seats:25, es:'Escala', en:'Scale'},
    enterprise: {usd:1999, seats:50, es:'Empresarial', en:'Enterprise'},
    agency: {usd:null, seats:null, es:'Cotización de equipo', en:'Team quote'}
  };
  function validField(key, value) {
    if (!Object.hasOwn(fields,key)) return false;
    if (!multi.includes(key)) return fields[key].includes(value);
    return Array.isArray(value) && value.length>0 && value.length<=fields[key].length
      && new Set(value).size===value.length && (!value.includes('ninguna') || value.length===1)
      && value.every(v=>fields[key].includes(v));
  }
  function validAnswers(a) {
    return Boolean(a && typeof a==='object' && !Array.isArray(a)
      && Object.keys(a).length===Object.keys(fields).length
      && Object.keys(fields).every(k=>Object.hasOwn(a,k) && validField(k,a[k])));
  }
  function recommend(a) {
    if (!validField('equipo',a.equipo)) return null;
    return ['solo','2-3'].includes(a.equipo) ? 'starter'
      : ['4-5','6-25'].includes(a.equipo) ? 'pro' : a.equipo==='26-50' ? 'enterprise' : 'agency';
  }
  function diagnose(a) {
    if (!validAnswers(a)) throw new Error('answers');
    // Five observed habits, equal weights. The priority determines the first action only.
    const habits = {
      rapidez:a.tiempo==='minutos',
      cobertura:a.responsable!=='nadie',
      seguimiento:a.auditoria.includes('seguimiento'),
      constancia:a.auditoria.includes('constancia') && !a.senales.includes('irregular'),
      visibilidad:a.auditoria.includes('google') || a.auditoria.includes('ads')
    };
    const order = a.canal==='pocos' ? ['visibilidad','constancia','seguimiento','rapidez','cobertura']
      : a.giro==='funeraria' ? ['cobertura','rapidez','seguimiento','visibilidad','constancia']
      : ['rapidez','seguimiento','cobertura','constancia','visibilidad'];
    const focus=order.find(k=>!habits[k]) || 'medicion';
    return {habits, score:Object.values(habits).filter(Boolean).length*20,focus,plan:recommend(a)};
  }
  const utmKeys=['utm_source','utm_medium','utm_campaign','utm_term','utm_content'];
  const adKeys=['gclid','gbraid','wbraid','fbclid','msclkid','fbc','fbp'];
  function cleanUtm(input,consent=false) {
    const result={};
    for (const k of consent===true ? [...utmKeys,...adKeys] : utmKeys) {
      const v=input?.[k];
      if (typeof v!=='string' || !/^[\p{L}\p{N}._-][\p{L}\p{N}._ -]{0,99}$/u.test(v)) continue;
      if (utmKeys.includes(k) && /\d{9,}/.test(v.replace(/[ -]/g,''))) continue;
      result[k]=v;
    }
    return result;
  }
  function checkoutUrl(plan, attribution, consent=false) {
    if (!Object.hasOwn(plans,plan) || !plans[plan].usd) return null;
    const p=new URLSearchParams({plan,periodo:'mensual',...cleanUtm(attribution,consent)});
    if(consent===true) p.set('ad_consent','granted');
    return 'https://crm.pawwerapp.com/?'+p;
  }
  const api={fields,plans,multi,validField,validAnswers,diagnose,recommend,cleanUtm,checkoutUrl};
  if (typeof module!=='undefined') module.exports=api;
  else window.QuizModel=api;
})();
