import sax from 'sax';
import { decodeHTML } from 'entities';

const sizes = {SM:'S/M',ML:'M/L',LX:'L/XL',S:'S',M:'M',L:'L',XL:'XL'};
const fields = new Set('id title description link image_link additional_image_link availability price sale_price condition brand mpn product_type google_product_category color size gender age_group item_group_id'.split(' '));
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');

export function merchant(xml) {
  const parser = sax.parser(true);
  let item, key, value;
  const seen = new Set(), rows = [];
  parser.ondoctype = () => {throw Error('Unexpected DTD')};
  parser.onopentag = ({name}) => {
    if(name === 'item') item = {};
    else if(item) { key = name.replace(/^g:/,''); value = ''; }
  };
  parser.ontext = parser.oncdata = t => { if(item && key) value += t; };
  parser.onclosetag = name => {
    if(!item) return;
    if(name !== 'item') {
      if(fields.has(key) && value.trim()) (item[key] ??= []).push(value.trim());
      key = null;
      return;
    }
    const d = Object.fromEntries(Object.entries(item).map(([k,v])=>[k,v[0]]));
    const {id,title} = d;
    const prefix = id.slice(0,id.lastIndexOf('-'));
    const code = id.slice(prefix.length+1);
    d.size ||= prefix.startsWith('TRIO-') && code==='LX' ? 'M/L' : sizes[code];
    d.color ||= title.includes(' — ') ? title.split(' — ').pop().trim() : '';
    d.item_group_id ||= prefix + (prefix.startsWith('TB-') || ['S','M','L','XL'].includes(code) ? '-S' : '-SM');
    d.gender ||= 'female';
    d.age_group ||= 'adult';
    d.mpn ||= id;
    d.description = decodeHTML(d.description.replace(/<[^>]*>/g,' '))
      .replace(/Today\s+\d{1,2}-\d{1,2}-\d{4}\s+you use ruffle!/gi,' ')
      .replace(/\s+/g,' ').trim();
    if(!id || seen.has(id) || !prefix || !d.color || !d.size || !d.image_link ||
      !d.availability || !d.price || !d.description || /ruffle/i.test(d.description) ||
      !d.link?.startsWith('https://shop.wearaira.com/') || d.brand!=='AIRA') throw Error('Check product fields');
    d.description = d.description.split('Розміри:')[0].split('Власне виробництво в Одесі.')[0].trim();
    d.availability = d.availability.replaceAll(' ','_');
    const price = /^(\d+(?:\.\d{1,2})?) UAH$/.exec(d.price);
    if(!price || Number(price[1]) <= 0 || !d.description ||
       !['in_stock','out_of_stock','preorder','backorder'].includes(d.availability) ||
       !['cdn.horoshop.ua','shop.wearaira.com'].includes(new URL(d.image_link).hostname))
      throw Error('Invalid catalogue data');
    d.price = Number(price[1]).toFixed(2)+' UAH';
    // Keep the approved cover only while it still belongs to the live gallery.
    const cover = {'HOOD-BBR':'31649952770513','CITY-GRF':'48279565880212',
      'TH-COF':'43773375688826','LC-BLK':'77321932072030',
      'TB-LEG':'33130638521632','TB-TEE':'18885332006681'}[prefix];
    const gallery = item.additional_image_link || [];
    const i = cover ? gallery.findIndex(url=>url.includes('/'+cover+'.')) : -1;
    if(i>=0) [d.image_link,gallery[i]] = [gallery[i],d.image_link];
    seen.add(id);
    d.title = title + ' · ' + d.size;
    const tag = (k,v) => '<g:'+k+'>'+escape(v)+'</g:'+k+'>';
    const body = Object.entries(d).map(([k,v])=>k==='additional_image_link' ?
      item[k].slice(0,10).map(u=>tag(k,u)).join('') : tag(k,v)).join('');
    rows.push('<item>'+body+'</item>');
    item = null;
  };
  parser.write(xml).close();
  if(!rows.length) throw Error('Empty feed');
  return '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>AIRA</title><link>https://shop.wearaira.com/</link><description>Жіночий одяг AIRA</description>'+rows.join('\n')+'</channel></rss>';
}

export default async request => {
  if(!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405});
  const headers = {'X-Robots-Tag':'noindex, nofollow','Content-Type':'application/xml; charset=utf-8'};
  try {
    const token = process.env.AIRA_SHOP_XML_KEY;
    if(!/^[0-9a-f]{32}$/.test(token)) throw Error('Missing config');
    const r = await fetch('https://shop.wearaira.com/marketplace-integration/google-feed/'+token+'?langId=3',
      {redirect:'error',signal:AbortSignal.timeout(15000)});
    if(!r.ok) throw Error('Unavailable');
    const result = merchant(await r.text());
    headers['Netlify-CDN-Cache-Control']='public, s-maxage=300';
    return new Response(request.method==='HEAD'?null:result,{headers});
  } catch {
    return new Response(null,{status:503,headers:{'Cache-Control':'no-store'}});
  }
};
export const config = {path:'/merchant-ua.xml'};

