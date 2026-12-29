import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../public/aira-analytics.js',import.meta.url),'utf8');
function simulate(host,consent='',rows=[],path='/size',meta='',safe=false,ref='https://www.instagram.com/'){
 const elements=[],events={},cookies=new Map([['aira_metrics',consent],['aira_meta',meta]]);
 const element=tag=>{const e={tag,setAttribute(){},appendChild(){},attachShadow:()=>element('shadow')};elements.push(e);return e};
 const document={head:element('head'),body:element('body'),createElement:element,addEventListener:(name,cb)=>{const old=events[name];events[name]=e=>{old?.(e);cb(e)}},
 querySelector:s=>s.startsWith('h1')?{}:null,referrer:safe?ref:'https://www.instagram.com/?secret=private',
 get cookie(){return Array.from(cookies,kv=>kv.join('=')).join('; ')},
 set cookie(c){cookies.set(...c.split(';')[0].split('='))}};
 const window={dataLayer:rows};
 const ctx={window,document,URL,URLSearchParams,setTimeout:f=>f(),location:new URL('https://'+host+path+(safe?'':'?chest=99&email=private&utm_source=ig'))};
 vm.runInNewContext(source,ctx);
 vm.runInNewContext(source,ctx);
 return {window,events,panel:elements.find(e=>e.tag==='section'),boxes:elements.filter(e=>e.tag==='input'),btn:t=>elements.find(e=>e.textContent===t).onclick(),scripts:()=>elements.filter(e=>e.tag==='script'),sent:()=>window.airaGA.filter(r=>r[0]==='event').map(e=>e[1]).join(',')};
}
test('opt-in before loading, no fields, one tag and revocation',()=>{
 const s=simulate('wearaira.com');
 assert.equal(s.scripts().length,0);
 s.btn('Відхилити');assert.equal(s.scripts().length,0);
 s.btn('Дозволити все');s.btn('Дозволити все');
 assert.equal(s.scripts().length,1);
 const shop=()=>s.events.click({target:{closest:()=>new URL('https://shop.wearaira.com/?utm_medium=header-strip')}});
 shop();assert.equal(s.sent(),'page_view,shop_click');
 assert.doesNotMatch(JSON.stringify(s.window.airaGA),/chest|private/);
 assert.match(JSON.stringify(s.window.airaGA),/utm_source=ig/);
 s.btn('Відхилити');shop();assert.equal(s.sent(),'page_view,shop_click');
});
test('shop sanitizes ecommerce and preserves original data layer',()=>{
 const payload=event=>({event,ecommerce:{transaction_id:35,value:2900,phone:'private',items:[{item_id:'FLC-NVY-SM',price:2900,email:'private'}]}});
 const s=simulate('shop.wearaira.com','yes',[payload('view_item')],'/checkout/secret-token/');
 for(const e of ['view_item','add_to_cart','begin_checkout','purchase','callbackRequest'])s.window.dataLayer.push(payload(e));
 assert.equal(s.window.dataLayer.length,6);
 assert.equal(s.sent(),'view_item,add_to_cart,begin_checkout,purchase');
 assert.doesNotMatch(JSON.stringify(s.window.airaGA),/private|secret-token/);
});
test('no tracking of admin, preview domains or declined consent',()=>{
 for(const [host,path,pref] of [['shop.wearaira.com','/edit/','yes'],['example.com','/','yes'],['shop.wearaira.com','/','no']]){
 assert.equal(simulate(host,pref,[],path).scripts().length,0);
 }
});

