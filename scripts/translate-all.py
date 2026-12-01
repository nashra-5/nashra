import json,os,time,sys
from argostranslate import translate
titles=json.load(open('data/rendered-titles.json'))
lang=sys.argv[1]
outp=f'data/wwtr-{lang}2.json'
out=json.load(open(outp)) if os.path.exists(outp) else {}
todo=[t for t in titles if t not in out]
print(lang,'todo',len(todo),flush=True)
t0=time.time()
for i,t in enumerate(todo):
    if time.time()-t0>2700: break
    try: out[t]=translate.translate(t,'en',lang)
    except Exception as e: print('ERR',str(e)[:80],flush=True); continue
    if (i+1)%100==0:
        json.dump(out,open(outp,'w'),ensure_ascii=False)
        print(lang,'done',i+1,'elapsed',round(time.time()-t0),flush=True)
json.dump(out,open(outp,'w'),ensure_ascii=False)
print(lang,'FINISHED total',len(out),flush=True)
