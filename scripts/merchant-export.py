"""Manual backup for AIRA only. python3 scripts/merchant-export.py export.xlsx new-file.txt
Use a fresh extended Horoshop export. Check counts, sizes and Google diagnostics before reuse.
Input and output belong outside the repository. No network access or publishing.
"""
from pathlib import Path
import zipfile,xml.etree.ElementTree as ET,re,collections
import sys
p=Path(sys.argv[1])
z=zipfile.ZipFile(p)
def parse(x):return ET.fromstring(z.read('xl/'+x+'.xml').decode().replace(' xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"',''))
ss=[''.join(x.itertext()) for x in parse('sharedStrings')] if 'xl/sharedStrings.xml' in z.namelist() else []
def val(x):
 v=x.findtext('v','')
 return ss[int(v)] if x.get('t')=='s' else (''.join(x.itertext()) if x.get('t')=='inlineStr' else v)
rows=[{re.sub('[0-9]','',x.get('r')):val(x) for x in r.findall('c')} for r in parse('worksheets/sheet1').findall('.//row')]
import html,csv
a=[r for r in rows[1:] if r.get('K')=='Да' and r.get('F')=='AIRA' and 'Google Feed for Merchant Center' in r.get('AK','').split('; ') and r.get('L')=='В наявності']
assert rows[0]['AK']=='Выгружать на маркетплейсы' and rows[0]['Y'].endswith('(MPN)')
assert len(a)==len(set(r['A'] for r in a))>0
imgs={r['B']:r['N'].split(';')[0].strip() for r in a if r.get('N')}
data=[]
for r in a:
 sku=r['A']; last=sku.split('-')[-1]
 assert r.get('Y',sku)==sku and not r.get('X') and r['J']=='грн' and r['AL']=='Новий',sku
 if not r.get('AZ') and sku.split('-')[0] not in ('TB','ZIP','HOOD','MOOD'):raise ValueError('Check size for '+sku)
 size=r.get('AZ') or {'LX':'L/XL','SM':'S/M','ML':'M/L'}.get(last,last)
 if size not in ('S/M','M/L','L/XL','S','M','L','XL'):raise ValueError(sku)
 name=r['E']
 desc=html.unescape(re.sub('<[^>]*>', ' ', r['AE'].split('<div id="target"')[0]))
 desc=' '.join(desc.split()).split('Розміри:')[0].split('Власне виробництво в Одесі.')[0].strip()
 color=name.split(' — ')[-1] if ' — ' in name else r['W']
 d=dict(id=sku,title=name+' · '+size,description=desc,link=r['R'],image_link=imgs[r['B']],availability='in_stock',price=r['H']+' UAH',condition='new',brand='AIRA',mpn=sku,item_group_id=r['B'],color=color,size=size,age_group='adult',gender='female',product_type=r['G'])
 assert 'ruffle' not in desc and d['link'].startswith('https://shop.wearaira.com/') and d['image_link'].startswith('https://shop.wearaira.com/') and all(d.values()) and len(desc)>40,(sku,len(desc))
 data.append(d)
print(len(data),len(imgs),len(set(x['link'] for x in data)),[r['id'] for r in data if len(r['color'])>30])
with open(sys.argv[2],'x',encoding='utf-8') as f:
 writer=csv.DictWriter(f,fieldnames=data[0].keys(),delimiter='\t',lineterminator='\n');writer.writeheader();writer.writerows(data)
