# pdf-harness

Renderiza los informes PDF sin base de datos y mide su tipografía. Sirve para ver el efecto de un cambio
de estilos o del motor de PDF antes de subirlo.

## Uso

```bash
# 1. Generar los PDFs (fixtures de fixtures.ts + dumps capturados, si se pasan)
npx ts-node --transpile-only scripts/pdf-harness/run.ts --out /tmp/pdfs [--dumps <dir>] [filtro...]

# 2. Medirlos (requiere PyMuPDF: pip install pymupdf)
python3 scripts/pdf-harness/metrics.py /tmp/pdfs/rup-validada.pdf --top-cm 6 --bottom-cm 3.5
```

`metrics.py` lista, por zona (header / body / footer), cada combinación de fuente y tamaño, y marca:
texto de menos de 6 pt, fuentes serif mezcladas con sans-serif y, con `--scale 7,8,9,10,12`, tamaños fuera
de la escala tipográfica. `--top-cm`/`--bottom-cm` son los márgenes que usa ese informe (ver su ruta en
`modules/descargas/routes/descargas.ts`).

Las fuentes dependen del sistema. Para medir lo mismo que producción, correrlo dentro de la imagen Docker
del api (Alpine + Chromium + Liberation/FreeFont).

## Capturar informes reales

Con `PDF_DUMP_DIR=<dir>`, cada informe que genera el api guarda su html/css ya renderizado en `<dir>`, y
`run.ts --dumps <dir>` los vuelve a dibujar. Esos archivos tienen datos reales de pacientes: usarlo solo en
desarrollo, nunca en producción, y no commitearlos.

## Agregar un informe

Sumar una entrada a `FIXTURES` en `fixtures.ts` con los mismos márgenes que usa su ruta. Si el `process()`
del informe consulta Mongo, extender el componente y reemplazar solo esa parte (ver `RupBodyFixture`).
