// Horoshop. Read only public product metadata. The checkout and other pages are untouched.
(() => {
  const origin = "https://wearaira.com";
  const match = {
    TRIO: "trio",
    MOOD: "mood",
    CITY: "city",
    ZIP: "zip",
    HOOD: "hood",
    TH: "sport",
    TS: "teddy",
    LP: "long",
    LC: "long",
    LR: "long",
  };
  // Only the two fleece colourways. No tracking, cookies or checkout changes.
  const freeShipping = true; // Switch off after the 10th qualifying order in Horoshop.
  function fleece(sku) {
    const navy = sku.startsWith('FLC-NVY-');
    const title = document.querySelector('h1[itemprop="name"]');
    if (!title || document.getElementById('aira-fleece')) return;
    const make = (tag, parent, text) => {
      const node = document.createElement(tag);
      if (text) node.textContent = text;
      if (parent) parent.appendChild(node);
      return node;
    };
    const link = (p, label, href) => {
      const a = make('a', p, label);
      a.href = href;
      return a;
    };
    const top = make('div');
    top.id = 'aira-fleece';
    make('style', top, `
      #aira-fleece,#aira-assist{color:#363128;text-align:left;font:inherit;font-size:14px;line-height:1.45;letter-spacing:normal;text-transform:none}
      #aira-fleece{margin:10px 0 6px}
      #aira-fleece .af-line{display:flex;align-items:center;gap:8px 14px;flex-wrap:wrap}
      #aira-fleece strong{font-size:19px}
      #aira-fleece button{font:inherit;font-weight:600;color:#363128;border:1px solid #9a8e78;background:transparent;border-radius:22px;padding:9px 14px;cursor:pointer;min-height:42px}
      #aira-fleece button:hover{background:#fff7}
      #aira-fleece dialog{padding:0;border:0;background:#17191c;border-radius:9px;width:min(90vw,46vh,450px);max-height:94vh;overflow:auto;position:fixed;inset:0;margin:auto}
      #aira-fleece dialog::backdrop{background:#141413bb}
      #aira-fleece video{width:100%;height:auto;aspect-ratio:9/16;display:block}
      #aira-fleece dialog button{position:absolute;top:10px;right:10px;background:#201f1cdc;color:white;font-size:21px;line-height:1;border:0}
      #aira-assist{scroll-margin-top:min(280px,38vh);margin:14px 0 18px;display:grid;gap:9px;clear:both}
      #aira-assist a,#aira-fleece a{color:#363128;text-decoration:underline;text-underline-offset:3px}
      #aira-assist .af-offer{background:#faf6ee;border:1px solid #d9caad;border-radius:8px;padding:14px 15px 0;min-width:0}
      #aira-assist .af-head{display:flex;align-items:center;gap:10px}
      #aira-assist .af-head svg{flex:none;color:#1d6e9b;width:30px;height:30px}
      #aira-assist .af-head strong{font-size:clamp(17px,4.8vw,20px);font-weight:700;line-height:1.2;letter-spacing:-.025em}
      #aira-assist .af-lead{margin:7px 0 12px;font-size:14px;line-height:1.45}
      #aira-assist details{border-top:1px solid #e3d8c5}
      #aira-assist summary{display:flex;align-items:center;justify-content:space-between;min-height:44px;color:#1d6e9b;cursor:pointer;font-weight:600;list-style:none}
      #aira-assist summary::-webkit-details-marker{display:none}
      #aira-assist summary:focus-visible{outline:2px solid #1d6e9b;outline-offset:2px}
      #aira-assist summary:after{content:"";width:8px;height:8px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg);margin:0 5px 5px 0}
      #aira-assist details[open] summary:after{transform:rotate(225deg);margin:5px 5px 0 0}
      #aira-assist details p{margin:0 0 12px;font-size:14px;line-height:1.5;color:#363128}
      #aira-fleece .af-other{display:inline-block;margin:9px 0 2px;font-size:13px}
    `);
    const line = make('div', top);
    line.className = 'af-line';
    // Mirror the live price above the mobile gallery. The shop remains the source of truth.
    const price = document.querySelector('.product__block--orderBox')?.innerText.match(/[\d][\d\s.,]*грн/);
    if (price) make('strong', line, price[0]);
    const play = make('button', line, '▷  Відео на моделі');
    play.type = 'button';
    const modal = make('dialog', top);
    modal.setAttribute('aria-label','Костюм у русі');
    const video = make('video',modal);
    video.controls = video.muted = video.playsInline = true;
    video.preload = 'none';
    const close = make('button',modal,'×');
    close.type='button';
    close.setAttribute('aria-label','Закрити відео');
    close.onclick=()=>modal.close();
    modal.onclick=e=>{if(e.target===modal) modal.close()};
    modal.onclose=()=>video.pause();
    play.onclick=()=>{
      const url=origin+'/fleece/'+(navy?'Street':'KSU')+'.mp4';
      if (!modal.showModal) { window.open(url,'_blank','noopener'); return; }
      if (!video.src) video.src=url;
      modal.showModal();
      video.play().catch(()=>{});
    };
    if(freeShipping) {
      const promo=link(top,'Перші 10 замовлень — доставка за наш рахунок','#aira-assist');
      promo.style.cssText='display:block;font-size:13px;margin-top:8px;font-weight:600';
    }
    link(top, navy?'Також у бежевому кольорі':'Також у темно-синьому кольорі',
      '/kostium-aira-na-flisi-z-knopkamy-'+(navy?'bezhevyi':'temno-synii')+'/').className='af-other';
    const info = make('section');
    info.id='aira-assist';
    if (freeShipping) {
      const offer=make('div',info);
      offer.className='af-offer';
      const head=make('div',offer);
      head.className='af-head';
      head.innerHTML='<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11V7h15v15h-7m-6 0H4v-3M1 15h8m10-4h6l5 6v5h-2m-6 0h-3m4-11v6h7"/><circle cx="9" cy="22" r="3"/><circle cx="25" cy="22" r="3"/></svg>';
      make('strong',head,'Безкоштовна доставка');
      make('div',offer,'До відділення Нової пошти по Україні для перших 10 замовлень.').className='af-lead';
      const terms=make('details',offer);
      make('summary',terms,'Умови акції');
      make('p',terms,'Рахуємо перші 10 замовлень цього костюма в обох кольорах разом — темно-синьому та бежевому.');
      make('p',terms,'Доставку оплачуємо ми під час відправлення, навіть якщо в кошику вказано тариф перевізника.');
      make('p',terms,'Якщо оберете післяплату, комісію за переказ коштів сплачуєте ви.');
    }
    make('div',info,'Можна оглянути посилку й оплатити у відділенні. Під час оформлення виберіть «Післяплата».');
    link(info,'Обмін і повернення протягом 14 днів','/obmin-ta-povernennya/');
    link(info,'Запитати про розмір в Instagram','https://ig.me/m/aira.ukraine');
    const mount=()=>{
      const header=document.querySelector('.product__block--header, .product__section--header');
      const order=document.querySelector('.product__block--orderBox .product-card__order-box') || document.querySelector('.product__block--orderBox, .product__section--order');
      if(header && !top.isConnected) header.appendChild(top);
      if(order && !info.isConnected) order.after(info);
    };
    mount();
    // Use the native variant picker and cart. Never add the preselected size on a shortcut tap.
    const quick=make('button',document.body);
    quick.type='button';
    quick.id='aira-buy-shortcut';
    quick.hidden=true;
    make('style',top,`
      #aira-buy-shortcut{display:none}
      @media(max-width:767px){
        #aira-buy-shortcut:not([hidden]){
          display:block;position:fixed;z-index:90;left:12px;right:12px;
          bottom:calc(10px + env(safe-area-inset-bottom,0px));width:calc(100% - 24px);
          background:#252d39;color:#fffaf1;border:1px solid #ffffff55;border-radius:28px;
          box-shadow:0 3px 15px #17191c33;line-height:1.3;font-family:inherit;
          font-size:16px;font-weight:600;min-height:50px;padding:12px;
        }
        #aira-buy-shortcut:focus-visible{outline:3px solid #2e9edc;outline-offset:2px}
      }
    `);
    const orderBox=()=>document.querySelector('.product__block--orderBox');
    const picker=()=>document.querySelector('.product__block--modifications .modification__button--active')
      || document.querySelector('.modification__button--active');
    function refresh(){
      const box=orderBox();
      const buy=box?.querySelector('button.j-buy-button-add');
      const amount=box?.innerText.match(/[\d][\d\s.,]*грн/)?.[0];
      const label='Купити — '+amount;
      if(amount && quick.textContent!==label)quick.textContent=label;
      quick.hidden=!buy || buy.disabled || !amount || !buy.getClientRects().length ||
        !picker() || modal.open || buy.getBoundingClientRect().top<innerHeight ||
        !!document.querySelector('dialog[open],[aria-modal="true"]:not([hidden]):not([aria-hidden="true"])');
    }
    quick.onclick=()=>{
      const size=picker();
      if(!size)return;
      size.focus({preventScroll:true});
      size.scrollIntoView({block:'center',behavior:'instant'});
      refresh();
      quick.dispatchEvent(new CustomEvent('aira:size-picker',{bubbles:true}));
    };
    let pending=false;
    const schedule=()=>{
      if(pending)return;
      pending=true;
      requestAnimationFrame(()=>{pending=false;refresh()});
    };
    addEventListener('scroll',schedule,{passive:true});
    addEventListener('resize',schedule);
    addEventListener('load',schedule);
    addEventListener('pageshow',schedule);
    new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','disabled','class','aria-hidden']});
    schedule();
    new MutationObserver(mount).observe(document.querySelector('.product')||document.body,{subtree:true,childList:true});
  }
  // Horoshop has separate variant pages for these sizes. Never change the cart directly.
  const sizeGroups = {
  "ZIP-OLB": [
    [
      "ZIP-OLB-SM",
      "S/M",
      "/sportyvnyi-kostium-aira-zip-olyvkovyi-bezhevyi/"
    ],
    [
      "ZIP-OLB-ML",
      "M/L",
      "/sportyvnyi-kostium-aira-zip-olyvkovyi-bezhevyi/555/"
    ],
    [
      "ZIP-OLB-LX",
      "L/XL",
      "/sportyvnyi-kostium-aira-zip-olyvkovyi-bezhevyi/556/"
    ]
  ],
  "ZIP-BOL": [
    [
      "ZIP-BOL-SM",
      "S/M",
      "/sportyvnyi-kostium-aira-zip-bezhevyi-olyvkovyi/"
    ],
    [
      "ZIP-BOL-ML",
      "M/L",
      "/sportyvnyi-kostium-aira-zip-bezhevyi-olyvkovyi/558/"
    ],
    [
      "ZIP-BOL-LX",
      "L/XL",
      "/sportyvnyi-kostium-aira-zip-bezhevyi-olyvkovyi/559/"
    ]
  ],
  "ZIP-BRB": [
    [
      "ZIP-BRB-SM",
      "S/M",
      "/sportyvnyi-kostium-aira-zip-bordo-bezhevyi/"
    ],
    [
      "ZIP-BRB-ML",
      "M/L",
      "/sportyvnyi-kostium-aira-zip-bordo-bezhevyi/561/"
    ],
    [
      "ZIP-BRB-LX",
      "L/XL",
      "/sportyvnyi-kostium-aira-zip-bordo-bezhevyi/562/"
    ]
  ],
  "ZIP-BBR": [
    [
      "ZIP-BBR-SM",
      "S/M",
      "/sportyvnyi-kostium-aira-zip-bezhevyi-bordo/563/"
    ],
    [
      "ZIP-BBR-ML",
      "M/L",
      "/sportyvnyi-kostium-aira-zip-bezhevyi-bordo/564/"
    ],
    [
      "ZIP-BBR-LX",
      "L/XL",
      "/sportyvnyi-kostium-aira-zip-bezhevyi-bordo/565/"
    ]
  ],
  "HOOD-OLB": [
    [
      "HOOD-OLB-SM",
      "S/M",
      "/sportyvnyi-kostium-aira-hood-olyvkovyi-bezhevyi/"
    ],
    [
      "HOOD-OLB-ML",
      "M/L",
      "/sportyvnyi-kostium-aira-hood-olyvkovyi-bezhevyi/567/"
    ],
    [
      "HOOD-OLB-LX",
      "L/XL",
      "/sportyvnyi-kostium-aira-hood-olyvkovyi-bezhevyi/568/"
    ]
  ],
  "HOOD-BOL": [
    [
      "HOOD-BOL-SM",
      "S/M",
      "/sportyvnyi-kostium-aira-hood-bezhevyi-olyvkovyi/"
    ],
    [
      "HOOD-BOL-ML",
      "M/L",
      "/sportyvnyi-kostium-aira-hood-bezhevyi-olyvkovyi/570/"
    ],
    [
      "HOOD-BOL-LX",
      "L/XL",
      "/sportyvnyi-kostium-aira-hood-bezhevyi-olyvkovyi/571/"
    ]
  ],
  "HOOD-BRB": [
    [
      "HOOD-BRB-SM",
      "S/M",
      "/sportyvnyi-kostium-aira-hood-bordo-bezhevyi/"
    ],
    [
      "HOOD-BRB-ML",
      "M/L",
      "/sportyvnyi-kostium-aira-hood-bordo-bezhevyi/573/"
    ],
    [
      "HOOD-BRB-LX",
      "L/XL",
      "/sportyvnyi-kostium-aira-hood-bordo-bezhevyi/574/"
    ]
  ],
  "HOOD-BBR": [
    [
      "HOOD-BBR-SM",
      "S/M",
      "/sportyvnyi-kostium-aira-hood-bezhevyi-bordo/575/"
    ],
    [
      "HOOD-BBR-ML",
      "M/L",
      "/sportyvnyi-kostium-aira-hood-bezhevyi-bordo/576/"
    ],
    [
      "HOOD-BBR-LX",
      "L/XL",
      "/sportyvnyi-kostium-aira-hood-bezhevyi-bordo/577/"
    ]
  ],
  "MOOD-GRY": [
    [
      "MOOD-GRY-SM",
      "S/M",
      "/sportyvnyi-kostium-aira-mood-siryi-melanzh/"
    ],
    [
      "MOOD-GRY-ML",
      "M/L",
      "/sportyvnyi-kostium-aira-mood-siryi-melanzh/579/"
    ]
  ],
  "MOOD-ORG": [
    [
      "MOOD-ORG-SM",
      "S/M",
      "/sportyvnyi-kostium-aira-mood-pomaranchevyi/"
    ],
    [
      "MOOD-ORG-ML",
      "M/L",
      "/sportyvnyi-kostium-aira-mood-pomaranchevyi/581/"
    ]
  ],
  "MOOD-BLU": [
    [
      "MOOD-BLU-SM",
      "S/M",
      "/sportyvnyi-kostium-aira-mood-nebesno-blakytnyi/"
    ],
    [
      "MOOD-BLU-ML",
      "M/L",
      "/sportyvnyi-kostium-aira-mood-nebesno-blakytnyi/583/"
    ]
  ],
  "MOOD-YEL": [
    [
      "MOOD-YEL-SM",
      "S/M",
      "/sportyvnyi-kostium-aira-mood-vershkovo-zhovtyi/"
    ],
    [
      "MOOD-YEL-ML",
      "M/L",
      "/sportyvnyi-kostium-aira-mood-vershkovo-zhovtyi/585/"
    ]
  ],
  "MOOD-BEG": [
    [
      "MOOD-BEG-SM",
      "S/M",
      "/sportyvnyi-kostium-aira-mood-bezhevyi/"
    ],
    [
      "MOOD-BEG-ML",
      "M/L",
      "/sportyvnyi-kostium-aira-mood-bezhevyi/587/"
    ]
  ],
  "TB-LEG": [
    [
      "TB-LEG-S",
      "S",
      "/termolosyny-zhinochi-chornyi/"
    ],
    [
      "TB-LEG-M",
      "M",
      "/termolosyny-zhinochi-chornyi/633/"
    ],
    [
      "TB-LEG-L",
      "L",
      "/termolosyny-zhinochi-chornyi/634/"
    ],
    [
      "TB-LEG-XL",
      "XL",
      "/termolosyny-zhinochi-chornyi/635/"
    ]
  ],
  "TB-LNG": [
    [
      "TB-LNG-S",
      "S",
      "/termolonhsliv-zhinochyi-chornyi/636/"
    ],
    [
      "TB-LNG-M",
      "M",
      "/termolonhsliv-zhinochyi-chornyi/637/"
    ],
    [
      "TB-LNG-L",
      "L",
      "/termolonhsliv-zhinochyi-chornyi/638/"
    ],
    [
      "TB-LNG-XL",
      "XL",
      "/termolonhsliv-zhinochyi-chornyi/639/"
    ]
  ],
  "TB-TEE": [
    [
      "TB-TEE-S",
      "S",
      "/termofutbolka-zhinocha-chornyi/"
    ],
    [
      "TB-TEE-M",
      "M",
      "/termofutbolka-zhinocha-chornyi/641/"
    ],
    [
      "TB-TEE-L",
      "L",
      "/termofutbolka-zhinocha-chornyi/642/"
    ],
    [
      "TB-TEE-XL",
      "XL",
      "/termofutbolka-zhinocha-chornyi/643/"
    ]
  ],
  "TB-SHO": [
    [
      "TB-SHO-S",
      "S",
      "/termoshorty-zhinochi-chornyi/"
    ],
    [
      "TB-SHO-M",
      "M",
      "/termoshorty-zhinochi-chornyi/645/"
    ],
    [
      "TB-SHO-L",
      "L",
      "/termoshorty-zhinochi-chornyi/646/"
    ],
    [
      "TB-SHO-XL",
      "XL",
      "/termoshorty-zhinochi-chornyi/647/"
    ]
  ]
};
  function showSizes(sku) {
    const group = sizeGroups[sku.slice(0, sku.lastIndexOf('-'))];
    if (!group || !group.some(([id]) => id === sku)) return;
    const area = document.querySelector('.product') || document.body;
    const mount = () => {
      const anchor = area.querySelector('.product__section--modifications,.product__block--modifications') ||
        area.querySelector('.product__section--order,.product__block--orderBox');
      const old = document.getElementById('aira-sizes');
      if (!anchor || /Розмір|Размер|\bSize\b/i.test(anchor.textContent)) {
        old?.remove();
        return;
      }
      if (old) return;
      const nav = document.createElement('nav');
      nav.id = 'aira-sizes';
      nav.setAttribute('aria-label','Розмір виробу');
      nav.style.cssText='display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:12px 0;padding:0 4px';
      nav.textContent='Розмір';
      for (const [id, label, path] of group) {
        const active = id === sku;
        const item = document.createElement(active ? 'span' : 'a');
        if (active) item.setAttribute('aria-current','page');
        else item.href = path;
        item.textContent = label;
        item.style.cssText='display:inline-grid;place-items:center;box-sizing:border-box;min-width:44px;min-height:44px;padding:0 9px;border:1px solid #655f53;border-radius:4px;font-weight:600;text-decoration:none;'+
          (active ? 'background:#363128;color:#fff' : 'background:#fff;color:#363128');
        nav.append(item);
      }
      if (anchor.className.includes('modifications')) anchor.after(nav);
      else anchor.before(nav);
    };
    mount();
    new MutationObserver(mount).observe(area,{childList:true,subtree:true});
  }
  const start = () => {
    const sku = document.querySelector('meta[itemprop="sku"]')?.content || '';
    if (document.querySelector('h1[itemprop="name"]')) showSizes(sku);
    if (/^FLC-(NVY|BGE)-(SM|ML)$/.test(sku)) return fleece(sku);
    const key = document
      .querySelector('meta[itemprop="sku"]')
      ?.content?.split("-")[0];
    const id = match[key];
    if (!id || !document.querySelector('h1[itemprop="name"]')) return;
    const box = document.createElement("details");
    box.id = "aira-measures";
    const add = (parent, tag, text) => {
      const el = document.createElement(tag);
      if (text != null) el.textContent = text;
      parent.append(el);
      return el;
    };
    add(
      box,
      "style",
      `
    #aira-measures{display:block;margin:14px auto;border-block:1px solid #d9caad;padding:0;color:#363128;font:inherit;max-width:100%;text-align:left}
    #aira-measures summary{display:flex;align-items:center;justify-content:space-between;cursor:pointer;list-style:none;font-size:15px;font-weight:600;padding:14px 0}
    #aira-measures summary::-webkit-details-marker{display:none}
    #aira-measures summary:after{content:'+';font-size:21px;color:#1d6e9b}
    #aira-measures[open] summary:after{content:'−'}
    #aira-measures p{font-size:13px;line-height:1.5;margin:0 0 12px}
    #aira-measures table{border-collapse:collapse;width:100%;margin:0 0 16px;font-size:13px}
    #aira-measures th,#aira-measures td{padding:8px 4px;text-align:center;border-bottom:1px solid #d9caad;white-space:nowrap}
    #aira-measures th:first-child{text-align:left;white-space:normal}
    #aira-measures thead{background:#ede2ce}
    #aira-measures tbody th{font-weight:400}
    #aira-measures a{display:inline-block;color:#1d6e9b;text-decoration:underline;font-size:14px;padding:6px 0 14px;margin-right:1em}
    `,
    );
    add(box, "summary", "Таблиця замірів виробу, см");
    const body = add(box, "div");
    for (const [page, title] of [
      ["sizes", "Схема з розмірами"],
      ["size", "Підібрати розмір"],
    ]) {
      const a = add(box, "a", title);
      a.href =
        origin +
        "/" +
        page +
        "?model=" +
        id +
        "&utm_source=shop&utm_medium=measurements";
      a.target = "_blank";
      a.rel = "noopener";
    }
    const mount = () => {
      if (box.isConnected) return;
      const anchor = document.querySelector(
        ".product__section--modifications,.product__block--modifications,.product__section--order,.product__block--orderBox",
      );
      if (anchor) anchor.after(box);
    };
    mount();
    const root =
      document.querySelector(".product") ||
      document.querySelector("main") ||
      document.body;
    new MutationObserver(mount).observe(root, {
      childList: true,
      subtree: true,
    });
    const msg = add(body, "p", "Завантажуємо заміри…");
    fetch(origin + "/aira-fit.json", {
      credentials: "omit",
      referrerPolicy: "no-referrer",
    })
      .then((r) => r.json())
      .then((data) => {
        const model = data.models.find((m) => m.id === id);
        if (!model) throw Error("No chart");
        msg.textContent =
          "Ширина — це половина обхвату готової речі. Порівняйте з одягом, розкладеним на рівній поверхні.";
        if (id === "sport")
          add(body, "p", "Один спільний замір без прив’язки до розміру.");
        for (const part of model.parts) {
          const table = add(body, "table");
          const row = add(add(table, "thead"), "tr");
          add(row, "th", part.name).scope = "col";
          for (const size of model.sizes) add(row, "th", size).scope = "col";
          const tbody = add(table, "tbody");
          for (const f of part.measures) {
            const tr = add(tbody, "tr");
            add(tr, "th", f.label).scope = "row";
            model.sizes.forEach((_, j) => add(tr, "td", f.values[j] ?? "—"));
          }
        }
        if (id === "teddy")
          add(body, "p", "Для M/L довжину спинки поки не виміряно.");
      })
      .catch(() => {
        msg.textContent = "Відкрийте схему нижче, щоб переглянути заміри.";
      });
  };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
