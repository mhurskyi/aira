// Shared by wearaira.com and Horoshop. No third-party requests before opt-in.
(() => {
  const shop = location.hostname === 'shop.wearaira.com';
  if ((!shop && location.hostname !== 'wearaira.com') || window.airaConsentLoaded ||
      /^\/(?:admin|edit|adminLegacy|api|cabinet|customer|profile|auth|login|password|account)(?:\/|$)/i.test(location.pathname)) return;
  window.airaConsentLoaded = true;
  const id = 'G-PQB8H2N7Q7', pref = 'aira_metrics', domain = 'wearaira.com';
  const read = () => document.cookie.match(/(?:^|;\s*)aira_metrics=(yes|no)(?:;|$)/)?.[1];
  const pixel = '2091976278153125';
  const marketing = () => document.cookie.match(/(?:^|;\s*)aira_meta=(yes|no)(?:;|$)/)?.[1];
  const save = (v,key=pref) => { document.cookie = key+'='+v+'; Max-Age=15552000; Path=/; Domain='+domain+'; Secure; SameSite=Lax'; };
  const el = (tag, text, parent) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    parent.appendChild(node);
    return node;
  };
  function init() {
    const root = el('div','',document.body).attachShadow({mode:'open'});
    el('style',`
      :host{display:block;text-align:center;background:#f4ebda;color:#363128;font:14px/1.4 Arial,sans-serif}
      button{cursor:pointer;color:inherit;font:inherit;background:none;border:0;padding:12px;text-decoration:underline}
      section{position:fixed;z-index:95;left:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px) + var(--buy-gap,0px));
        box-sizing:border-box;width:min(402px,100vw - 24px);overflow:auto;max-height:65vh;max-height:min(65dvh,100dvh - 36px - var(--buy-gap,0px));
        background:#fffaf1;color:#252d39;border:1px solid #d9cdb8;border-radius:16px;
        padding:10px;box-shadow:0 4px 22px #17191c21;text-align:left}
      p{margin:0 2px 8px;text-align:center;font:14px/1.35 Arial,sans-serif;text-wrap:balance}
      p a{color:inherit;text-underline-offset:3px}
      label{display:flex;align-items:flex-start;gap:9px;margin:12px 3px;cursor:pointer}
      input{flex:none;width:19px;height:19px;margin:0;accent-color:#252d39}
      div{display:flex;gap:6px;flex-wrap:wrap}
      div button{flex:auto;min-height:44px;padding:6px 8px;border-radius:24px;border:1px solid #252d39;
        font-size:13px;font-weight:600;text-decoration:none}
      div button:first-child{color:#fffaf1;background:#252d39}
      div button:nth-child(3){border-color:transparent;text-decoration:underline;text-underline-offset:3px}
      button:focus-visible,a:focus-visible{outline:3px solid #2485bd;outline-offset:1px}
      [hidden]{display:none!important}
      @media(max-width:374px){section{left:6px;width:calc(100vw - 12px);padding:8px}div{gap:2px}div button{padding:5px;font-size:12px}p{font-size:13px}}
      @media(max-width:767px){:host{padding-bottom:var(--panel-space,0px)}}
    `,root);
    if (shop) {
      const offer = el('a','Публічна оферта',root);
      offer.href='https://wearaira.com/offer';
      offer.setAttribute('style','color:inherit;text-decoration:underline;padding:8px;display:inline-block');
      const policy = el('a','Політика конфіденційності',root);
      policy.href='https://wearaira.com/privacy';
      policy.setAttribute('style','color:inherit;text-decoration:underline;padding:8px;display:inline-block');
    }
    const settings = el('button','Налаштування аналітики',root);
    const panel = el('section','',root);
    panel.setAttribute('aria-label','Згода на аналітику');
    const message=el('p','Ми використовуємо cookie для аналітики та реклами. ',panel);
    const details=el('a','Детальніше',message);
    details.href='https://wearaira.com/privacy';
    const choices=el('article','',panel);
    choices.hidden=true;
    const option=(title,on)=>{
      const label=el('label','',choices);
      const box=el('input','',label);
      box.type='checkbox';
      box.checked=on;
      el('span',title,label);
      return box;
    };
    const google=option('Google Analytics — відвідування та покупки',read()==='yes');
    const meta=option('Meta Pixel — ефективність реклами та показ релевантних оголошень у Facebook й Instagram',marketing()==='yes');
    const group = el('div','',panel);
    const yes=el('button','Дозволити все',group), no=el('button','Відхилити',group),
      edit=el('button','Налаштувати',group), selected=el('button','Зберегти вибір',group);
    // A shareable settings link can reopen the banner without resetting saved consent.
    panel.hidden = !!read() && !!marketing() && location.hash!=='#cookies';
    window.addEventListener?.('hashchange',()=>{
      if(location.hash==='#cookies')panel.hidden=false;
    });
    selected.hidden=true;
    const expand=()=>{
      choices.hidden=false; edit.hidden=true; yes.hidden=true; selected.hidden=false;
      google.focus();
    };
    edit.onclick=expand;
    // Follow the live height of the shop shortcut, including zoom and device rotation.
    if (root.host) {
      let quick;
      const layout=()=>{
        const height=quick?.offsetHeight||0;
        panel.style.setProperty('--buy-gap',height ? (height+6)+'px' : '0px');
        root.host.style.setProperty('--panel-space',panel.hidden?'0px':(panel.offsetHeight+height+24)+'px');
      };
      const resize=typeof ResizeObserver==='function'?new ResizeObserver(layout):null;
      resize?.observe(panel);
      const connect=()=>{
        const button=document.getElementById('aira-buy-shortcut');
        if(button===quick)return;
        if(quick)resize?.unobserve(quick);
        quick=button;
        if(quick)resize?.observe(quick);
        layout();
      };
      if(shop){
        connect();
        new MutationObserver(connect).observe(document.body,{childList:true});
      }
      window.addEventListener('resize',layout);
      layout();
    }
    settings.onclick = () => {
      google.checked=read()==='yes';meta.checked=marketing()==='yes';
      panel.hidden = false; expand();
    };
    const clear=keys=>{
      for (const key of keys) for (const d of [domain,location.hostname])
        document.cookie = key+'=; Path=/; Domain='+d+'; Max-Age=0; Secure';
    };
    function apply(g,m){
      save(g?'yes':'no');save(m?'yes':'no','aira_meta');
      panel.hidden=true;
      if(!g){
        window['ga-disable-'+id]=true;
        if(loaded)googleConsent(false);
        clear(['_ga','_ga_'+id.slice(2)]);}
      if(!m){
        if(pixelLoaded)window.fbq('consent','revoke');
        clear(['_fbp','_fbc']);
      }
      if(g)start();
      if(m)startMeta();
    }
    no.onclick=()=>apply(false,false);
    selected.onclick=()=>apply(google.checked,meta.checked);
    yes.onclick=()=>apply(true,true);
    if(read()==='yes')start();
    if(marketing()==='yes')startMeta();
  }
  let pixelLoaded=false;
  // Pixel includes browser URL and referrer. Skip private routes and unknown query fields.
  function safeUrl(url,referrer=false){
    if(!url)return true;
    try{
      const u=new URL(url);
      if(u.username||u.password||u.protocol!=='https:')return false;
      // Only accept a Meta redirect to a validated public AIRA URL.
      if(referrer && ['l.instagram.com','l.facebook.com','lm.facebook.com'].includes(u.hostname)&&u.search){
        if(u.port||u.hash||!['/','/l.php'].includes(u.pathname)||u.searchParams.getAll('u').length!==1)return false;
        for(const [key,value] of u.searchParams){
          if(key!=='u'&&(!['e','h','s','fbclid'].includes(key)||!/^[\w.-]{1,512}$/.test(value)))return false;
        }
        const target=new URL(u.searchParams.get('u'));
        return !target.port&&[domain,'www.'+domain,'shop.'+domain].includes(target.hostname)&&safeUrl(target.href);
      }
      if(u.hostname!==domain&&!u.hostname.endsWith('.'+domain))return !u.search&&!u.hash;
      if(!/^\/[a-z0-9/_-]*$/i.test(u.pathname)||/\d{7}|^\/(?:admin|edit|profile|account|login|customer|auth|cabinet|password|orders?|payment|api)(?:\/|$)|^\/checkout\/.+/i.test(u.pathname))return false;
      if(u.hash&&!/^#[a-z-]{1,32}$/i.test(u.hash))return false;
      for(const [key,v] of u.searchParams){
        if(/^utm_(campaign|content|medium|source|term|id)$/.test(key)&&/^[\p{L}\d _.:()|-]{1,160}$/u.test(v)&&!/\d{7}/.test(v))continue;
        if(!/^(utm_(source|medium|campaign|content|term|id)|fbclid|gclid|srsltid|igsh|igshid|test_event_code|event_source|sort|page)$/.test(key)||
          !/^[\p{L}\d _.-]{1,512}$/u.test(v))return false;
      }
      return true;
    }catch{return false;}
  }
  function startMeta(){
    if(marketing()!=='yes'||!safeUrl(location.href)||!safeUrl(document.referrer,true))return;
    if(pixelLoaded){window.fbq('consent','grant');return;}
    if(window.fbq)return;
    pixelLoaded=true;
    const fb=window.fbq=window._fbq=function(){
      if(fb.callMethod)fb.callMethod.apply(fb,arguments);else fb.queue.push(arguments);
    };
    fb.push=fb;fb.loaded=true;fb.version='2.0';fb.queue=[];
    fb('consent','grant');
    fb('set','autoConfig',false,pixel);
    fb('init',pixel);
    const names={page_view:'PageView',view_item:'ViewContent',add_to_cart:'AddToCart',
      begin_checkout:'InitiateCheckout',purchase:'Purchase',shop_click:'ShopClick',remove_from_cart:'RemoveFromCart'};
    const sentOrders=new Set();
    function send(type,data={}){
      if(marketing()!=='yes'||!safeUrl(location.href)||!names[type])return;
      const params={};
      if(data.section)params.section=data.section;
      if(data.items?.length){
        params.content_type='product';
        params.content_ids=data.items.map(item=>item.item_id);
        params.contents=data.items.map(item=>({id:item.item_id,quantity:item.quantity}));
        const total=data.value??(data.items.every(i=>i.price!=null)?data.items.reduce((sum,i)=>sum+i.price*i.quantity,0):null);
        if(Number.isFinite(total)&&total>=0){params.value=total;params.currency='UAH';}
      }
      if(type==='purchase'){
        if(params.value==null||!data.transaction_id||sentOrders.has(data.transaction_id))return;
        sentOrders.add(data.transaction_id);
        // A stable event ID allows Meta to deduplicate repeat order notifications.
        fb('trackSingle',pixel,'Purchase',params,{eventID:'aira-'+data.transaction_id});
        return;
      }
      const custom=type==='shop_click'||type==='remove_from_cart';
      fb(custom?'trackSingleCustom':'trackSingle',pixel,names[type],params);
    }
    send('page_view');
    const script=document.createElement('script');
    script.async=true;
    script.src='https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(script);
    observe(send,marketing,initialMarketing);
  }
  // Basic Consent Mode v2. Only initialize Google after analytics opt-in.
  // Marketing consent covers Meta only. Google advertising stays disabled.
  function tag(){window.airaGA.push(arguments);}
  const denied={ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'};
  function googleConsent(enabled){
    tag('consent','update',{...denied,analytics_storage:enabled?'granted':'denied'});
  }
  let loaded = false;
  function start() {
    if (read()!=='yes') return;
    window['ga-disable-'+id] = false;
    if (loaded) {googleConsent(true);return;}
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
        if (/^\p{L}[\p{L}\d _.:()|-]{0,159}$/u.test(val||'')&&!/\d{7}/.test(val)) page.searchParams.set(key,val);
      }
    }
    let ref = '';
    try { ref = new URL(document.referrer).origin+'/'; } catch {}
    window.airaGA = [];
    tag('consent','default',{...denied});
    googleConsent(true);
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
    if (!order && clean!=='/other/') send('page_view',{page_location:page.href,page_referrer:ref});
    observe(send,read,initialConsent);
    // Only a currently rendered product after analytics opt-in. No URL, click ID or size.
    if(shop && /^\/kostium-aira-na-flisi-z-knopkamy-(temno-synii|bezhevyi)\/(?:\d+\/)?$/.test(path)
        && document.querySelector('h1[itemprop="name"]')){
      send('fleece_landing');
      document.addEventListener('aira:size-picker',()=>send('fleece_size_open'));
    }
  }
  function observe(send,permission,wasAllowed) {
    const path=location.pathname;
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
      if (!allowed.has(row?.event) || permission()!=='yes') return;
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
    for(const row of layer.slice())if(row?.event==='view_item'||row?.event==='view_item_list'||(wasAllowed&&allowed.has(row?.event)))receive(row);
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
  const initialMarketing=marketing()==='yes';
  const initialConsent=read()==='yes';
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
