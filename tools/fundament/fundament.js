// THE BLOCK – Fundament des neuen Spiels (Auftrag 2026-12-10-1832-fundament, Bauzettel docs/plan/bauzettel-fundament.md).
// Okay: „fang schonmal an zu bauen, was sicher gebaut werden kann“ (Dudel, 10.12., 18:46) – Kern ohne Einbau in den Motor.
// Uhr, fester Spielschritt (60 je Sekunde, Dudel 18:39), fester Zufall, drei Stufen nah/mittel/fern (Dudel 18:39), Ereignisweg mit Zeugen,
// Chronik (eine Spielwoche, dann Zahl je Gebiet; Dudel 18:40), Zeitsprung-Regel (Ü2), ein Speicherweg (Ü1), Warentabelle (Ü3, Rahmen).
// Läuft ohne Bild in Node und im Browser. Neu geschrieben; Lehren aus src/k3/fundament.js und spielstand.js (LM42, prüfen vor schreiben, Siegel).
// Grundsätze: verbindungen.md Abschnitt 2 (fester Takt, feste Reihenfolge, Ereignisse wirken in der nächsten Runde, eigener Zufall, nichts hängt),
// mehrspieler.md Abschnitt 3 (Simulation ohne Zeichnen und Eingabe, feste Nummern, Speichern = Übertragen, Prüfsumme).
(function (wurzel) {
  'use strict';
  const SCHRITTE_JE_SEK = 60;                   // Dudel, 10.12., 18:39 (Karte „Spielschritt“)
  const DT = 1 / SCHRITTE_JE_SEK;               // echte Sekunden je Runde
  const TEMPO = 30;                             // 1 Spielminute = 2 s, ein Tag = 48 min (09.12., 00:43)
  const MAX_SCHRITTE_JE_BILD = 5;               // darüber läuft die Welt langsamer, statt zu stocken
  const GRENZE_JE_MINUTE = 200;                 // Meldungen je Spielminute des Geschehens (LM42)
  const CHRONIK_SEK = 7 * 86400;                // eine Spielwoche (Dudel, 10.12., 18:40)
  const FASSUNG = 1;                            // Fassung des Spielstands
  // Feste Reihenfolge der Systeme in einer Runde (verbindungen.md Grundsatz 2); Uhr, Ereignisse und Stufen rechnet das Fundament davor selbst.
  const REIHE = ['stadt', 'leute', 'verkehr', 'bewegung', 'folgen'];
  // Stufen: Startwerte (Bauzettel 2.3), gemessen wird in Stufe 2 mit echten Leuten.
  const STUFEN = { nah: 120, nahRaus: 150, mittel: 400, mittelRaus: 450, kontingentNah: 150, kontingentMittel: 300, wechselJeRunde: 40, mittelAlle: 6 };
  const RANG = { nah: 0, mittel: 1, fern: 2 };

  // ---------- fester Zufall (mulberry32); je System ein eigener Strang, Zustand speicherbar ----------
  class Zufall {
    constructor(saat) { this.s = (saat >>> 0) || 1; }
    zahl() { let t = (this.s = (this.s + 0x6D2B79F5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
    ganz(n) { return Math.floor(this.zahl() * n); }
    zwischen(a, b) { return a + (b - a) * this.zahl(); }
    wahl(liste) { return liste[this.ganz(liste.length)]; }
  }
  function streu(...teile) { let h = 0x811C9DC5; for (const t of teile) { const s = String(t); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0; h = Math.imul(h ^ 0x2F, 0x01000193) >>> 0; } return h >>> 0; }
  // fester Zufall je Ding (ferne Stufe: „ausgewählt, nicht ausgeführt“): gleiche Eingabe, gleiche Zahl
  function wuerfel(...teile) { return new Zufall(streu(...teile)).zahl(); }
  function hash(text) { let h = 0x811C9DC5; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0; return ('0000000' + h.toString(16)).slice(-8); }
  const kopie = (o) => JSON.parse(JSON.stringify(o));
  const zahl = (x) => typeof x === 'number' && Number.isFinite(x);

  // ---------- Uhr ----------
  // t = Spielsekunden seit Tag 0, 0 Uhr. Tag 0 ist ein Montag. Ein Datum trägt die Uhr nur, wenn das Spiel eins setzt (Startdatum: später, Dudel 18:42).
  class Uhr {
    constructor(o = {}) {
      this.datum0 = o.datum ? Date.UTC(+o.datum.slice(0, 4), +o.datum.slice(5, 7) - 1, +o.datum.slice(8, 10)) : null;
      this.wochentag0 = this.datum0 === null ? 0 : (new Date(this.datum0).getUTCDay() + 6) % 7;   // 0 = Montag
      this.t = (o.stunde ?? 8) * 3600 + (o.minute ?? 0) * 60;
    }
    get tag() { return Math.floor(this.t / 86400); }
    get sekundeImTag() { return this.t - this.tag * 86400; }
    get stunde() { return Math.floor(this.sekundeImTag / 3600); }
    get minute() { return Math.floor(this.sekundeImTag / 60) % 60; }
    get wochentag() { return (this.wochentag0 + this.tag) % 7; }
    get werktag() { return this.wochentag < 5; }
    datum() { if (this.datum0 === null) return null; const d = new Date(this.datum0 + this.tag * 86400000); return { jahr: d.getUTCFullYear(), monat: d.getUTCMonth() + 1, tag: d.getUTCDate() }; }
    text() { return String(this.stunde).padStart(2, '0') + ':' + String(this.minute).padStart(2, '0'); }
  }

  // ---------- Stufen nah / mittel / fern ----------
  // Figuren melden sich mit fester Nummer und Lage. Ziel-Stufe nach Abstand zum nächsten Spieler, mit Rand gegen Flackern;
  // Kontingente nach Abstand sortiert (wer schon drin ist, zählt 10 m näher); Wechsel je Runde begrenzt, Abstieg vor Aufstieg,
  // damit kein Kontingent je überschritten wird. Ereignisse heben ihre Umgebung auf mindestens mittel (Grundsatz 6).
  class Stufen {
    constructor(welt) { this.W = welt; this.grenzen = { ...STUFEN }; this.f = new Map(); this.spielerL = new Map(); this.heber = []; this.n = { nah: 0, mittel: 0, fern: 0 }; this.wechselLetzteRunde = 0; this.hoerer = []; }
    spieler(x, z, id = 's1') { this.spielerL.set(id, { x, z }); }
    figur(id, x, z) { const f = this.f.get(id); if (f) { f.x = x; f.z = z; } else { this.f.set(id, { id, x, z, st: 'fern' }); this.n.fern++; } }
    weg(id) { const f = this.f.get(id); if (f) { this.n[f.st]--; this.f.delete(id); } }
    ist(id) { const f = this.f.get(id); return f ? f.st : null; }
    zahl(st) { return this.n[st]; }
    beiWechsel(fn) { this.hoerer.push(fn); }
    heben(x, z, r, bis) { this.heber.push({ x, z, r, bis }); }
    abstand(f) { let d = Infinity; for (const s of this.spielerL.values()) d = Math.min(d, Math.hypot(f.x - s.x, f.z - s.z)); return d; }
    schritt() {
      const K = this.grenzen, t = this.W.uhr.t; this.heber = this.heber.filter(h => h.bis > t);
      const willNah = [], willMittel = [];
      for (const f of this.f.values()) {
        const d = this.abstand(f); f.d = d;
        let ziel = (d <= K.nah || (f.st === 'nah' && d <= K.nahRaus)) ? 'nah' : (d <= K.mittel || (f.st !== 'fern' && d <= K.mittelRaus)) ? 'mittel' : 'fern';
        if (ziel === 'fern') for (const h of this.heber) if (Math.hypot(f.x - h.x, f.z - h.z) <= h.r) { ziel = 'mittel'; break; }
        if (ziel === 'nah') willNah.push(f); else if (ziel === 'mittel') willMittel.push(f);
      }
      const rang = (f, st) => f.d - (f.st === st ? 10 : 0);
      willNah.sort((a, b) => rang(a, 'nah') - rang(b, 'nah') || (a.id < b.id ? -1 : 1));
      const sollNah = new Set(willNah.slice(0, K.kontingentNah).map(f => f.id));
      const mittelKand = willMittel.concat(willNah.slice(K.kontingentNah)).sort((a, b) => rang(a, 'mittel') - rang(b, 'mittel') || (a.id < b.id ? -1 : 1));
      const sollMittel = new Set(mittelKand.slice(0, K.kontingentMittel).map(f => f.id));
      const soll = (f) => sollNah.has(f.id) ? 'nah' : sollMittel.has(f.id) ? 'mittel' : 'fern';
      const ab = [], auf = [];
      for (const f of this.f.values()) { const s = soll(f); if (s !== f.st) (RANG[s] > RANG[f.st] ? ab : auf).push([f, s]); }
      ab.sort((a, b) => b[0].d - a[0].d || (a[0].id < b[0].id ? -1 : 1)); auf.sort((a, b) => a[0].d - b[0].d || (a[0].id < b[0].id ? -1 : 1));
      let w = 0;
      const setze = (f, s) => { const von = f.st; this.n[von]--; this.n[s]++; f.st = s; w++; for (const h of this.hoerer) h(f.id, von, s); };
      for (const [f, s] of ab) { if (w >= K.wechselJeRunde) break; setze(f, s); }
      for (const [f, s] of auf) { if (w >= K.wechselJeRunde) break; if (this.n[s] >= (s === 'nah' ? K.kontingentNah : K.kontingentMittel)) continue; setze(f, s); }
      this.wechselLetzteRunde = w;
    }
    lies() { return { spieler: [...this.spielerL].map(([id, s]) => [id, s.x, s.z]), figuren: [...this.f.values()].map(f => [f.id, f.x, f.z, f.st]), heber: this.heber.map(h => [h.x, h.z, h.r, h.bis]) }; }
    pruefe(d) { return !!d && Array.isArray(d.spieler) && Array.isArray(d.figuren) && Array.isArray(d.heber) && d.figuren.every(f => Array.isArray(f) && f.length === 4 && zahl(f[1]) && zahl(f[2]) && f[3] in RANG) && d.spieler.every(s => Array.isArray(s) && zahl(s[1]) && zahl(s[2])) && d.heber.every(h => Array.isArray(h) && h.length === 4 && h.every(zahl)); }
    schreibe(d) {
      this.spielerL = new Map(d.spieler.map(s => [s[0], { x: s[1], z: s[2] }])); this.f = new Map(); this.n = { nah: 0, mittel: 0, fern: 0 };
      for (const [id, x, z, st] of d.figuren) { this.f.set(id, { id, x, z, st }); this.n[st]++; }
      this.heber = d.heber.map(h => ({ x: h[0], z: h[1], r: h[2], bis: h[3] }));
    }
  }

  // ---------- Ereignisweg ----------
  // Gemeldet in Runde n, verteilt in Runde n+1. Jede Meldung trägt die Zeit ihres Geschehens (auch aus einem Zeitsprung).
  // Grenze je Spielminute des Geschehens; Verworfenes wird gezählt. Zeugen bestimmt der Kanal beim Verteilen, eine Regel für alle.
  class Ereignisse {
    constructor(welt) { this.W = welt; this.neu = []; this.aktiv = []; this.hoerer = []; this.nr = 0; this.jeMin = new Map(); this.verworfen = 0; this.zaehler = {}; }
    melde(art, e = {}) {
      const t = zahl(e.t) ? e.t : this.W.uhr.t, m = Math.floor(t / 60), n = this.jeMin.get(m) || 0;
      if (n >= GRENZE_JE_MINUTE) { this.verworfen++; return null; }
      this.jeMin.set(m, n + 1);
      const ev = { nr: ++this.nr, art, t, x: e.x ?? 0, z: e.z ?? 0, taeter: e.taeter ?? null, opfer: e.opfer ?? null, staerke: e.staerke ?? 1,
        sicht: e.sicht ?? 30, hoer: e.hoer ?? 50, dauer: e.dauer ?? 60, tat: e.tat ?? !!e.taeter, daten: e.daten ?? null };
      this.neu.push(ev); return ev.nr;
    }
    hoere(fn, arten = null) { this.hoerer.push({ fn, arten: arten ? new Set(arten) : null }); }
    zeugen(e) {
      const r = Math.max(e.sicht, e.hoer), z = [], S = this.W.stufen, sicht = this.W.sichtFrei;
      for (const f of S.f.values()) {
        if (f.id === e.taeter || f.id === e.opfer) continue;
        const d = Math.hypot(f.x - e.x, f.z - e.z); if (d > r) continue;
        if (d <= e.sicht && sicht(e.x, e.z, f.x, f.z)) z.push({ id: f.id, gesehen: true }); else if (d <= e.hoer) z.push({ id: f.id, gesehen: false });
      }
      return z;
    }
    verteile() {
      const W = this.W, jetzt = this.neu; this.neu = [];
      this.aktiv = this.aktiv.filter(e => e.t + e.dauer > W.uhr.t);
      for (const e of jetzt) {
        e.zeugen = this.zeugen(e); e.gebiet = W.gebietVon(e.x, e.z);
        if (e.t + e.dauer > W.uhr.t) { this.aktiv.push(e); if (e.tat) W.stufen.heben(e.x, e.z, Math.max(e.sicht, e.hoer), e.t + e.dauer); }
        this.zaehler[e.art] = (this.zaehler[e.art] || 0) + 1;
        if (e.tat && e.zeugen.length) W.chronik.neu(e);
        for (const h of this.hoerer) if (!h.arten || h.arten.has(e.art)) h.fn(e);
      }
      const m = Math.floor(W.uhr.t / 60); if (this.jeMin.size > 20000) for (const k of [...this.jeMin.keys()]) if (k < m - 10080) this.jeMin.delete(k);
      return jetzt.length;
    }
    nahe(x, z, art = null) { return this.aktiv.filter(e => (!art || e.art === art) && Math.hypot(e.x - x, e.z - z) <= Math.max(e.sicht, e.hoer)); }
    lies() { const m = Math.floor(this.W.uhr.t / 60); return { nr: this.nr, verworfen: this.verworfen, zaehler: this.zaehler, neu: this.neu, aktiv: this.aktiv, jeMin: [...this.jeMin].filter(([k]) => k >= m - 10080) }; }
    pruefe(d) { const ev = (e) => !!e && Number.isInteger(e.nr) && typeof e.art === 'string' && zahl(e.t) && zahl(e.x) && zahl(e.z);
      return !!d && Number.isInteger(d.nr) && Number.isInteger(d.verworfen) && typeof d.zaehler === 'object' && Array.isArray(d.neu) && d.neu.every(ev) && Array.isArray(d.aktiv) && d.aktiv.every(ev) && Array.isArray(d.jeMin) && d.jeMin.every(p => Array.isArray(p) && Number.isInteger(p[0]) && Number.isInteger(p[1])); }
    schreibe(d) { this.nr = d.nr; this.verworfen = d.verworfen; this.zaehler = kopie(d.zaehler); this.neu = kopie(d.neu); this.aktiv = kopie(d.aktiv); this.jeMin = new Map(d.jeMin); }
  }

  // ---------- Chronik: Taten mit Zeugen, eine Spielwoche einzeln, danach Zahl je Gebiet ----------
  class Chronik {
    constructor(welt) { this.W = welt; this.taten = []; this.gebiete = {}; }
    neu(e) { this.taten.push({ nr: e.nr, art: e.art, t: e.t, x: e.x, z: e.z, gebiet: e.gebiet, taeter: e.taeter, opfer: e.opfer, staerke: e.staerke,
      gesehen: e.zeugen.filter(z => z.gesehen).map(z => z.id), gehoert: e.zeugen.filter(z => !z.gesehen).map(z => z.id) }); }
    falte() { const grenze = this.W.uhr.t - CHRONIK_SEK; if (!this.taten.length || this.taten[0].t > grenze) return;
      const bleibt = []; for (const k of this.taten) { if (k.t <= grenze) this.gebiete[k.gebiet] = (this.gebiete[k.gebiet] || 0) + k.staerke; else bleibt.push(k); } this.taten = bleibt; }
    lies() { return { taten: this.taten, gebiete: this.gebiete }; }
    pruefe(d) { return !!d && Array.isArray(d.taten) && d.taten.every(k => k && zahl(k.t) && Array.isArray(k.gesehen) && Array.isArray(k.gehoert)) && !!d.gebiete && typeof d.gebiete === 'object' && Object.values(d.gebiete).every(zahl); }
    schreibe(d) { this.taten = kopie(d.taten); this.gebiete = kopie(d.gebiete); }
  }

  // ---------- Welt ----------
  class Welt {
    constructor(o = {}) {
      this.saat = (o.saat ?? 1996) >>> 0; this.runde = 0; this.uhr = new Uhr(o); this.pausiert = false; this.rest = 0; this.springt = null;
      this.systeme = []; this.zufaelle = new Map();
      this.stufen = new Stufen(this); this.ereignisse = new Ereignisse(this); this.chronik = new Chronik(this);
      this.sichtFrei = () => true; this.gebietVon = () => '–';
    }
    zufall(name) { let z = this.zufaelle.get(name); if (!z) { z = new Zufall(streu(this.saat, name)); this.zufaelle.set(name, z); } return z; }
    setzeSicht(fn) { this.sichtFrei = fn; }
    setzeGebiet(fn) { this.gebietVon = fn; }
    // Ein System meldet sich einmal an, mit allem: reihe, schritt(W, dt), alle (jede n-te Runde), springe(von, bis, W), hoere {arten, fn},
    // zustand {lies, pruefe, schreibe} oder ohneZustand: true. Kein System wickelt sich um ein anderes.
    anmelden(name, def) {
      if (this.systeme.some(s => s.name === name)) throw new Error('System doppelt angemeldet: ' + name);
      const reihe = def.reihe ?? 'folgen'; if (!REIHE.includes(reihe)) throw new Error('unbekannte Reihe ' + reihe + ' für ' + name);
      if (['uhr', 'zufall', 'ereignisse', 'chronik', 'stufen'].includes(name)) throw new Error('Name ist dem Fundament vorbehalten: ' + name);
      const s = { name, reihe, def, nr: this.systeme.length, versatz: streu(name) % (def.alle || 1) };
      this.systeme.push(s); this.systeme.sort((a, b) => REIHE.indexOf(a.reihe) - REIHE.indexOf(b.reihe) || a.nr - b.nr);
      if (def.hoere) this.ereignisse.hoere(def.hoere.fn, def.hoere.arten);
      return s;
    }
    abmelden(name) { this.systeme = this.systeme.filter(s => s.name !== name); }
    fehlende() { return this.systeme.filter(s => !s.def.zustand && !s.def.ohneZustand).map(s => s.name); }
    // eine Runde in fester Reihenfolge (verbindungen.md Grundsatz 2)
    schritt() {
      this.runde++; this.uhr.t += DT * TEMPO;
      this.ereignisse.verteile();
      this.stufen.schritt();
      for (const s of this.systeme) {
        const d = s.def; if (!d.schritt) continue;
        const n = d.alle || 1; if (n > 1 && (this.runde + s.versatz) % n) continue;
        d.schritt(this, DT * n);
      }
      if (this.runde % SCHRITTE_JE_SEK === 0) this.chronik.falte();
    }
    // je gezeichnetem Bild: feste Schritte aus der echten Zeit; Rückgabe: Anteil zwischen den letzten beiden Schritten (zum Zeichnen)
    bild(echt) {
      if (this.pausiert) { this.rest = 0; return 0; }
      this.rest += Math.max(0, echt);
      let n = Math.floor(this.rest / DT + 1e-9);
      if (n > MAX_SCHRITTE_JE_BILD) { n = MAX_SCHRITTE_JE_BILD; this.rest = 0; } else this.rest = Math.max(0, this.rest - n * DT);
      for (let i = 0; i < n; i++) this.schritt();
      return Math.min(1, this.rest / DT);
    }
    pause(an) { this.pausiert = !!an; }
    // Zeitsprung (Ü2): Uhr springt, jedes System rechnet den Sprung einmal; dann(W) läuft bei Uhr = bis. Kein Schritt in der Handlung.
    springe(sek, dann = null) {
      if (!(sek > 0)) return false;
      const von = this.uhr.t, bis = von + sek; this.uhr.t = bis; this.springt = { von, bis };
      try { for (const s of this.systeme) if (s.def.springe) s.def.springe(von, bis, this); if (dann) dann(this); }
      finally { this.springt = null; }
      this.chronik.falte(); return true;
    }
    // ---------- Speicherweg (Ü1): ein Weg; erst alles prüfen, dann schreiben; Siegel über alle Teile ----------
    teileDesFundaments() {
      return {
        uhr: { lies: () => ({ t: this.uhr.t, runde: this.runde }), pruefe: d => !!d && zahl(d.t) && d.t >= 0 && Number.isInteger(d.runde) && d.runde >= 0, schreibe: d => { this.uhr.t = d.t; this.runde = d.runde; } },
        zufall: { lies: () => Object.fromEntries([...this.zufaelle].map(([k, z]) => [k, z.s])), pruefe: d => !!d && typeof d === 'object' && Object.values(d).every(s => Number.isInteger(s) && s >= 0),
          schreibe: d => { for (const [k, s] of Object.entries(d)) this.zufall(k).s = s; } },
        ereignisse: this.ereignisse, chronik: this.chronik, stufen: this.stufen
      };
    }
    lies() {
      const teile = {};
      for (const s of this.systeme) if (s.def.zustand) teile[s.name] = s.def.zustand.lies();
      const f = this.teileDesFundaments(); for (const k of Object.keys(f)) teile[k] = f[k].lies();
      return teile;
    }
    pruefsumme() { return hash(JSON.stringify(this.lies())); }
    speichere() { const d = { spiel: 'THE BLOCK', fassung: FASSUNG, teile: kopie(this.lies()) }; siegeln(d); return JSON.stringify(d); }
    lade(text) {
      let d; try { d = typeof text === 'string' ? JSON.parse(text) : text; } catch (e) { return { ok: false, grund: 'kein Spielstand (nicht lesbar)' }; }
      if (!d || d.spiel !== 'THE BLOCK' || !d.teile || typeof d.teile !== 'object') return { ok: false, grund: 'kein Spielstand von THE BLOCK' };
      if (d.fassung !== FASSUNG) return { ok: false, grund: 'Fassung ' + d.fassung + ' passt nicht (erwartet ' + FASSUNG + ')' };
      if (d.siegel !== hash(JSON.stringify(d.teile))) return { ok: false, grund: 'Siegel passt nicht (Spielstand verändert)' };
      const f = this.teileDesFundaments(), plan = [];
      for (const s of this.systeme) if (s.def.zustand) plan.push([s.name, s.def.zustand]);
      for (const k of Object.keys(f)) plan.push([k, f[k]]);
      const bekannt = new Set(plan.map(p => p[0]));
      for (const k of Object.keys(d.teile)) if (!bekannt.has(k)) return { ok: false, grund: 'fremd:' + k };
      for (const [k, z] of plan) { if (!(k in d.teile)) return { ok: false, grund: 'fehlt:' + k }; let ok = false; try { ok = !!z.pruefe(d.teile[k]); } catch (e) { ok = false; } if (!ok) return { ok: false, grund: 'kaputt:' + k }; }
      for (const [k, z] of plan) z.schreibe(kopie(d.teile[k]));
      this.rest = 0; return { ok: true };
    }
  }
  function siegeln(d) { d.siegel = hash(JSON.stringify(d.teile)); return d; }

  // ---------- Preis- und Wirkungstabelle (Ü3): nur der Rahmen; gefüllt in Stufe 4 ----------
  let WAREN = null;
  function setzeWaren(t) { if (!t || typeof t.waren !== 'object') throw new Error('Warentabelle ohne Feld „waren“'); WAREN = t; }
  function ware(id) {
    if (!WAREN && typeof require === 'function') { try { const p = require('path'); setzeWaren(JSON.parse(require('fs').readFileSync(p.join(__dirname, '..', '..', 'daten', 'waren.json'), 'utf8'))); } catch (e) { WAREN = { waren: {} }; } }
    return (WAREN && WAREN.waren[id]) || null;
  }

  const F = { SCHRITTE_JE_SEK, DT, TEMPO, STUFEN, REIHE, GRENZE_JE_MINUTE, CHRONIK_SEK, Zufall, Uhr, Welt,
    neueWelt: (o) => new Welt(o), zufall: (saat) => new Zufall(saat), wuerfel, hash, siegeln, ware, setzeWaren };
  if (typeof module === 'object' && module.exports) module.exports = F; else wurzel.Fundament = F;
})(typeof window !== 'undefined' ? window : globalThis);
