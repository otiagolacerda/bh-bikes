import json,os
SRC='/mnt/user-data/uploads/6457d6e2-BH_Bikes_2026_Pricelist_AED_53pct_Markup.xlsx.txt'
rows={}
for line in open(SRC,encoding='utf-8'):
    p=line.rstrip('\n').split('\t')
    if len(p)>=7 and p[0].strip():
        try: float(p[5]); float(p[6])
        except ValueError: continue
        rows[p[0].strip()]=dict(specs=[s.strip() for s in p[2].split('/') if s.strip() and s.strip()!='-'],sizes=[z.strip() for z in p[3].strip().split('/')],bhu=p[4].strip(),sale=round(float(p[5]),2),dealer=round(float(p[6]),2))
HEX={'rojobh':'#c8102e','antracita':'#3a3a3c','carbono':'#1c1c1c','grisoscuro':'#555555','grisclaro':'#c9c9c9','blanco':'#f2f2f2',
'granate':'#7a1f2b','palido':'#d9c8b0','oxido':'#a0522d','cobalto':'#2f4fa2','negro':'#111111','azuloscuro':'#1f2a44',
'verdegris':'#7f9c94','lavanda':'#b8a9d9','azul':'#2a3d8f','verde':'#3aa37a','azulverde':'#1f3b44','aguamar':'#7fd1c7',
'verdepino':'#1f4a33','dorado':'#c9a14a','verdeoscuro':'#234a3a','verdeclaro':'#8cc6a3','cooper':'#b06a3b','rojooscuro':'#7a1414'}
# photo colour name -> (swatch keys, finish)
PAL={
 'ultralight':[('rojobh',['rojobh','antracita'],'gloss'),('carbono',['carbono','grisclaro'],'gloss'),('blanco',['blanco','antracita'],'matt')],
 'rs1':[('antracita',['antracita','rojobh'],'gloss'),('grisclaro',['grisclaro','antracita'],'gloss'),('granate',['granate','grisoscuro'],'matt'),('blanco',['blanco','carbono'],'gloss')],
 'trail-c':[('aguamar',['azulverde','aguamar'],''),('azul',['azul','verde'],''),('verdepino',['verdepino','dorado'],'')],
 'trail-a':[('palido',['palido','dorado'],'matt'),('verdeoscuro',['verdeoscuro','verdeclaro'],'gloss'),('carbono',['carbono','cooper'],'gloss'),('oxido',['oxido','cooper'],'gloss'),('rojooscuro',['rojooscuro','rojobh'],'gloss')],
 'lynx-race':[('palido',['palido','oxido'],''),('carbono',['carbono','rojobh'],''),('blanco',['blanco','cobalto'],'')],
 'lynx-sls':[('negro',['negro','azuloscuro','oxido'],''),('grisclaro',['grisclaro','cobalto'],''),('granate',['granate','oxido','lavanda'],'')],
 'expert':[('granate',['granate','rojooscuro'],''),('verdeoscuro',['verdeoscuro','verdegris'],''),('antracita',['antracita','blanco'],'')],
}
D={'ultralight':dict(pt='Estrada · carbono ultraleve para subir rápido',en='Road · ultralight carbon built to climb fast',es='Carretera · carbono ultraligero para subir rápido',ar='طريق · كربون فائق الخفة للصعود بسرعة'),
'rs1':dict(pt='Estrada · carbono de competição, rígido e reativo',en='Road · stiff, responsive carbon race bike',es='Carretera · carbono de competición, rígida y reactiva',ar='طريق · دراجة سباق كربونية صلبة وسريعة الاستجابة'),
'lynx-trail':dict(pt='MTB trail · suspensão total para descer e subir',en='Trail MTB · full suspension for climbs and descents',es='MTB trail · doble suspensión para subir y bajar',ar='دراجة جبلية للمسارات · تعليق كامل للصعود والنزول'),
'lynx-race':dict(pt='MTB cross-country · suspensão total de corrida',en='Cross-country MTB · full-suspension race bike',es='MTB cross-country · doble suspensión de competición',ar='دراجة جبلية كروس كنتري · تعليق كامل للسباقات'),
'lynx-sls':dict(pt='MTB cross-country · a Lynx mais leve, feita para competir',en='Cross-country MTB · the lightest Lynx, built to race',es='MTB cross-country · la Lynx más ligera, hecha para competir',ar='دراجة جبلية كروس كنتري · أخف Lynx، مصممة للسباق'),
'expert':dict(pt='MTB hardtail de alumínio · cross-country e passeio',en='Aluminum hardtail MTB · cross-country and leisure riding',es='MTB rígida de aluminio · cross-country y paseo',ar='دراجة جبلية ألمنيوم بتعليق أمامي · كروس كنتري ونزهات')}
# (2027 code, model name, 2026 price row or None, palette, frame material)
FAM=[
 ('ultralight','ROAD','ULTRALIGHT',[('LR907','Ultralight 9.0','LR906','ultralight',''),('LR807','Ultralight 8.0','LR806','ultralight',''),('LR707','Ultralight 7.0','LR706','ultralight',''),('LR607','Ultralight 6.0','LR606','ultralight','')]),
 ('rs1','ROAD','RS1',[('LA557','RS1 5.5','LA556','rs1',''),('LA507','RS1 5.0','LA506','rs1',''),('LA457','RS1 4.5','LA456','rs1',''),('LA427','RS1 4.2',None,'rs1',''),('LA407','RS1 4.0','LA406','rs1',''),('LA357','RS1 3.5','LA356','rs1','')]),
 ('lynx-trail','MTB','LYNX TRAIL',[('DT906','Lynx Trail 9.0','DT906','trail-c','carbon'),('DA953','Lynx Trail 9.5','DT806','trail-a','alu'),('DA903','Lynx Trail 9.0','DA903','trail-a','alu')]),
 ('lynx-race','MTB','LYNX RACE',[(c,'Lynx Race '+n,c[:-1]+'6','lynx-race','') for c,n in [('DX807','8.0'),('DX707','7.0'),('DX657','6.5'),('DX607','6.0'),('DX407','4.0'),('DX307','3.0')]]),
 ('lynx-sls','MTB','LYNX SLS',[(c,'Lynx SLS '+n,c[:-1]+'6','lynx-sls','') for c,n in [('DS957','9.5'),('DS907','9.0'),('DS857','8.5'),('DS807','8.0'),('DS707','7.0'),('DS657','6.5'),('DS607','6.0')]]),
 ('expert','MTB','EXPERT',[(c,'Expert '+n,c[:-1]+'6','expert','') for c,n in [('A5597','5.5'),('A5097','5.0'),('A4597','4.5'),('A4097','4.0')]]),
]
IMG='/home/user/site/img27'
out=[]
for fid,grp,fname,ms in FAM:
    models=[];allsz=[]
    for code,name,ref,pal,mat in ms:
        r=rows[ref] if ref else None
        sizes=r['sizes'] if r else ['XS','S','M','L','XL']
        cols=[]
        for nm,keys,fin in PAL[pal]:
            img=f'img27/{code}-{nm}.jpg'
            assert os.path.exists('/home/user/site/'+img),img
            cols.append(dict(id=nm,keys=keys,fin=fin,a=HEX[keys[0]],b=HEX[keys[-1]],img=img))
        models.append(dict(code=code,name=name,ref=ref,mat=mat,specs=r['specs'] if r else [],sizes=sizes,bhu=r['bhu'] if r else '-',
            sale=r['sale'] if r else None,dealer=r['dealer'] if r else None,colors=cols))
        for z in sizes:
            if z not in allsz: allsz.append(z)
    out.append(dict(id=fid,group=grp,name=fname,desc=D[fid],sizes=allsz,models=models))
data=json.dumps(out,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
tpl=open('/home/user/build/tpl5.html',encoding='utf-8').read()
assert '/*DATA*/[]' in tpl
html=tpl.replace('/*DATA*/[]',data)
open('/home/user/site/index.html','w',encoding='utf-8').write(html)
used={c['img'] for f in out for m in f['models'] for c in m['colors']}
print('ok',len(html),sum(len(f['models']) for f in out),'imgs',len(used))
