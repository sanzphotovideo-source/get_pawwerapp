// Usage: node tests/funnel.cjs http://127.0.0.1:4198 ../evidence
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const [base,dir]=process.argv.slice(2);
const origin=new URL(base).origin;
if(!/^(?:127\.0\.0\.1|localhost|get-pawwerapp-[a-z\d-]+\.vercel\.app)$/.test(new URL(base).hostname))throw Error('Only local and Vercel preview builds');
fs.mkdirSync(dir,{recursive:true});
async function check(browser,w,giro) {
  const rest=giro==='restaurante',home=!giro,clip=[320,375].includes(w);
  const ctx=await browser.newContext({viewport:{width:w,height:w===320?700:clip?812:900},deviceScaleFactor:1,isMobile:clip,hasTouch:clip,reducedMotion:w===320?'reduce':'no-preference',locale:'en-US',serviceWorkers:'block'});
  const access=process.env.QUIZ_PREVIEW_ACCESS;
  if(access){
    const link=new URL(access);
    assert.ok(link.origin===origin && link.protocol==='https:' && link.searchParams.has('_vercel_share'));
    const response=await ctx.request.get(access,{maxRedirects:0,timeout:20000}).catch(()=>null);
    assert.ok(response && response.status()<400,'Preview share unavailable');
  }
  const issues=[],assets=[],calls=[];
  await ctx.route('**/*',route=>{
    const req=route.request(),u=new URL(req.url());
    if(u.origin!==origin || u.pathname.startsWith('/_vercel/')||u.pathname.startsWith('/_next/')){if(!u.pathname.startsWith('/_vercel/') && u.hostname!=='vercel.live')issues.push('unexpected request '+u.hostname);return route.abort()}
    if(req.method()==='POST'){
      if(u.pathname!=='/api/sandbox')throw Error('unexpected write');
      const {action,utm,plan,marketingEmail,marketingWhatsApp}=req.postDataJSON();
      calls.push({action,utm,plan,marketingEmail,marketingWhatsApp});
    }
    return route.continue();
  });
  const p=await ctx.newPage();
  p.setDefaultTimeout(access?16000:6500);
  p.on('pageerror',e=>issues.push(e.message));
  p.on('response',r=>{if(r.status()>=400)issues.push(r.status()+' '+new URL(r.url()).pathname);assets.push(r.status())});
  await p.addInitScript(()=>{window.qaLcp=null;new PerformanceObserver(l=>{window.qaLcp=l.getEntries().at(-1).startTime}).observe({type:'largest-contentful-paint',buffered:true})});
  const prefix=(giro||'home')+'-'+w;
  const shot=async name=>{
    if(name==='checkout')await p.locator('[data-action=paypal]').waitFor();
    await p.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a.effect.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{}))));
    await p.screenshot({path:dir+'/'+prefix+'-'+name+'.png',animations:'disabled',fullPage:name==='result'});
  };
  const fit=async()=>{const actual=await p.evaluate(()=>document.documentElement.scrollWidth);if(actual>w+1)console.log(await p.evaluate(()=>[...document.querySelectorAll('body *')].filter(x=>x.getBoundingClientRect().right>319||x.scrollWidth>x.clientWidth+1).map(x=>[x.tagName,x.className,x.clientWidth,x.scrollWidth,Math.round(x.getBoundingClientRect().right)]).slice(-25)));assert.ok(actual<=w+1,'overflow '+actual+' vs '+w)};
  const click=async sel=>{await p.locator(sel).first().click();await fit()};
  const value=v=>click('[data-value="'+v+'"]');
  const action=v=>click('[data-action="'+v+'"]');
  const query='utm_source=meta&utm_medium=paidsocial&utm_campaign=PERF-PYME-MEX&utm_term=MX-25-54-AMPLIO&utm_content='+(rest?'CARNITAS-01':'FUNERARIA-01')+'&giro='+giro;
  await p.goto(origin+(home?'/?lang=es&utm_source=meta':'/quiz?'+query),{waitUntil:'networkidle',timeout:22000});
  await p.evaluate(()=>document.fonts.ready);
  assert.equal(await p.locator('html').getAttribute('lang'),'es-MX');
  await shot('open');await fit();
  const lcp=await p.evaluate(()=>Math.round(window.qaLcp));
  assert.equal(await p.locator('button:not([aria-label]):not(:has-text("x"))').evaluateAll(bs=>bs.filter(b=>b.offsetHeight>0&&!b.innerText.trim()).length),0);
  if(home) {
    await click('#lang');assert.match(await p.locator('h1').innerText(),/CREATE ADS/i);
    await click('#lang');await click('#sample button');await click('#sample button');
    assert.match(await p.locator('#sample').innerText(),/borrador/i);
    await click('#partners button:nth-child(2)');await click('#creativeLang');
    await click('#privacy');await click('[value=granted]');
    await click('.intro [data-route]');await p.waitForURL(/quiz\?/);
    assert.equal(new URL(p.url()).searchParams.get('utm_source'),'meta');
    assert.ok(await p.locator('.welcome').isVisible());
  }else{
    const start=Date.now();
    await action('start');assert.equal(await p.locator('[aria-pressed=true]').getAttribute('data-value'),giro);
    await value('autos');await action('back');await value(giro);await value('wa');
    await p.goBack();await value('wa');
    await value(rest?'yo':'nadie');await value(rest?'horas':'manana');
    await action('next');assert.ok(await p.locator('#error').innerText());
    await value('irregular');await value('final');await action('next');await value('3');await value('manual');
    await value('ninguna');await value('google');await shot('question');await action('next');
    await value(rest?'veto':'total');await value(rest?'solo':'6-25');
    await value('medio');const plan=rest?'starter':'pro';
    assert.match(await p.locator('.quote').innerText(),rest?/99/:/349/);
    await value('ok');await value('mes');
    const result=await p.locator('h1').innerText();
    assert.match(result,rest?/espera/i:/horario/i);
    const seconds=(Date.now()-start)/1000;
    await shot('result');await p.reload({waitUntil:'networkidle'});assert.equal(await p.locator('h1').innerText(),result);
    await click('#lang');assert.equal(await p.locator('html').getAttribute('lang'),'en');
    await click('#lang');await action('capture');await shot('form');
    await click('input[name=contact]');await click('button[type=submit]');
    await action('register');await shot('checkout');await action(rest?'mercadopago':'paypal');
    await p.locator('[data-action=report]').waitFor();
    assert.deepEqual(calls.map(c=>c.action),['lead','register','checkout']);
    assert.deepEqual(calls[0].utm,Object.fromEntries([...new URLSearchParams(query)].filter(([k])=>k.startsWith('utm_'))));
    assert.equal(calls[0].marketingEmail,false);assert.equal(calls[0].marketingWhatsApp,false);
    assert.ok(calls.slice(1).every(c=>c.plan===plan));
    assert.doesNotMatch(p.url(),/example|55000000|ref=|phone|email/i);
    await action('report');assert.equal(await p.locator('h1').innerText(),result);
    console.log({prefix,result,seconds,plan});
  }
  console.log({prefix,lcp,issues,requests:assets.length});
  assert.deepEqual(issues,[]);
  await ctx.close();
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    for(const w of [320,375,1440])for(const giro of [null,'restaurante','funeraria'])await check(browser,w,giro);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