test('one checkout event even when a native event arrives late',()=>{
 const s=simulate('shop.wearaira.com','yes',[],'/checkout/');
 assert.equal(s.sent(),'begin_checkout');
 s.window.dataLayer.push({event:'begin_checkout',ecommerce:{items:[{item_id:'T-1'}]}});
 assert.equal(s.sent(),'begin_checkout');
});
test('GA-only users never load Meta, including existing consent',()=>{
 const s=simulate('wearaira.com','yes',[],'/','',true);
 assert.equal(s.scripts().length,1);assert.equal(s.window.fbq,undefined);
 s.btn('Зберегти вибір');assert.equal(s.window.fbq,undefined);
 s.boxes[1].checked=true;s.btn('Зберегти вибір');
 assert.equal(s.scripts().length,2);
 assert.equal(s.window.fbq.queue.filter(r=>r[2]==='PageView').length,1);
});
test('Meta-only commerce events, order deduplication and opt-out',()=>{
 const s=simulate('shop.wearaira.com','no',[],'/kostium/','yes',true);
 const cart=event=>s.window.dataLayer.push({event,ecommerce:{items:[{item_id:'TH-SM',price:1800,quantity:1,phone:'private'}],transaction_id:76,email:'private'}});
 for(const event of ['view_item','view_item','add_to_cart','begin_checkout','remove_from_cart','purchase','purchase','callbackRequest'])cart(event);
 assert.equal(s.window.airaGA,undefined);
 assert.equal(s.scripts().length,1);
 assert.equal(s.window.fbq.queue.filter(r=>r[0].startsWith('track')).map(r=>r[2]).join(','),'PageView,ViewContent,AddToCart,InitiateCheckout,RemoveFromCart,Purchase');
 assert.doesNotMatch(JSON.stringify(s.window.fbq.queue),/private|email|phone/);
 assert.equal(s.window.fbq.queue.at(-1)[3].value,1800);
 s.btn('Відхилити');cart('add_to_cart');assert.equal(s.window.fbq.queue.at(-1)[1],'revoke');
});
test('private URL, unknown query and checkout tokens block Pixel',()=>{
 for(const path of ['/checkout/private/','/search/?q=private','/size?chest=90','/account/']){
  const s=simulate('shop.wearaira.com','no',[],path,'yes',true);
  assert.equal(s.scripts().length,0);
 }
});
test('both channels share the shop link without duplicating it',()=>{
 const s=simulate('wearaira.com','yes',[],'/','yes',true);
 assert.equal(s.scripts().length,2);
 s.events.click({target:{closest:()=>new URL('https://shop.wearaira.com/?utm_medium=hero')}});
 assert.equal(s.sent(),'page_view,shop_click');
 assert.equal(s.window.fbq.queue.at(-1)[2],'ShopClick');
});
test('fleece landing only after GA consent and once per document',()=>{
 const path='/kostium-aira-na-flisi-z-knopkamy-temno-synii/?utm_campaign=aira_navy_purchase&fbclid=test';
 const s=simulate('shop.wearaira.com','',[],path,'',true);
 assert.equal(s.scripts().length,0);
 s.btn('Відхилити');
 assert.equal(s.window.airaGA,undefined);
 s.btn('Дозволити все');s.btn('Дозволити все');
 assert.equal(s.sent(),'page_view,fleece_landing');
 s.events['aira:size-picker']();
 assert.equal(s.sent(),'page_view,fleece_landing,fleece_size_open');
 assert.doesNotMatch(JSON.stringify(s.window.airaGA),/fbclid/);
 s.btn('Відхилити');s.events['aira:size-picker']();
 assert.equal(s.sent(),'page_view,fleece_landing,fleece_size_open');
});

test('Instagram ad links, redirects and separate consent',()=>{
 const host='shop.wearaira.com',path='/kostium-aira-na-flisi-z-knopkamy-temno-synii/?utm_source=meta&utm_campaign=FLC%20%7C%20UA&utm_content=navy%20(1)&fbclid=click_01';
 const redirect='https://l.instagram.com/?u='+encodeURIComponent('https://'+host+path)+'&e=example';
 const s=simulate(host,'yes',[],path,'yes',true,redirect);
 assert.equal(s.sent(),'page_view,fleece_landing');
 assert.equal(s.window.fbq.queue.filter(e=>e[2]==='PageView').length,1);
 assert.doesNotMatch(JSON.stringify(s.window.airaGA),/click_01|example/);
 assert.match(JSON.stringify(s.window.airaGA),/FLC.*UA/);
 assert.equal(simulate(host,'no',[],path,'no',true,redirect).scripts().length,0);
 for(const bad of [redirect+'&email=private',redirect+'&u=other', 'https://l.instagram.com/?u='+encodeURIComponent('https://'+host+'/account/'), 'https://l.instagram.com/?u=https://example.org/', 'https://l.instagram.com/?u='+encodeURIComponent('https://'+host+'/?email=private')]){
  assert.equal(simulate(host,'no',[],path,'yes',true,bad).scripts().length,0);
 }
});
test('Basic Consent Mode v2 on both sites: default, update, revoke, re-grant',()=>{
 for(const host of ['wearaira.com','shop.wearaira.com']){
  const s=simulate(host,'',[],'/','',true);
  assert.equal(s.window.airaGA,undefined);
  assert.equal(s.scripts().length,0);
  s.btn('Дозволити все');
  const q=s.window.airaGA;
  assert.equal(q[0][0],'consent');
  assert.equal(q[0][1],'default');
  assert.equal(q[1][1],'update');
  assert.ok(q.findIndex(r=>r[0]==='config')>1);
  s.btn('Відхилити');
  assert.equal(s.window['ga-disable-G-PQB8H2N7Q7'],true);
  s.boxes[0].checked=true;s.boxes[1].checked=false;
  s.btn('Зберегти вибір');
  const states=q.filter(r=>r[0]==='consent').map(r=>r[2]);
  assert.equal(states.map(r=>r.analytics_storage).join(','),'denied,granted,denied,granted');
  for(const state of states)for(const key of ['ad_storage','ad_user_data','ad_personalization'])
    assert.equal(state[key],'denied');
  assert.equal(s.window['ga-disable-G-PQB8H2N7Q7'],false);
  assert.equal(q.filter(r=>r[0]==='config').length,1);
  assert.equal(s.sent(),'page_view');
 }
});

test('Cookie settings link reopens the banner without changing stored choices',()=>{
 for(const host of ['shop.wearaira.com','wearaira.com']){
  const saved=simulate(host,'no',[],'/','no',true);
  assert.equal(saved.panel.hidden,true);
  const link=simulate(host,'no',[],'/#cookies','no',true);
  assert.equal(link.panel.hidden,false);
  assert.equal(link.scripts().length,0);
  link.btn('Відхилити');
  assert.equal(link.panel.hidden,true);
 }
});
