import sys, importlib.util, json
root=sys.argv[1]
spec=importlib.util.spec_from_file_location('pv', root+'/tools/karte3/pruef_versorgung.py'); pv=importlib.util.module_from_spec(spec); spec.loader.exec_module(pv)
pv.SOLL['telefon']['weg']=[(0.9, 300),(1.0,600)]
D=pv.lade(); E=pv.messe(D); r=E['arten']['telefon']
print(root, 'n', r['anzahl'], 'median', r['weg_median'], '90', r['weg_90'], 'max', r['weg_max'], 'ueber300', r.get('ueber_300'), 'ueber600', r.get('ueber_600'))
print(json.dumps(r.get('weg_viertel'), ensure_ascii=False))
