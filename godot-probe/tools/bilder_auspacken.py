# Packt die Bilder aus der Fundament-Datei aus (Welt-Kit, Boden, Himmel, Figur, Stadtplan) und schreibt die Import-Einstellungen für Godot.
import json, base64, os, sys
D = json.load(open(sys.argv[1])); aus = sys.argv[2]; os.makedirs(aus, exist_ok=True)
def save(name, url):
    head, b = url.split(',', 1); ext = 'webp' if 'webp' in head else 'png'
    f = '%s/%s.%s' % (aus, name, ext); open(f, 'wb').write(base64.b64decode(b))
    daten = name.startswith(('boden_', 'rig_', 'fig_', 'himmel_', 'ego_', 'karte'))
    open(f + '.import', 'w').write('[remap]\n\nimporter="texture"\ntype="CompressedTexture2D"\n\n[params]\n\ncompress/mode=%d\nmipmaps/generate=%s\ndetect_3d/compress_to=0\nprocess/fix_alpha_border=true\n' % (0 if daten else 2, 'false' if name.startswith('boden_') else 'true'))
for k, v in D['kit'].items(): save('k_' + k, v)
save('boden_F', D['boden']['src']); save('boden_GR', D['boden']['gruen']); save('karte', D['karte']['src'])
for k, v in D['himmel'].items(): save('himmel_' + k, v)
for k, v in D['tex'].items(): save(k, v)
