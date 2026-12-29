(() => {
  'use strict';
  const site=window.Pawwer, {t,price,terms}=site;
  const {fields,plans,validField,validAnswers,multi,diagnose,recommend,cleanUtm}=window.QuizModel;
  const keys=Object.keys(fields), $=s=>document.querySelector(s);
  const root=$('#screen'), query=new URLSearchParams(location.search);
  const incoming=query.get('giro');
  let answers=validField('giro',incoming)?{giro:incoming}:{};
  const STEPS=keys.length+1,REPORT=STEPS;
  // Only fixed choices survive a reload of this history entry. No fields or tokens.
  if(history.state?.quiz){
    for(const k of keys)if(validField(k,history.state.choices?.[k]))answers[k]=history.state.choices[k];
  }
  function safeStep(n){
    const first=keys.findIndex(k=>!validField(k,answers[k]));
    return Math.max(0,Math.min(Number(n)||0,first<0?REPORT:first+1));
  }
  let step=safeStep(history.state?.step);
  let busy=false, flow={},generation=0;
  const business=()=>answers.giro==='restaurante'?t('Restaurantes','Restaurants'):
    answers.giro==='funeraria'?t('Funerarias','Funeral home teams'):t('Tu negocio','Your business');
  function context(){
    return {
      restaurante:[t('Recibir pedidos','Take orders'),t('Confirma horario, número de personas y zona de entrega antes de cotizar.','Confirm time, party size and delivery area before quoting.'),t('pedidos confirmados','confirmed orders')],
      funeraria:[t('Coordinar la guardia','Coordinate coverage'),t('Asigna la guardia y ofrece una llamada privada. Deja los casos delicados y las cotizaciones a una persona.','Assign the on-call advisor and offer a private call. Leave sensitive cases and quotes to a person.'),t('llamadas atendidas por el equipo','calls handled by your team')],
      inmobiliaria:[t('Agendar visitas','Schedule tours'),t('Pregunta por zona y tipo de propiedad antes de proponer una visita.','Ask about area and property type before suggesting a tour.'),t('visitas agendadas','tours booked')],
      autos:[t('Organizar pruebas de manejo','Arrange test drives'),t('Confirma el modelo de interés y ofrece dos horarios para una prueba.','Confirm the vehicle and offer two test-drive times.'),t('pruebas agendadas','test drives booked')],
      clinica:[t('Organizar la agenda','Manage bookings'),t('Ofrece horarios y deriva las consultas clínicas a un profesional por un canal privado.','Offer open slots and route medical questions to a professional privately.'),t('citas confirmadas','confirmed bookings')],
      tienda:[t('Confirmar disponibilidad','Check availability'),t('Pregunta qué producto busca y confirma existencias antes de ofrecer la entrega.','Ask which item they need and verify stock before offering delivery.'),t('compras confirmadas','confirmed orders')],
      servicios:[t('Preparar cotizaciones','Prepare quotes'),t('Define el alcance del servicio y acuerda una fecha para enviar la propuesta.','Clarify the scope and agree on a date to send the proposal.'),t('cotizaciones aceptadas','accepted quotes')],
      otro:[t('Definir el próximo paso','Set the next step'),t('Confirma qué necesita el cliente y acuerda cuándo volverás a escribirle.','Confirm what your customer needs and agree on a time to follow up.'),t('consultas resueltas','resolved inquiries')]
    }[answers.giro||'otro'];
  }
  function questions(){
    const plan=plans[recommend(answers)];
    const priceTitle=plan?.usd?t('¿Te funciona este precio de referencia?','Does this list price fit your needs?'):t('¿Necesitas una cotización a medida?','Do you need a custom quote?');
    return {
      giro:[t('¿A qué se dedica tu negocio?','What does your business do?'),t('Elige el giro que más se parece al tuyo.','Pick the closest match.'),
        t(['Inmobiliaria','Autos','Clínica','Restaurante','Funeraria','Tienda','Servicios','Otro'],['Real estate','Automotive','Clinic','Restaurant','Funeral home','Store','Services','Other'])],
      canal:[t('¿Por dónde llegan más consultas?','Where do most inquiries come from?'),context()[1],
        t(['WhatsApp','Instagram','Facebook','Recomendaciones','Casi no llegan consultas'],['WhatsApp','Instagram','Facebook','Referrals','We rarely get inquiries'])],
      responsable:[t('¿Quién suele contestar?','Who usually replies?'),answers.giro==='funeraria'?t('Piensa en el turno de guardia de tu funeraria.','Think about your on-call team.'):t('Piensa en el momento de mayor actividad.','Think about your busiest time.'),
        t(['Yo','Mi equipo','Fuera de horario, nadie'],['I do','My team','Nobody after hours'])],
      tiempo:[t('¿Cuánto tardan en dar la primera respuesta?','How long does the first reply take?'),t('Elige lo que ocurre en un día normal.','Choose what usually happens on a typical day.'),
        t(['Unos minutos','Varias horas','Hasta el día siguiente o más'],['A few minutes','Several hours','The next day or later'])],
      senales:[t('¿Qué te pasa con frecuencia?','What happens regularly?'),t('Marca todas las que apliquen.','Select all that apply.'),
        t(['Dejo el marketing para el final del día','Publico de forma irregular','Mi competencia suele responder primero','Ninguna de estas'],['I leave marketing until the end of the day','I post irregularly','Competitors usually reply first','None of these'])],
      satisfaccion:[t('¿Qué tan satisfecho estás con tu seguimiento?','How happy are you with your follow-up?'),t('Piensa en las últimas cuatro semanas.','Think about the last four weeks.'),['1','2','3','4','5']],
      intentos:[t('¿Qué has probado más recientemente?','What have you tried most recently?'),t('Partiremos de lo que ya conoces.','We’ll build on what you know.'),
        t(['Notas o una hoja de cálculo','Una agencia','Anuncios pagados','Otro CRM','Nada todavía'],['Notes or spreadsheets','An agency','Paid ads','Another CRM','Nothing yet'])],
      auditoria:[t('¿Qué tienes en marcha hoy?','What do you have in place today?'),t('Marca todas las que funcionan actualmente.','Select everything currently in use.'),
        t(['Anuncios activos','Publicaciones constantes','Mi negocio aparece en Google','Seguimiento de cada contacto','Ninguna de estas'],['Active ads','Consistent posts','My business appears on Google','Follow-up for each lead','None of these'])],
      control:[t('¿Quién debe aprobar las respuestas?','Who should approve replies?'),t('Tu elección orienta la recomendación. Aquí no se activa ningún envío.','This shapes your recommendation. Nothing is sent here.'),
        t(['Quiero revisar cada respuesta','Autopilot puede responder y yo puedo intervenir'],['I want to approve every reply','Autopilot can reply and I can take over'])],
      equipo:[t('¿Cuántas personas usarían el CRM?','How many people would use the CRM?'),t('Inclúyete. Separamos los rangos según los lugares de cada plan.','Include yourself. The ranges account for plan seat limits.'),
        t(['Solo yo','2 a 3','4 a 5','6 a 25','26 a 50','Más de 50'],['Just me','2 to 3','4 to 5','6 to 25','26 to 50','More than 50'])],
      presupuesto:[t('¿Qué presupuesto mensual tienes para marketing?','What’s your monthly marketing budget?'),t('En pesos mexicanos. Es una referencia para tu guía, no una autorización de gasto.','In Mexican pesos. This guides the advice and does not authorize spending.'),
        t(['Menos de $2,000 MXN','$2,000 a $5,000 MXN','Más de $5,000 MXN','Prefiero no indicarlo'],['Under MXN $2,000','MXN $2,000–$5,000','More than MXN $5,000','Prefer not to say'])],
      precio:[priceTitle,t('Por tamaño de equipo. No se ha activado ningún plan.','Based on team size. No plan has been activated.'),
        t(['Me interesa','Quiero comparar opciones','Tengo dudas sobre el costo'],['I’m interested','I’d like to compare options','I have questions about pricing'])],
      plazo:[t('¿Cuándo te gustaría empezar?','When would you like to start?'),t('La guía se adapta a tu ritmo.','Your plan will reflect your timing.'),
        t(['Esta semana','Este mes','Solo estoy explorando'],['This week','This month','Just exploring'])]
    };
  }
  const back=()=>'<button class="back" data-action="back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H3m7-7-7 7 7 7"/></svg>'+t('Atrás','Back')+'</button>';
  const primary=(action,label)=>'<button type="button" class="btn primary arrow" data-action="'+action+'">'+label+'</button>';
  const heading=(title)=>'<h1 tabindex="-1" id="title">'+title+'</h1>';
  const aside=(text)=>'<aside class="tip"><img src="/assets/katie-aprobada.webp" alt="Katie"><p>'+text+'</p></aside>';
  function welcome(){
    const restaurant=answers.giro==='restaurante', funeral=answers.giro==='funeraria';
    const msg=restaurant?t('¿Puedo encargar comida para 20 personas este sábado?','Can I order food for 20 people this Saturday?')
      : funeral?t('¿Hay un asesor de guardia que pueda llamarme?','Can an on-call advisor call me?'):t('Hola, ¿me podrían compartir más información?','Hi, could you send me more information?');
    const hook=restaurant?t('Mientras estás atendiendo tu negocio, ¿quién atiende los mensajes de tus clientes?','While you’re running the restaurant, who answers customer messages?'):
      funeral?t('Cuando alguien pide información urgente, cada minuto importa. ¿Tu equipo puede responder a tiempo?','When someone needs urgent information, every minute counts. Can your team respond in time?'):
      t('Descubre dónde se detiene una consulta y qué hacer durante los próximos 30 días.','Find out where inquiries stall and what to do over the next 30 days.');
    return '<section class="welcome wrap"><div><small>'+t('Diagnóstico gratuito','Free checkup')+' &nbsp; / &nbsp; '+business()+'</small>'+
      heading(t('¿Cuántos clientes pierdes <em>por no contestar a tiempo?</em>','How many customers do you lose <em>by replying too late?</em>'))+
      '<p>'+hook+'</p>'+primary('start',t('Haz el diagnóstico gratis','Get your free checkup'))+
      '<p class="sub">'+t('Plan de acción de 30 días · Sin tarjeta ni registro','30-day action plan · No card or signup')+'</p></div>'+
      '<figure><img fetchpriority="high" src="/assets/'+(restaurant?'gastronomia':funeral?'katie-equipo':'katie-aprobada')+'.webp" alt="">'+
      '<figcaption><small>'+t('Mensaje de ejemplo','Example message')+'<time>10:00 '+t('p. m.','PM')+'</time></small>'+msg+'</figcaption></figure></section>';
  }
  function planCard(id){
    const p=plans[id];
    return '<div class="quote"><div><b>'+p[site.lang]+'</b><p>'+(p.seats?t('Hasta '+p.seats+' integrantes','Up to '+p.seats+' users'):t('Más de 50 integrantes','Over 50 users'))+'</p></div><strong>'+price(id)+'</strong></div>'+
      (p.usd?'<p class="smallprint">'+terms()+'</p>':'<p class="smallprint">'+t('El precio y las condiciones se confirman con ventas.','Ask sales about pricing and terms.')+'</p>');
  }
  function question(){
    const k=keys[step-1], more=multi.includes(k),[title,description,labels]=questions()[k];
    const picked=answers[k];
    const selected=v=>more?picked?.includes(v):picked===v;
    const tip=k==='tiempo' && answers.responsable==='nadie'?t('La hora de llegada y la primera respuesta permiten medir cuánto espera cada persona.','Compare arrival and first response times to see how long customers wait.'):
      k==='control'?t('Puedes empezar con una sola consulta frecuente y decidir cuáles siempre pasan al equipo.','Start with one common inquiry. Decide which questions should always go to your team.'):null;
    return '<section class="stage"><div class="progress">'+back()+'<progress value="'+step+'" max="'+STEPS+'" aria-label="'+t('Progreso','Progress')+'"></progress><b>'+step+' / '+STEPS+'</b></div>'+
      '<div class="question"><small>'+business()+'</small>'+heading(title)+'<p>'+description+'</p>'+
      (k==='precio'?planCard(recommend(answers)):'')+
      '<div class="choices '+(k==='satisfaccion'?'scale':labels.length>=6?'two':'')+'" role="group" aria-labelledby="title">'+
      fields[k].map((v,i)=>'<button class="choice" data-value="'+v+'" aria-pressed="'+!!selected(v)+'">'+labels[i]+'<i aria-hidden="true"></i></button>').join('')+'</div>'+
      (k==='satisfaccion'?'<div class="ends"><span>'+t('Nada','Not at all')+'</span><span>'+t('Mucho','Very happy')+'</span></div>':'')+
      (more?'<p role="alert" id="error"></p>'+primary('next',t('Continuar','Continue')):'')+
      (tip?aside(tip):'')+'</div></section>';
  }

  function report(){
    const a=answers,{focus,habits,score,plan}=diagnose(a),[task,advice,metric]=context();
    const channel=questions().canal[2][fields.canal.indexOf(a.canal)];
    const label=a.canal==='pocos'?t('tu canal principal','your main channel'):channel;
    const actions={
      rapidez:t(['Tiempo de respuesta','Acorta la primera espera','Prepara una respuesta para la pregunta más común. Revisa cuánto tarda en salir en '+label+'.'],['Response time','Shorten the first wait','Prepare a reply for the most common question. Check how long it takes to send it on '+label+'.']),
      cobertura:t(['Cobertura','Organiza la atención fuera de horario','Define quién recibe una consulta nocturna y a qué hora se devuelve la llamada.'],['Coverage','Arrange after-hours coverage','Decide who receives after-hours inquiries and when they call back.']),
      seguimiento:t(['Seguimiento','Pon fecha al siguiente paso','Registra cada consulta en Contactos con un responsable y una tarea de seguimiento.'],['Follow-up','Schedule the next step','Give every inquiry an owner and a follow-up task in Contacts.']),
      constancia:t(['Constancia','Ordena tu calendario de contenido','Convierte una pregunta frecuente en una publicación semanal con una invitación a conversar.'],['Consistency','Plan your content','Turn one common question into a weekly post that invites a conversation.']),
      visibilidad:t(['Visibilidad','Haz más fácil que te encuentren','Revisa tu ficha de Google y publica un modo de contacto que puedas atender.'],['Visibility','Make it easier to find you','Review your Google listing and add a contact channel you can cover.']),
      medicion:t(['Medición','Mide qué consultas avanzan','Cruza el origen de cada conversación con las etapas de tu pipeline y revisa los cierres.'],['Measurement','See which inquiries progress','Compare conversation sources with pipeline stages and review closed deals.'])
    };
    const note=a.control==='total'||a.giro==='funeraria'||a.giro==='clinica'||['referidos','pocos'].includes(a.canal)
      ?t('Revisa los textos con tu equipo antes de contestar.','Review drafts with your team before replying.')
      :t('Puedes configurar Autopilot para consultas frecuentes si el canal está conectado. Cada respuesta automática de ventas usa un crédito de IA.','Set up Autopilot for FAQs on a connected channel. Each automated sales reply uses one AI credit.');
    const audit=t('Cuenta 20 puntos por cada práctica declarada. Respuesta en minutos, cobertura fuera de horario, seguimiento, publicaciones constantes y presencia en Google o anuncios. Es una guía basada en tus respuestas. Para estimar ventas perdidas necesitaríamos datos reales.','Each reported practice is worth 20 points. We check replies in minutes, after-hours coverage, follow-up, consistent posts and Google presence or ads. This guide is based on your answers. Estimating lost sales requires actual sales data.');
    const firstTask=a.intentos==='manual'?t('Pasa las oportunidades abiertas de tus notas al CRM.','Bring open requests from your notes into the CRM.'):
      a.intentos==='crm'?t('Revisa los contactos sin actividad en tu CRM actual.','Review idle leads in your current CRM.'):
      a.intentos==='agencia'?t('Acuerda con tu agencia quién responde después del anuncio.','Agree with your agency on who replies after an ad.'):
      a.intentos==='anuncios'?t('Identifica qué anuncio originó cada conversación.','Identify the ad behind each conversation.'):
      t('Empieza con un canal y un responsable.','Start with one channel and one owner.');
    const kickoff=a.plazo==='semana'?t('Esta semana','This week'):a.plazo==='mes'?t('Este mes','This month'):t('Para explorar','While exploring');
    const review=Number(a.satisfaccion)<=2?t('Revisa primero las consultas que quedaron sin respuesta.','Review unanswered inquiries first.'):t('Elige una conversación que sí avanzó para usarla como guía.','Choose a conversation that progressed as your example.');
    const steps=[
      [t('Días 1–7','Days 1–7'),task,firstTask+' '+advice],
      [t('Días 8–14','Days 8–14'),a.equipo==='solo'?t('Contactos y citas','Contacts and bookings'):t('Equipo y seguimiento','Team and follow-up'),
        (a.equipo==='solo'?t('Agenda tu siguiente contacto en el CRM.','Schedule your next contact in the CRM.'):t('Asigna responsables y separa el seguimiento por sucursal cuando aplique.','Assign owners and organize follow-up by branch where relevant.'))+' '+note],
      [t('Días 15–21','Days 15–21'),t('Contenido y Planner','Content and Planner'),
        (a.giro==='funeraria'?t('Publica los horarios de atención y cómo solicitar una llamada privada.','Share office hours and how to request a private call.'):t('Crea una publicación con la respuesta a una duda frecuente y prográmala en Planner.','Create a post answering a common question and schedule it in Planner.'))+
        ' '+(a.presupuesto==='bajo'||a.presupuesto==='pendiente'?t('Empieza con tus canales orgánicos.','Start with organic channels.'):t('Evalúa consultas útiles antes de aumentar la inversión.','Review qualified inquiries before increasing spend.'))],
      [t('Días 22–30','Days 22–30'),t('Revisión del pipeline','Pipeline review'),t('Compara consultas y '+metric+' por canal. Revisa los casos sin avance.','Compare inquiries and '+metric+' by channel. Review stalled cases.')]
    ];
    return '<section class="report">'+back()+'<small>'+business()+' / '+t('Tu prioridad','Your priority')+'</small>'+heading(actions[focus][1])+
      '<p>'+actions[focus][2]+'</p><div class="score"><div><strong>'+score+'<span>/100</span></strong><p>'+t('Índice orientativo de seguimiento','Indicative follow-up score')+'</p></div><ul>'+
      Object.entries(habits).map(([id,yes])=>'<li>'+actions[id][0]+'<b class="'+(yes?'yes':'gap')+'">'+(yes?t('En marcha','In place'):t('Revisar','Review'))+'</b></li>').join('')+
      '</ul></div><details><summary>'+t('Cómo se calcula','How it works')+'</summary><p>'+audit+'</p></details>'+
      aside(kickoff+' · '+review)+
      '<h2>'+t('Tu guía HUELLA de 30 días','Your 30-day HUELLA guide')+'</h2><div class="weeks">'+
      steps.map(([time,h,p])=>'<article><small>'+time+'</small><h3>'+h+'</h3><p>'+p+'</p></article>').join('')+'</div>'+
      '<h2>'+t('Plan por tamaño de equipo','Plan by team size')+'</h2>'+planCard(plan)+
      (a.precio!=='ok'?'<a class="textLink" target="_blank" rel="noreferrer" href="https://www.pawwerapp.com/'+t('','en')+'#planes">'+t('Comparar planes y condiciones','Compare plans and terms')+'</a>':'')+
      '<div class="resultActions">'+(plan==='agency'?'<a class="btn primary" href="https://www.pawwerapp.com/'+t('','en')+'#planes" target="_blank" rel="noreferrer">'+t('Consultar con ventas','Ask sales')+'</a>':
        site.preview?primary('capture',t('Probar registro y pago','Preview signup and checkout')):'<a class="btn primary arrow" data-checkout href="'+site.checkout(plan)+'">'+t('Continuar al checkout','Continue to checkout')+'</a>')+
      '<button class="btn border" data-action="print">'+t('Guardar en PDF','Save as PDF')+'</button></div>'+
      (site.preview?'<p class="smallprint">'+t('Vista previa. El registro solo admite datos de ejemplo y no realiza cobros.','Preview. Signup uses sample data only and never charges you.')+'</p>':'')+
      '<button class="textLink" data-action="reset">'+t('Repetir diagnóstico','Retake checkup')+'</button></section>';
  }

  function capture(){
    const email='demo+'+answers.giro+'@example.com', phone=answers.giro==='funeraria'?'5500000002':'5500000001';
    return '<section class="report narrow">'+back()+'<small>'+t('Simulación privada','Private simulation')+'</small>'+
      heading(t('Prueba tu registro','Preview signup'))+
      '<p>'+t('Usa solo los datos ficticios del ejemplo. No se creará una cuenta real ni se enviarán mensajes.','Only use the sample details. No actual account or message will be created.')+'</p>'+
      '<form id="lead" autocomplete="off"><label>'+t('Correo de ejemplo','Sample email')+
      '<input required type="email" name="email" value="'+email+'" maxlength="76" pattern="[a-zA-Z0-9._+\\-]+@example\\.com" autocomplete="off"></label>'+
      '<label>WhatsApp '+t('de ejemplo','example')+'<input required type="tel" name="phone" value="'+phone+'" maxlength="10" pattern="55000000[0-9]{2}" autocomplete="off"></label>'+
      '<input hidden name="website" tabindex="-1" autocomplete="off">'+
      '<label><input name="contact" type="checkbox" required>'+t('Acepto el uso de estos datos para preparar mi diagnóstico de ejemplo.','I agree to the use of these details for this sample checkup.')+'</label>'+
      '<a target="_blank" rel="noreferrer" class="textLink" href="'+site.legal('privacidad')+'">'+t('Aviso de privacidad','Privacy notice')+'</a>'+
      '<label><input name="marketingEmail" type="checkbox">'+t('Quiero recibir novedades por correo (opcional).','Email me product updates (optional).')+'</label>'+
      '<label><input name="marketingWhatsApp" type="checkbox">'+t('Quiero recibir novedades por WhatsApp (opcional).','Send me updates via WhatsApp (optional).')+'</label>'+
      '<p id="error" role="alert"></p><button type="submit" class="btn primary">'+t('Continuar con datos ficticios','Continue with sample data')+'</button></form></section>';
  }
  function checkout(){
    const id=recommend(answers);
    return '<section class="report narrow">'+back()+'<small>'+t('Simulación · Sin cargos','Simulation · No charges')+'</small>'+
      heading(step===16?t('Revisa tu plan','Review your plan'):step===17?t('Simula el pago','Preview payment'):t('Fin de la simulación','Simulation complete'))+planCard(id)+
      (step===16?'<p class="smallprint">'+t('En el CRM, abre Mi empresa → Tu plan y créditos para cancelar.','In the CRM, visit My business → Your plan and credits to cancel.')+'</p>'+primary('register',t('Simular registro','Simulate signup')):step===17?
        '<p>'+t('Selecciona un proveedor de ejemplo. La disponibilidad real depende del checkout.','Choose a sample provider. Actual availability depends on checkout.')+'</p><div class="resultActions">'+primary('mercadopago','Mercado Pago')+'<button type="button" class="btn white" data-action="paypal">PayPal</button></div>':
        '<p>'+t('Has recorrido el flujo de ','You went through the ')+(flow.provider==='paypal'?'PayPal':'Mercado Pago')+t(' en modo demostración. No se envió un pago ni se activó una cuenta o prueba.',' demo. No payment was submitted and no account or trial was activated.')+'</p>'+
        primary('report',t('Volver al diagnóstico','Back to results')))+
      '<p id="error" role="alert"></p></section>';
  }
  function save(replace){
    history[replace?'replaceState':'pushState']({quiz:true,step,choices:answers},'',location.href);
  }
  function paint(focus=true){
    root.innerHTML=step===0?welcome():step<REPORT?question():step===REPORT?report():step===15?capture():checkout();
    if(focus){
      window.scrollTo({top:0,behavior:'instant'});
      $('#title').focus({preventScroll:true});
    }
  }
  function go(n){
    if(busy)return;
    const replace=step>=REPORT && n>=REPORT;
    if(n<=REPORT)flow={};
    step=n;save(replace);paint();
  }
  function choose(button){
    const k=keys[step-1],v=button.dataset.value;
    if(multi.includes(k)){
      const prev=answers[k]||[];
      const chosen=prev.includes(v)?prev.filter(x=>x!==v):v==='ninguna'?[v]:[...prev.filter(x=>x!=='ninguna'),v];
      if(chosen.length)answers[k]=chosen;else delete answers[k];
      document.querySelectorAll('[data-value]').forEach(b=>b.setAttribute('aria-pressed',String(chosen.includes(b.dataset.value))));
      $('#error').textContent='';save(true);return;
    }
    if(k==='equipo'&&v!==answers[k])delete answers.precio;
    answers[k]=v;save(true);go(step+1);
  }
  async function submit(action,payload){
    if(busy||!site.preview)return;
    busy=true;
    const version=generation;
    const signature=JSON.stringify(payload);
    if(flow.retry?.signature!==signature)flow.retry={signature,id:crypto.randomUUID()};
    const buttons=root.querySelectorAll('button,input');
    buttons.forEach(b=>b.disabled=true);
    $('#error').textContent=t('Validando…','Checking…');
    try{
      const r=await fetch('/api/sandbox',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...payload,action,requestId:flow.retry.id}),signal:AbortSignal.timeout(9000)});
      const data=await r.json();
      if(version!==generation)return;
      if(!r.ok||!data.ok||data.plan!==recommend(answers))throw Error(data.error||'invalid');
      busy=false;flow={plan:data.plan,ref:data.ref,provider:data.provider};
      go(step+1);
    }catch(error){
      if(version!==generation)return;
      busy=false;
      if(['expired_ref','conflict'].includes(error.message)){flow={};go(15)}
      else buttons.forEach(b=>b.disabled=false);
      $('#error').textContent=error.message==='fixture_only'?t('Usa un correo @example.com y un teléfono 55000000XX.','Use an @example.com email and a 55000000XX number.'):
        error.message==='expired_ref'||error.message==='conflict'?t('Reinicia la simulación con los datos de ejemplo. Tu diagnóstico sigue disponible.','Restart the demo with sample data. Your results are still available.'):
        t('No se pudo validar el ejemplo. Vuelve a intentarlo en un minuto.','Could not validate this example. Please try again in a minute.');
    }
  }
  root.addEventListener('submit',e=>{
    e.preventDefault();
    if(step!==15||!validAnswers(answers))return;
    const f=new FormData(e.target);
    if(!/^[a-z0-9]+(?:[._+-][a-z0-9]+)*@example\.com$/i.test(f.get('email'))||!/^55000000\d{2}$/.test(f.get('phone'))){
      $('#error').textContent=t('Conserva el correo y el WhatsApp de ejemplo.','Use the sample email and WhatsApp number.');return;
    }
    submit('lead',{answers,utm:cleanUtm(site.tracking()),email:f.get('email'),phone:f.get('phone'),website:f.get('website'),
      contact:f.has('contact'),marketingEmail:f.has('marketingEmail'),marketingWhatsApp:f.has('marketingWhatsApp')});
  });
  root.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button||busy||e.detail>1)return;
    if(button.dataset.value)return choose(button);
    const action=button.dataset.action;
    switch(action){
      case 'start':go(1);break;
      case 'back':if(step>REPORT)go(REPORT);else if(step>0)history.back();break;
      case 'next':{
        const k=keys[step-1];
        if(validField(k,answers[k]))go(step+1);
        else $('#error').textContent=t('Selecciona al menos una opción.','Choose at least one option.');
        break;
      }
      case 'capture':go(15);break;
      case 'report':go(REPORT);break;
      case 'register':submit('register',{ref:flow.ref,plan:flow.plan});break;
      case 'mercadopago':case 'paypal':submit('checkout',{ref:flow.ref,plan:flow.plan,provider:action});break;
      case 'reset':answers={};flow={};step=0;save(true);paint();break;
      case 'print':window.print();break;
    }
  });
  window.addEventListener('popstate',e=>{
    generation++;busy=false;flow={};step=safeStep(e.state?.step);paint();
  });
  window.addEventListener('localechange',()=>{if(!busy)paint(false)});
  save(true);paint(false);
})();
