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
  const start = () => {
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
