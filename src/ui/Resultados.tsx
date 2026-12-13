import { useEffect, useMemo, useRef, useState } from 'react';
import { areas } from '../content/profile';
import { Drawing } from '../drawing/Drawing';
import { buildScene, featuresFromProfile, type ViewBox } from '../drawing/scene';
import type { AreaId, Level } from '../engine/types';
import type { AppState } from './useAppState';
import { EFFORT_LABEL } from './labels';
import { Papeles } from './Papeles';
import { Reporte } from './Reporte';
import { LevelMark, LevelTag, RefList, ScreenTitle, useResults } from './parts';

const HEADLINE: Record<Level, string> = {
  buena: 'Tu negocio va bien encaminado',
  mejorable: 'Vas por buen camino, y hay cosas por mejorar',
  atender: 'Hay puntos importantes que conviene atender',
};

/** En teléfono se recorta el margen pensado para las etiquetas: el negocio se ve más grande. */
function tight(vb: ViewBox): ViewBox {
  return [vb[0] + vb[2] * 0.1, vb[1] + vb[3] * 0.1, vb[2] * 0.88, vb[3] * 0.8];
}
function closeUp(vb: ViewBox): ViewBox {
  return [vb[0] + vb[2] * 0.28, vb[1] + vb[3] * 0.3, vb[2] * 0.44, vb[3] * 0.44];
}

function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}

