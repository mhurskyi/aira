// Shared by wearaira.com and Horoshop. No third-party requests before opt-in.
(() => {
  const shop = location.hostname === 'shop.wearaira.com';
  if ((!shop && location.hostname !== 'wearaira.com') || window.airaConsentLoaded ||
      /^\/(?:admin|edit|adminLegacy|api|cabinet|customer|profile|auth|login|password|account)(?:\/|$)/i.test(location.pathname)) return;
  window.airaConsentLoaded = true;
  const id = 'G-PQB8H2N7Q7', pref = 'aira_metrics', domain = 'wearaira.com';
  const read = () => document.cookie.match(/(?:^|;\s*)aira_metrics=(yes|no)(?:;|$)/)?.[1];
  const save = v => { document.cookie = pref+'='+v+'; Max-Age=15552000; Path=/; Domain='+domain+'; Secure; SameSite=Lax'; };
  const el = (tag, text, parent) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    parent.appendChild(node);
    return node;
  };
  function init() {
    const root = el('div','',document.body).attachShadow({mode:'open'});
    el('style',`
      :host{display:block;text-align:center;background:#f4ebda;color:#363128;font:14px/1.45 Arial,sans-serif}
      button{cursor:pointer;color:inherit;font:inherit;background:none;border:0;padding:12px;text-decoration:underline}
      section{position:fixed;z-index:2147483600;left:12px;bottom:max(12px,env(safe-area-inset-bottom));box-sizing:border-box;
        width:min(425px,100vw - 24px);max-height:80vh;overflow:auto;background:#f7f2e9;color:#363128;border:1px solid #d9caad;
        padding:16px 18px;border-radius:6px;text-align:left;box-shadow:0 3px 22px #19150d21}
      p{margin:0 0 12px}div{display:flex;gap:8px}div button{flex:1;border:1px solid #363128;border-radius:32px;
        min-height:44px;padding:8px;text-decoration:none}div button:hover{background:#363128;color:#fff}
      button:focus-visible{outline:3px solid #1d6e9b;outline-offset:1px}
    `,root);
    const settings = el('button','Налаштування аналітики',root);
    const panel = el('section','',root);
    panel.setAttribute('aria-label','Згода на аналітику');
    el('p','Дозволити Google Analytics на сайті AIRA та в магазині? За допомогою cookie ми рахуємо перегляди, переходи й покупки. Ваші мірки та контактні дані не передаємо. Змінити вибір можна внизу сторінки.',panel);
    const group = el('div','',panel);
    const no = el('button','Відхилити',group), yes = el('button','Дозволити',group);
    panel.hidden = !!read();
    settings.onclick = () => { panel.hidden = false; no.focus(); };
    no.onclick = () => {
      save('no'); panel.hidden = true;
      window['ga-disable-'+id] = true;
      for (const key of ['_ga','_ga_'+id.slice(2)]) {
        for (const d of [domain,location.hostname]) document.cookie = key+'=; Path=/; Domain='+d+'; Max-Age=0; Secure';
      }
    };
    yes.onclick = () => { save('yes'); panel.hidden = true; start(); };
    if (read()==='yes') start();
  }
  let loaded = false;
  function start() {
    if (read()!=='yes') return;
    window['ga-disable-'+id] = false;
    if (loaded) return;
    loaded = true;
    // Do not pass query strings, free text, personal checkout paths or full referrers.
    const path = location.pathname;
    const order = /^\/(?:checkout|order|cart|basket|success|payment|thank-?you)/i.test(path);
    const clean = order ? '/checkout/' : /^\/[a-z0-9/_-]*$/i.test(path) && !/\d{7}/.test(path) ? path : '/other/';
    const page = new URL(clean,location.origin);
    const params = new URLSearchParams(location.search);
    if (!['site','shop'].includes(params.get('utm_source'))) {
      for (const key of ['utm_source','utm_medium','utm_campaign','utm_content']) {
        const val = params.get(key);
        if (/^[a-z][a-z0-9_-]{0,48}$/i.test(val||'')) page.searchParams.set(key,val);
      }
    }
    let ref = '';
    try { ref = new URL(document.referrer).origin+'/'; } catch {}
    window.airaGA = [];
    function tag(){ window.airaGA.push(arguments); }
    tag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_personalization:'denied',ad_user_data:'denied'});
    // Apply these defaults before Google initializes its own page view.
    tag('set',{page_location:page.href,page_referrer:ref,page_title:order?'AIRA checkout':'AIRA '+clean,
      allow_google_signals:false,allow_ad_personalization_signals:false});
    tag('js',new Date());
    tag('config',id,{cookie_domain:domain, cookie_expires:15552000, allow_google_signals:false,
      allow_ad_personalization_signals:false,send_page_view:false,page_location:page.href,
      page_referrer:ref,page_title:order?'AIRA checkout':'AIRA '+clean});
    const send = (event,data={}) => {
      if(read()==='yes') tag('event',event,{...data,send_to:id});
    };
    const script = document.createElement('script');
    script.async=true;
    script.src='https://www.googletagmanager.com/gtag/js?id='+id+'&l=airaGA';
    document.head.appendChild(script);
    if (!shop) {
      document.addEventListener('click',e=>{
        const link=e.target.closest?.('a[href]');
        if(link?.hostname!=='shop.wearaira.com')return;
        const section=new URL(link.href).searchParams.get('utm_medium');
        send('shop_click',{section:/^[a-z-]{1,40}$/.test(section||'')?section:'other'});
      },true);
      return;
    }
    // Horoshop standard DataLayer events. Never forward arbitrary objects or form values.
    const allowed = new Set(['view_item_list','view_item','add_to_cart','remove_from_cart','begin_checkout','purchase']);
    let viewed = '', began = false;
    function onEvent(row) {
      if (!allowed.has(row?.event) || read()!=='yes') return;
      const data = row.ecommerce || row;
      if (!Array.isArray(data.items)) return;
      const items=[];
      for(const raw of data.items.slice(0,100)){
        const sku=String(raw?.item_id??raw?.id??'');
        if(!/^[A-Za-z0-9_-]{1,55}$/.test(sku))continue;
        const item={item_id:sku, item_brand:'AIRA', quantity:Number(raw.quantity)||1};
        if(Number.isFinite(+raw.price))item.price=+raw.price;
        items.push(item);
      }
      if(!items.length)return;
      const info={items,currency:'UAH'};
      if(data.value!=null&&Number.isFinite(+data.value))info.value=+data.value;
      if(row.event==='view_item'){
        if(viewed===items[0].item_id)return;
        viewed=items[0].item_id;
      }
      if(row.event==='purchase'){
        if(!/^[\w-]{1,64}$/.test(String(data.transaction_id||'')))return;
        info.transaction_id=String(data.transaction_id);
      }
      if (row.event==='begin_checkout') {
        if (began) return;
        began = true;
      }
      send(row.event,info);
    }
    const layer=window.dataLayer=window.dataLayer||[];
    const push=layer.push;
    const receive=row=>{try{onEvent(row)}catch{/* Never interfere with the cart. */}};
    layer.push=function(...rows){const result=push.apply(this,rows);rows.forEach(receive);return result;};
    // Only current-page product impressions can predate consent.
    for(const row of layer.slice())if(row?.event==='view_item'||row?.event==='view_item_list'||(initialConsent&&allowed.has(row?.event)))receive(row);
    // Horoshop can emit cart changes without a begin_checkout event.
    // A loaded checkout page is the fallback. Never inspect inputs.
    if (/^\/checkout\/?$/.test(path)) {
      setTimeout(() => {
        if (!began) {
          began=true;
          send('begin_checkout',{method:'checkout_page'});
        }
      },750);
    }
    const sku=document.querySelector('meta[itemprop="sku"]')?.content;
    if(!viewed&&sku&&document.querySelector('h1[itemprop="name"]')){
      const price=document.querySelector('meta[itemprop="price"]')?.content;
      receive({event:'view_item',items:[{item_id:sku,price}],value:price});
    }
  }
  const initialConsent=read()==='yes';
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
