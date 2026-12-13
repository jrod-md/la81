# La 81

**Autoevaluación gratuita de protección de datos para pequeños negocios en Panamá, basada en la Ley 81 de 2019 y su reglamento.**

[la81.pages.dev](https://la81.pages.dev) · Sin registro · Las respuestas no salen del dispositivo

![Una situación del recorrido: un cliente pide ver sus datos y el dueño elige qué haría](docs/capturas/01-recorrido.jpg)

## El problema

La Ley 81 de 2019 y el Decreto Ejecutivo 285 de 2021 aplican a cualquier negocio que guarde datos de personas: la lista de clientes en Excel, la planilla, las fotos de cédulas en WhatsApp, las cámaras de la entrada. Para una fonda, un salón o una ferretería, saber si cumple suele requerir una consultoría que no puede pagar. Lo normal es que no lo revise nadie.

La 81 hace esa primera revisión. No la plantea como un cuestionario legal, sino como un día de trabajo en el propio negocio, y al final entrega un plan concreto y los documentos para empezar.

## Cómo funciona

**1. El perfil.** Seis preguntas cortas: qué tipo de negocio es, cuántas personas trabajan, de quiénes guarda datos, por dónde le llegan, dónde los guarda y quién más los maneja. Con eso se dibuja el lugar (hay 14 tipos de negocio) y se descartan las preguntas que no aplican. Una ferretería no ve preguntas sobre pacientes, y quien trabaja solo no ve preguntas sobre su equipo.

![Selección del tipo de negocio, con el lugar dibujado detrás](docs/capturas/02-perfil.jpg)

**2. El recorrido.** Cada pregunta es una situación del día: un cliente que pide ver sus datos, una promoción del Día de la Madre, un apagón. La respuesta recibe uno de tres niveles (buena práctica, puede mejorar, atender pronto), con una explicación breve y el artículo que la respalda.

**3. El resultado.** El negocio queda marcado área por área sobre el mismo dibujo, con un plan ordenado por urgencia y esfuerzo: primero lo más importante, y dentro de cada nivel, lo que se resuelve más rápido.

![Resultado: el negocio marcado por áreas y el resumen de hallazgos](docs/capturas/03-resultados.jpg)

**4. Lo que se lleva.** Un reporte en PDF para imprimir y marcar, y papeles listos para usar con el nombre y el contacto del negocio:

- un letrero para el mostrador y otro para las cámaras;
- un mensaje de bienvenida para WhatsApp;
- la **ficha técnica** que pide el DE 285 (art. 33), llenada con las respuestas: bases de datos, medidas de seguridad, proveedores, qué hacer si alguien pide sus datos y qué hacer ante un incidente.

![Letreros listos para imprimir, armados con los datos del negocio](docs/capturas/04-papeles.jpg)

![Ficha técnica generada a partir de las respuestas](docs/capturas/05-ficha-tecnica.jpg)

![Reporte en PDF: portada con el mapa del negocio y plan de acción con casillas](docs/capturas/06-reporte-pdf.jpg)

## Criterio de evaluación

Detrás del recorrido hay una matriz de **39 controles**, publicada en la página de [Metodología](https://la81.pages.dev/#metodologia) y descargable en CSV. Cada control indica:

- **Fuente legal:** el artículo de la Ley 81, del DE 285 o de la guía de la ANTAI que lo sustenta. Ninguna pregunta existe sin fuente, y una prueba automática lo verifica.
- **Exigencia:** si la norma lo pide de forma expresa, si se deriva de un deber general (como el de seguridad) o si es una medida voluntaria.
- **Criticidad y peso:** las obligaciones centrales pesan más en el resultado que las buenas prácticas complementarias.
- **Referencias a otros marcos:** dónde tratan un tema parecido ISO/IEC 27001:2022, ISO/IEC 27701:2019 y el NIST Privacy Framework 1.0. Son orientativas: no expresan equivalencia ni conformidad.

La metodología también declara lo que queda **fuera del alcance** (portabilidad, decisiones automatizadas, evaluaciones de impacto, autorregulación y entidades públicas) y por qué.

![Matriz de controles con fuente legal, exigencia y criticidad](docs/capturas/07-matriz-de-controles.jpg)

## Privacidad

Una herramienta que pregunta cómo maneja un negocio los datos personales no debería recolectarlos. Todo corre en el navegador: no hay servidor, cuentas ni analítica, y las respuestas se guardan solo en el dispositivo de quien las da. Quien quiera borrarlas puede hacerlo desde la misma página.

## Pensado para el teléfono

La mayoría de los dueños de pequeños negocios lo va a abrir desde el celular. El recorrido completo, el resultado y los papeles funcionan en pantallas de 375 px, con botones de al menos 44 px.

<p align="center"><img src="docs/capturas/08-telefono.jpg" alt="Una pregunta y el resultado en el teléfono" width="560"></p>

## Calidad

- 182 pruebas automáticas. Además del puntaje y del guardado, cubren la coherencia del contenido: que cada pregunta cite su fuente y que ninguna de las 56 combinaciones de tipo de negocio y tamaño muestre situaciones contradictorias.
- Cada pull request pasa por integración continua (tipos, pruebas y build) antes de unirse a `main`. Cloudflare Pages publica `main`.
- Revisión visual en teléfono y computadora, y del PDF impreso con distintos márgenes.

## Límites

- Es una **autoevaluación orientativa**. No es asesoría legal ni una auditoría, y no certifica el cumplimiento de la ley.
- El contenido sigue los textos oficiales, pero no ha sido revisado por un abogado ni probado todavía con dueños de negocios reales.
- Las condiciones de licitud que sugiere la ficha técnica son las habituales para cada grupo de personas. Cada negocio debe confirmar la suya.

## Fuentes

En [`docs/fuentes/`](docs/fuentes) están los textos oficiales usados, con una versión en texto plano para búsqueda:

- Ley 81 de 26 de marzo de 2019, sobre Protección de Datos Personales (Gaceta Oficial 28743-A).
- Decreto Ejecutivo 285 de 28 de mayo de 2021, que la reglamenta (Gaceta Oficial 29296-A).
- ANTAI, *Guía para cumplir la normativa sobre protección de datos personales: «Protegiendo los datos personales»*, sector privado (junio de 2023).

## Desarrollo

React, TypeScript (modo estricto) y Vite. Pruebas con Vitest. Sitio estático, sin backend.

```bash
npm install
npm run dev      # servidor local
npm test         # pruebas
npm run build    # tipos y build de producción
```

Requiere Node.js 22 o superior. La tipografía Gambarino se descarga al compilar y no se redistribuye en el repositorio.

## Licencia

El código está bajo licencia [MIT](LICENSE). Los documentos de `docs/fuentes/` son publicaciones oficiales de la República de Panamá y se incluyen solo como referencia.
