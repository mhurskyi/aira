import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../public/aira-analytics.js',import.meta.url),'utf8');
function simulate(host,consent='',rows=[],path='/size'){
 const elements=[],events={},cookies=new Map([['aira_metrics',consent]]);
 const element=tag=>{const e={tag,setAttribute(){},appendChild(){},attachShadow:()=>element('shadow')};elements.push(e);return e};
 const document={head:element('head'),body:element('body'),createElement:element,addEventListener:(name,cb)=>events[name]=cb,
 querySelector:()=>null,referrer:'https://www.instagram.com/?secret=private',
 get cookie(){return Array.from(cookies,kv=>kv.join('=')).join('; ')},
 set cookie(c){cookies.set(...c.split(';')[0].split('='))}};
 const window={dataLayer:rows};
 const ctx={window,document,URL,URLSearchParams,setTimeout:f=>f(),location:new URL('https://'+host+path+'?chest=99&email=private&utm_source=ig')};
 vm.runInNewContext(source,ctx);
 vm.runInNewContext(source,ctx);
 return {window,events,btn:t=>elements.find(e=>e.textContent===t).onclick(),scripts:()=>elements.filter(e=>e.tag==='script'),sent:()=>window.airaGA.filter(r=>r[0]==='event').map(e=>e[1]).join(',')};
}
test('opt-in before loading, no fields, one tag and revocation',()=>{
 const s=simulate('wearaira.com');
 assert.equal(s.scripts().length,0);
 s.btn('Відхилити');assert.equal(s.scripts().length,0);
 s.btn('Дозволити');s.btn('Дозволити');
 assert.equal(s.scripts().length,1);
 const shop=()=>s.events.click({target:{closest:()=>new URL('https://shop.wearaira.com/?utm_medium=header-strip')}});
 shop();assert.equal(s.sent(),'shop_click');
 assert.doesNotMatch(JSON.stringify(s.window.airaGA),/chest|private/);
 assert.match(JSON.stringify(s.window.airaGA),/utm_source=ig/);
 s.btn('Відхилити');shop();assert.equal(s.sent(),'shop_click');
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