export function Resultados({ app }: { app: AppState }) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [hot, setHot] = useState<AreaId | null>(null);
  const [focus, setFocus] = useState<AreaId | null>(null);
  const [showAll, setShowAll] = useState(false);
  const plateRef = useRef<HTMLElement>(null);
  const show = (a: AreaId) => {
    setFocus(a);
    plateRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  const FIRST = 3;
  const { results, statuses } = useResults(app.profile, app.answers);
  const scene = useMemo(() => buildScene(featuresFromProfile(app.profile), false), [app.profile]);
  const today = useMemo(() => new Date(), []);

  const nAtender = results.priorities.filter((f) => f.level === 'atender').length;
  const nMejorable = results.priorities.length - nAtender;
  const skipped = app.core.filter((q) => app.answers[q.id] === undefined).length;
  const placeOf = (area: AreaId) => scene.callouts.find((c) => c.area === area);

  // Fin del día: la cámara empieza cerca y se aleja hasta mostrar el negocio entero.
  const full = useMemo(() => (window.innerWidth < 560 ? tight(scene.viewBox) : scene.viewBox), [scene]);
  const [view, setView] = useState<ViewBox>(() => closeUp(full));
  useEffect(() => {
    const t = window.setTimeout(() => setView(full), 250);
    return () => window.clearTimeout(t);
  }, [full]);


  return (
    <div className="resultados">
      <Reporte app={app} results={results} scene={scene} statuses={statuses} today={today} />
      <section className="finale" aria-label="Tu negocio al final del día">
        <div className="finale__head">
          <p className="kicker">Fin del día · {app.quick ? 'Revisión rápida' : 'Revisión completa'}</p>
          <ScreenTitle focusKey="resultados" className="display display--results">
            {results.overallLevel ? HEADLINE[results.overallLevel] : 'Todavía no hay suficientes respuestas'}
          </ScreenTitle>
        </div>

        <figure className="plate finale__plate" ref={plateRef}>
          <Drawing
            scene={scene}
            statuses={statuses}
            hot={hot}
            onHot={setHot}
            focus={focus}
            onSelect={(a) => setFocus((f) => (f === a ? null : a))}
            intro={false}
            view={focus ? undefined : view}
            label="Dibujo de tu negocio con el estado de cada área"
          />
          <figcaption className="no-print">
            <span>{focus ? areas.find((x) => x.id === focus)?.title : 'Toca un número para ver esa parte de cerca.'}</span>
            {focus && (
              <button type="button" className="link" onClick={() => setFocus(null)}>
                Ver todo el negocio
              </button>
            )}
          </figcaption>
        </figure>

        <div className="finale__foot">
          {results.overallLevel ? (
            <p className="counts">
              <span>
                <LevelMark level="buena" /> {plural(results.strengths.length, 'buena práctica', 'buenas prácticas')}
              </span>
              <span>
                <LevelMark level="mejorable" /> {plural(nMejorable, 'punto por mejorar', 'puntos por mejorar')}
              </span>
              <span>
                <LevelMark level="atender" /> {plural(nAtender, 'punto para atender pronto', 'puntos para atender pronto')}
              </span>
            </p>
          ) : (
            <p className="deck">Responde algunas preguntas para ver cómo va tu negocio.</p>
          )}
          <div className="cta no-print">
            <button type="button" className="btn" onClick={() => window.print()}>
              Descargar reporte (PDF) <i aria-hidden="true">↓</i>
            </button>
            <span className="micro">En la ventana que se abre, elige «Guardar como PDF».</span>
            <button type="button" className="link" onClick={() => app.go({ name: 'cuestionario', index: 0 })}>
              Revisar mis respuestas
            </button>
          </div>
          {skipped > 0 && (
            <p className="micro skipped">
              {plural(skipped, 'pregunta sin responder', 'preguntas sin responder')}; no cuentan.{' '}
              <button
                type="button"
                className="link no-print"
                onClick={() => app.go({ name: 'cuestionario', index: Math.max(0, app.firstPending) })}
              >
                Responderlas
              </button>
            </p>
          )}
        </div>
      </section>

      <section className="areas" aria-labelledby="h-areas">
        <h2 id="h-areas" className="rubric">
          Por área
        </h2>
        <ol className="areas__list">
          {results.areas.map((a) => {
            const c = placeOf(a.area.id);
            return (
              <li
                key={a.area.id}
                className={`area${hot === a.area.id || focus === a.area.id ? ' hot' : ''}`}
                onPointerEnter={() => setHot(a.area.id)}
                onPointerLeave={() => setHot(null)}
              >
                <span className="area__n" aria-hidden="true">
                  {c?.n}
                </span>
                <h3 className="area__t">
                  <button type="button" className="note__btn" onClick={() => show(a.area.id)} aria-label={`${a.area.title}: ver en el dibujo`}>
                    {a.area.title}
                  </button>
                </h3>
                {c && c.place !== a.area.title && <p className="area__place">{c.place}</p>}
                {a.level ? <LevelTag level={a.level} /> : <span className="lvl lvl--na">Sin respuestas</span>}
                {app.deepPending[a.area.id] > 0 && (
                  <button type="button" className="link area__deep no-print" onClick={() => app.go({ name: 'profundizar', area: a.area.id, index: 0 })}>
                    Profundizar · {app.deepPending[a.area.id]} →
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      {results.priorities.length > 0 && (
        <section className={`plansec${showAll ? ' is-all' : ''}`} aria-labelledby="h-plan">
          <div className="plansec__head">
            <h2 id="h-plan" className="plansec__title">
              Tu plan de acción
            </h2>
            <p className="micro">Empieza por estos {Math.min(FIRST, results.priorities.length)}: lo más urgente, y lo rápido primero.</p>
          </div>
          <ol>
            {results.priorities.map((f, i) => {
              const area = areas.find((a) => a.id === f.question.area);
              const c = placeOf(f.question.area);
              return (
                <li key={f.question.id} className={`step${i >= FIRST ? ' step--rest' : ''}`}>
                  <span className="step__n" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="step__body">
                    <p className="step__rec">{f.question.recommendation}</p>
                    <p className="step__meta">
                      <LevelTag level={f.level} />
                      <span>{EFFORT_LABEL[f.question.effort]}</span>
                      {area && <span>{area.title}</span>}
                      {c && <span>Punto {c.n}</span>}
                    </p>
                    <details className="why no-print">
                      <summary>Detalle y fuentes</summary>
                      <div className="why__body">
                        <p>
                          <b>Situación:</b> {f.question.prompt}
                        </p>
                        <p>
                          <b>Tu respuesta:</b> {f.option.label}
                        </p>
                        <p>{f.question.help}</p>
                        <RefList refs={f.question.refs} />
                      </div>
                    </details>
                  </div>
                </li>
              );
            })}
          </ol>
          {results.priorities.length > FIRST && (
            <button type="button" className="link plansec__more no-print" onClick={() => setShowAll((v) => !v)} aria-expanded={showAll}>
              {showAll ? `Mostrar solo los primeros ${FIRST}` : `Ver los otros ${results.priorities.length - FIRST} puntos`}
            </button>
          )}
        </section>
      )}

      <Papeles profile={app.profile} answers={app.answers} />

      {results.strengths.length > 0 && (
        <section className="strengths" aria-labelledby="h-strengths">
          <h2 id="h-strengths" className="rubric">
            Lo que ya haces bien
          </h2>
          <ul>
            {results.strengths.map((f) => (
              <li key={f.question.id}>
                <LevelMark level="buena" />
                <span>
                  {f.question.prompt} <span className="muted">{f.option.label}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="after">
        <h2 className="rubric">¿Y ahora?</h2>
        <p>
          Guarda este reporte y repite la evaluación en unos meses para ver tu avance. Si tienes dudas sobre un caso
          concreto, consulta a un abogado o escribe a la ANTAI: protecciondedatos@antai.gob.pa.
        </p>
        <div className="no-print">
          {confirmReset ? (
            <span className="confirm" role="group" aria-label="Confirmar">
              <span>Se borrarán tus respuestas de este dispositivo.</span>
              <button type="button" className="link link--danger" onClick={app.reset}>
                Sí, borrar todo
              </button>
              <button type="button" className="link" onClick={() => setConfirmReset(false)}>
                Cancelar
              </button>
            </span>
          ) : (
            <button type="button" className="link" onClick={() => setConfirmReset(true)}>
              Borrar mis respuestas
            </button>
          )}
        </div>
      </section>

    </div>
  );
}
