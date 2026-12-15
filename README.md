# MenuCelia

Planificador de menú semanal **sin gluten** dentro de tu presupuesto, con lista de la compra y guía de supermercados. PWA instalable, sin servidor: los datos se guardan en tu dispositivo.

**Web:** https://jpm70.github.io/MenuCelia/

## Qué hace
- Eliges comensales, presupuesto, días, turnos, estilo de cocina y alérgenos a evitar.
- Genera el menú con 103 recetas pensadas sin gluten y ajusta el coste al presupuesto.
- Comensales distintos por turno (p. ej. 2 en la comida y 4 en la cena).
- Si algo no te gusta: **Otro** (al azar), **Elegir** (tú decides), **No me gusta** (no vuelve a salir) o **Quitar** el plato.
- Tabla nutricional orientativa por receta, por día y media del menú (por persona).
- Compartir la lista por WhatsApp, correo o copiándola, sin datos personales.
- Modo hogar mixto: avisos de contaminación cruzada en cada receta.
- Lista de la compra por pasillos; cada producto indica si es natural, si hay que **comprobar la etiqueta** o si solo vale con **certificado sin gluten**.
- Ficha de supermercados (Mercadona, Carrefour, Eroski, Alcampo, Consum, El Corte Inglés/Hipercor, Dia, Lidl) con fuentes.

## Aviso importante
MenuCelia es una ayuda de planificación, **no un consejo médico ni dietético**. Los productos envasados cambian de fórmula: lee siempre la etiqueta y consulta la lista de alimentos aptos de la [FACE](https://celiacos.org) y a tu médico o dietista. La información de supermercados procede de prensa y estudios (2019-2026) y puede haber cambiado; lo no confirmado aparece como tal.

## Desarrollo
Sitio estático: `index.html` + `datos.js`. Antes de tocar los datos:

```
node test-sin-gluten.js
```

Comprueba también que cada ingrediente tenga datos nutricionales coherentes. Comprueba que ninguna receta ni ingrediente mencione gluten, que la avena sea certificada, que la soja sea tamari, que pan/pasta/harina sean productos especiales y que haya variedad suficiente por turno y exclusión. Al cambiar `index.html` o `datos.js`, sube `VERSION` en `sw.js`.

## Licencia
MIT. Consulta el fichero [LICENSE](LICENSE). El software se ofrece «tal cual»: los datos de recetas y supermercados son orientativos y no sustituyen a la etiqueta de cada producto ni al consejo de un profesional.
