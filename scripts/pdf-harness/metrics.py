"""Mide la tipografía de los PDFs que genera run.ts.

    python3 scripts/pdf-harness/metrics.py <dir-o-pdf>... [--scale acordada] [--top-cm 6] [--bottom-cm 3.5]

Por cada PDF lista, por zona (header / body / footer, según los márgenes), las combinaciones de fuente y
tamaño con cuántos caracteres usa cada una. Marca como problema:
  - texto de menos de 6 pt (ilegible en papel),
  - una familia serif cuando el resto del informe es sans-serif,
  - fuentes Type3 (Chromium no encontró la fuente pedida),
  - con --scale, cualquier tamaño que no esté en la escala tipográfica acordada (tolerancia 0,25 pt).
Termina con código 1 si encontró problemas. Requiere PyMuPDF (pip install pymupdf).
"""
import argparse
import collections
import json
import pathlib
import sys

import pymupdf

CM = 72 / 2.54
ESCALA_ACORDADA = [7, 8, 9, 10, 12, 24]  # templates/_base/_tipografia.scss
SERIF_HINTS = ('times', 'serif', 'georgia')


def zona(y, alto, top, bottom):
    if y < top:
        return 'header'
    if y > alto - bottom:
        return 'footer'
    return 'body'


def es_serif(fuente):
    f = fuente.lower()
    return any(h in f for h in SERIF_HINTS) and 'sans' not in f


def medir(pdf, top, bottom, escala):
    doc = pymupdf.open(pdf)
    uso = collections.Counter()
    for page in doc:
        alto = page.rect.height
        for bloque in page.get_text('dict')['blocks']:
            for linea in bloque.get('lines', []):
                for span in linea['spans']:
                    texto = span['text'].strip()
                    if not texto:
                        continue
                    z = zona(span['bbox'][1], alto, top, bottom)
                    uso[(z, span['font'], round(span['size'], 1))] += len(texto)

    problemas = []
    familias = {('serif' if es_serif(f) else 'sans') for (_, f, _) in uso}
    for (z, fuente, tam), n in sorted(uso.items()):
        if tam < 6:
            problemas.append(f'{z}: {tam}pt ({fuente}, {n} car.) es ilegible')
        if len(familias) > 1 and es_serif(fuente):
            problemas.append(f'{z}: {fuente} serif mezclada con sans ({n} car.)')
        if fuente.startswith('Type3'):
            # Chromium no encontró una fuente real y embebió glifos dibujados: se ven distintos y no se copian bien
            problemas.append(f'{z}: fuente Type3 sin nombre ({n} car.)')
        if escala and not any(abs(tam - e) <= 0.25 for e in escala):
            problemas.append(f'{z}: {tam}pt fuera de la escala ({fuente}, {n} car.)')
    return uso, problemas, len(doc)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('rutas', nargs='+')
    ap.add_argument('--top-cm', type=float, default=None, help='por defecto, el de manifest.json o 6')
    ap.add_argument('--bottom-cm', type=float, default=None, help='por defecto, el de manifest.json o 3.5')
    ap.add_argument('--scale', default='', help='"acordada" = templates/_base/_tipografia.scss')
    a = ap.parse_args()
    escala = ESCALA_ACORDADA if a.scale == 'acordada' else [float(x) for x in a.scale.split(',') if x]

    pdfs = []
    for r in a.rutas:
        p = pathlib.Path(r)
        pdfs += sorted(p.glob('*.pdf')) if p.is_dir() else [p]

    total = 0
    for pdf in pdfs:
        manifiesto = pdf.parent / 'manifest.json'
        margenes = json.loads(manifiesto.read_text()).get(pdf.name, {}) if manifiesto.exists() else {}
        top = a.top_cm if a.top_cm is not None else margenes.get('top', 6)
        bottom = a.bottom_cm if a.bottom_cm is not None else margenes.get('bottom', 3.5)
        uso, problemas, paginas = medir(pdf, top * CM, bottom * CM, escala)
        print(f'\n== {pdf.name} ({paginas} pág.)')
        for (z, fuente, tam), n in sorted(uso.items()):
            print(f'   {z:<6} {tam:>5}pt  {fuente:<28} {n:>5} car.')
        for p in problemas:
            print(f'   !! {p}')
        total += len(problemas)
    print(f'\n{total} problema(s) en {len(pdfs)} PDF(s)')
    sys.exit(1 if total else 0)


if __name__ == '__main__':
    main()
