#!/usr/bin/env python3
"""Sperre der Spur C (docs/plan/auto-lauf-c.json) schreiben – Herzschlag aus der echten Uhr (Lehre LC1).

Aufruf:
  python3 tools/sperre_c.py herz [--paket TEXT] [--notiz TEXT]     Herzschlag erneuern (status bleibt)
  python3 tools/sperre_c.py nimm --auftrag ID [--paket ..] [--notiz ..]   status "läuft", start = jetzt
  python3 tools/sperre_c.py frei [--erledigt A,B] [--naechstes TEXT] [--notiz ..]
"""
import argparse, json, subprocess, sys
from pathlib import Path

PFAD = Path(__file__).resolve().parent.parent / 'docs/plan/auto-lauf-c.json'


def jetzt():
    return subprocess.run(['date', '--iso-8601=seconds'], env={'TZ': 'Europe/Berlin'},
                          capture_output=True, text=True, check=True).stdout.strip()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('was', choices=['herz', 'nimm', 'frei'])
    ap.add_argument('--auftrag')
    ap.add_argument('--paket')
    ap.add_argument('--notiz')
    ap.add_argument('--erledigt')
    ap.add_argument('--naechstes')
    a = ap.parse_args()
    s = json.loads(PFAD.read_text(encoding='utf-8'))
    t = jetzt()
    if a.was == 'nimm':
        s['status'] = 'läuft'
        s['start'] = t
    elif a.was == 'frei':
        s['status'] = 'frei'
    s['herzschlag'] = t
    if a.auftrag:
        s['auftrag'] = a.auftrag
    if a.paket:
        s['paket'] = a.paket
    if a.notiz:
        s['notiz'] = a.notiz
    if a.erledigt:
        s['erledigt'] = [x.strip() for x in a.erledigt.split(';') if x.strip()]
    if a.naechstes:
        s['naechstes_paket'] = a.naechstes
    PFAD.write_text(json.dumps(s, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(PFAD.name, s['status'], s['herzschlag'])


if __name__ == '__main__':
    sys.exit(main())
