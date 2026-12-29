import test from 'node:test';
import assert from 'node:assert/strict';
import model from '../model.js';
import config from '../api/meta-config.js';

const restaurant={giro:'restaurante',canal:'wa',responsable:'yo',tiempo:'horas',
  senales:['irregular'],satisfaccion:'3',intentos:'manual',auditoria:['google'],control:'veto',
  equipo:'solo',presupuesto:'medio',precio:'ok',plazo:'mes'};
test('No se otorgan puntos por presupuesto, interés de compra o tamaño del equipo',()=>{
  const base=model.diagnose(restaurant);
  assert.equal(base.focus,'rapidez');
  assert.equal(base.score,40);
  assert.equal(model.diagnose({...restaurant,presupuesto:'alto',precio:'dudas',equipo:'26-50'}).score,base.score);
  assert.equal(model.diagnose({...restaurant,giro:'funeraria',responsable:'nadie'}).focus,'cobertura');
  assert.equal(model.diagnose({...restaurant,canal:'pocos',auditoria:['ninguna']}).focus,'visibilidad');
  const full={...restaurant,tiempo:'minutos',senales:['ninguna'],auditoria:['google','constancia','seguimiento']};
  assert.equal(model.diagnose(full).score,100);
  assert.equal(model.diagnose(full).focus,'medicion');
});
test('Todo giro requiere 13 respuestas válidas sin campos libres ni opciones excluyentes',()=>{
  for(const giro of model.fields.giro)assert.ok(model.validAnswers({...restaurant,giro}));
  for(const k of Object.keys(restaurant))assert.equal(model.validAnswers({...restaurant,[k]:undefined}),false);
  for(const invalid of [{giro:'fraude'},{nombre:'foo'},{senales:['ninguna','final']},{auditoria:[]},{auditoria:['google','google']}]){
    assert.throws(()=>model.diagnose({...restaurant,...invalid}));
  }
});
test('Solo tres planes públicos de CRM y cotización sin checkout para más de 50',()=>{
  const expected=['starter','starter','pro','pro','enterprise','agency'];
  model.fields.equipo.forEach((equipo,i)=>assert.equal(model.recommend({equipo}),expected[i]));
  for (const id of ['agency','growth','toString','invalid'])assert.equal(model.checkoutUrl(id,{}),null);
  for(const [id,usd] of [['starter',99],['pro',349],['enterprise',1999]])assert.equal(model.plans[id].usd,usd);
});
test('Checkout con plan y etiqueta de campaña sin correo, teléfono, respuestas ni token. Click IDs solo con opt-in',()=>{
  const utm={utm_source:'meta',utm_medium:'paidsocial',utm_campaign:'PERF-PYME-MEX',utm_content:'CARNITAS-01',utm_term:'MX-25-54-AMPLIO'};
  const payload={...utm,ref:'secret',phone:'5500000001',email:'demo@example.com',fbclid:'abc-123',plan:'enterprise',answers:restaurant};
  assert.deepEqual(model.cleanUtm(payload),utm);
  assert.deepEqual(model.cleanUtm({utm_term:'x@y.com',utm_content:'55-0000-0001',utm_source:'a?b'}),{});
  const link=new URL(model.checkoutUrl('starter',payload));
  assert.equal(link.origin,'https://crm.pawwerapp.com');
  assert.deepEqual(Object.fromEntries(link.searchParams),{plan:'starter',periodo:'mensual',...utm});
  const accepted=new URL(model.checkoutUrl('starter',payload,true));
  assert.equal(accepted.searchParams.get('ad_consent'),'granted');
  assert.equal(accepted.searchParams.get('fbclid'),'abc-123');
});
test('País de la raíz, fallback y protección contra telemetría en preview',()=>{
  const result=(country,host='getpawwer.app')=>{
    let data;
    config({headers:{host,'x-vercel-ip-country':country}},{setHeader(){},end(raw){data=JSON.parse(raw)}});
    return data;
  };
  const env=process.env.VERCEL_ENV, pixel=process.env.META_PIXEL_ID;
  try {
    process.env.VERCEL_ENV='preview';process.env.META_PIXEL_ID='1915346279872727';
    assert.deepEqual(result('MX'),{locale:'es',preview:true,pixelId:null});
    for(const code of ['US','CO','ES','CA','BR'])assert.equal(result(code).locale,'en');
    assert.equal(result('XX').locale,null);
    assert.equal(result('').locale,null);
    process.env.VERCEL_ENV='production';
    assert.equal(result('MX','example.vercel.app').pixelId,null);
    assert.equal(result('MX').preview,false);
  } finally{
    if(env==null)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=env;
    if(pixel==null)delete process.env.META_PIXEL_ID;else process.env.META_PIXEL_ID=pixel;
  }
});
