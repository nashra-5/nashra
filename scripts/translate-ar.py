import json,os,time,sys
from argostranslate import translate
titles=json.load(open('data/rendered-titles.json'))
out=json.load(open('data/wwtr-ar2.json')) if os.path.exists('data/wwtr-ar2.json') else {}
todo=[t for t in titles if t not in out]
print('todo',len(todo),flush=True)
t0=time.time()
for i,t in enumerate(todo):
    if time.time()-t0>1500: break  # 25-min hard cap
    try: out[t]=translate.translate(t,'en','ar')
    except Exception as e: print('ERR',str(e)[:80],flush=True); continue
    if (i+1)%40==0:
        json.dump(out,open('data/wwtr-ar2.json','w'),ensure_ascii=False)
        print('done',i+1,'elapsed',round(time.time()-t0),flush=True)
json.dump(out,open('data/wwtr-ar2.json','w'),ensure_ascii=False)
print('FINISHED total',len(out),flush=True)
