#!/usr/bin/env python3
"""Regenerate the dictionary in the standalone HTML from locales/ru-en.json."""
from pathlib import Path
import json,re
root=Path(__file__).resolve().parent.parent
html=root/'VGA_Studio.html'
locale=json.loads((root/'locales'/'ru-en.json').read_text(encoding='utf-8'))
assert all(isinstance(k,str) and isinstance(v,str) and k and v for k,v in locale.items())
payload=json.dumps(locale,ensure_ascii=False,separators=(',',':')).replace('</script','<\\/script')
s=html.read_text(encoding='utf-8')
pattern=r'(/\* BEGIN LOCALE DATA \*/\n)const UI_EN=.*?;\n(/\* END LOCALE DATA \*/)'
result,n=re.subn(pattern,lambda m:m[1]+'const UI_EN='+payload+';\n'+m[2],s,count=1,flags=re.S)
assert n==1,'Locale block missing'
html.write_text(result,encoding='utf-8')
