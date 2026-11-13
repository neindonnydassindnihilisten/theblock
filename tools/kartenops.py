# THE BLOCK – Karten-Änderungen als Daten (12.11.2026, 4:50). Wird von tools/stadt_derblock2.py geladen und von tools/kartenedit.py geschrieben.
# Jede Änderung ist ein Schritt: dict(op=…, …). Die Schritte liegen in art/karte2/aenderungen.json und werden der Reihe nach auf die Kartenbeschreibung (CFG) angewandt.
# Damit ist die Karte immer = Generator + Beschreibung + Änderungsliste; jeder Schritt lässt sich einzeln zurücknehmen. Ein späterer Editor für Nutzer schreibt dieselben Schritte.
#
# Schritte:
#   sonderbau_setzen   wer, bei=[x,y]            Sonderbau an die nächste freie Stelle am Gehweg bei diesem Punkt (Suchkreis 12 Felder)
#   sonderbau_aendern  wer, felder={…}           Größe und alles andere: b, t, h, hof, d, n, marke, form, innen, vorplatz, parkplatz …
#   sonderbau_neu      eintrag={s, art, n, bei, b, t, h, d, hof, …}
#   sonderbau_weg      wer
#   laden_neu          s, bei=[x,y] | fl | linie, n=1, marke, kette, spiel
#   laden_weg          s, [fl | linie]
#   grundstueck_setzen id, f=[x,y,b,t]  (neu oder verschieben)   ·   grundstueck_weg id
#   bau_neu            eintrag={art, n, x, y, b, t, h, d}        ·   bau_weg n
#   platz_neu          n, f=[[x,y],…] | (x, y, r), boden          ·   platz_weg n
#   frei               f=[x0,y0,x1,y1]                             Fläche frei halten (dort entsteht kein Haus)
#   einbahn            bei=[x,y], was='an'|'aus'|'drehen'
#   cfg                pfad='hafen.hallen', wert=…                 beliebiger Wert der Beschreibung (tiefster Eingriff)
# „wer" bei Sonderbauten: 's' oder 's:Marke' (z. B. 'supermarkt:Alda') oder der Name.


def _sb(cfg, wer):
    s, _, marke = wer.partition(':'); L = cfg.setdefault('sonderbauten', [])
    tr = [e for e in L if (e['s'] == s or e['n'].lower() == s.lower() or e['art'] == s) and (not marke or e.get('marke', '').lower() == marke.lower())]
    if len(tr) != 1: raise SystemExit('Sonderbau „%s“: %d Treffer (%s)' % (wer, len(tr), ', '.join('%s:%s' % (e['s'], e.get('marke', '')) for e in L)))
    return tr[0]


def anwenden(cfg, schritte):
    for st in schritte:
        op = st['op']
        if op == 'sonderbau_setzen': e = _sb(cfg, st['wer']); e['bei'] = tuple(st['bei']); e['umkreis'] = st.get('umkreis', 12)
        elif op == 'sonderbau_aendern': _sb(cfg, st['wer']).update(st['felder'])
        elif op == 'sonderbau_neu':
            e = dict(st['eintrag']); e['bei'] = tuple(e['bei']); e.setdefault('art', e['s']); e.setdefault('n', e['s'].capitalize()); e.setdefault('d', 'flach'); e.setdefault('h', 1); e.setdefault('umkreis', 12)
            cfg.setdefault('sonderbauten', []).append(e); cfg['orte'] = [o for o in cfg['orte'] if o['s'] != e['s']]
        elif op == 'sonderbau_weg': cfg['sonderbauten'].remove(_sb(cfg, st['wer']))
        elif op == 'laden_neu':
            o = {k: v for k, v in st.items() if k not in ('op', 'nr', 'text')}; o.setdefault('n', 1)
            if 'bei' in o: o['bei'] = tuple(o['bei'])
            cfg['orte'].append(o)
        elif op == 'laden_weg': cfg['orte'] = [o for o in cfg['orte'] if not (o['s'] == st['s'] and all(o.get(k) == st[k] for k in ('fl', 'linie') if k in st))]
        elif op == 'grundstueck_setzen':
            L = cfg.setdefault('grundstuecke', []); g = next((g for g in L if g['id'] == st['id']), None)
            if g: g['f'] = tuple(st['f']); g.update({k: st[k] for k in ('n', 'lage', 'erlaubt') if k in st})
            else: L.append(dict(id=st['id'], n=st.get('n', 'Grundstück ' + st['id']), f=tuple(st['f']), lage=st.get('lage', '')))
        elif op == 'grundstueck_weg': cfg['grundstuecke'] = [g for g in cfg.get('grundstuecke', []) if g['id'] != st['id']]
        elif op == 'bau_neu': cfg.setdefault('bauten', []).append(dict(st['eintrag']))
        elif op == 'bau_weg': cfg['bauten'] = [b for b in cfg.get('bauten', []) if b['n'] != st['n']]
        elif op == 'platz_neu':
            p = dict(n=st['n'], boden=st.get('boden', 'WALK'))
            if 'r' in st: p.update(x=st['x'], y=st['y'], r=st['r'])
            else: p['f'] = [tuple(q) for q in st['f']]
            cfg.setdefault('plaetze', []).append(p)
        elif op == 'platz_weg': cfg['plaetze'] = [p for p in cfg.get('plaetze', []) if p['n'] != st['n']]
        elif op == 'frei': cfg.setdefault('sperren', []).append(tuple(st['f']))
        elif op == 'einbahn': cfg.setdefault('einbahn', {}).setdefault('fest', []).append((st['bei'][0], st['bei'][1], st['was']))
        elif op == 'cfg':
            teile = st['pfad'].split('.'); d = cfg
            for t in teile[:-1]: d = d[int(t)] if isinstance(d, (list, tuple)) else d.setdefault(t, {})
            if isinstance(d, list): d[int(teile[-1])] = st['wert']
            else: d[teile[-1]] = st['wert']
        else: raise SystemExit('unbekannter Schritt: ' + op)
    return cfg
