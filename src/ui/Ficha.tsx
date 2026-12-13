import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { fichaTecnica, FUENTE_FICHA } from '../content/ficha';
import { HUECO, type DatosNegocio } from '../content/papeles';
import type { Answers, Level, Profile } from '../engine/types';
import { formatDate } from './labels';
import { RefList } from './parts';

const ESTADO: Record<Level, string> = { buena: 'En marcha', mejorable: 'Por mejorar', atender: 'Pendiente' };

/** Línea para escribir a mano, con una pista pequeña debajo. */
function Blank({ pista }: { pista?: string }) {
  return (
    <span className="fi-blank">
      <span className="fi-blank__line" aria-hidden="true" />
      {pista && <span className="fi-blank__pista">{pista}</span>}
    </span>
  );
}

function Seccion({ n, titulo, children }: { n: number; titulo: string; children: ReactNode }) {
  return (
    <section className="fi-sec">
      <h4 className="fi-sec__t">
        <span className="fi-sec__n">{n}</span>
        {titulo}
      </h4>
      {children}
    </section>
  );
}

/** Tabla vacía para ir llenando a mano: registro de entregas o de incidentes. */
function Registro({ cols, filas = 3, label }: { cols: string[]; filas?: number; label: string }) {
  return (
    <table className="fi-reg" aria-label={label}>
      <thead>
        <tr>
          {cols.map((c) => (
            <th key={c} scope="col">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: filas }, (_, i) => (
          <tr key={i}>
            {cols.map((c) => (
              <td key={c} />
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

interface Props {
  profile: Profile;
  answers: Answers;
  datos: DatosNegocio;
  onPrint: () => void;
}

export function Ficha({ profile, answers, datos, onPrint }: Props) {
  const [abierta, setAbierta] = useState(false);
  const hoy = useMemo(() => new Date(), []);
  const f = fichaTecnica(profile, answers, datos, hoy);
  const nombre = datos.nombre.trim();
  const contacto = datos.contacto.trim();

  return (
    <section className="fichabox" aria-labelledby="h-ficha">
      <div className="fichabox__info no-print">
        <h3 id="h-ficha" className="papel__t">
          Tu ficha técnica
        </h3>
        <p className="micro">
          El documento que el reglamento pide tener a mano: qué datos guardas, para qué, cómo los cuidas y qué haces si
          alguien pide sus datos o algo sale mal. Ya viene llenado con tus respuestas. Lo que queda en blanco, complétalo
          a mano.
        </p>
        <button type="button" className="btn btn--sm" onClick={onPrint}>
          Imprimir ficha técnica
        </button>
        <p className="micro">En la ventana que se abre, elige «Guardar como PDF» si la quieres en digital.</p>
      </div>

      <div className={`fichabox__hoja${abierta ? ' is-open' : ''}`}>
        <article className="ftec" id="ficha" aria-label="Ficha técnica de protección de datos personales">
          <header className="fi-head">
            <p className="fi-kick">Ficha técnica de protección de datos personales</p>
            <p className="fi-name">{nombre || <span className="hueco">{HUECO.nombre}</span>}</p>
            <dl className="fi-meta">
              <div>
                <dt>Contacto para temas de datos</dt>
                <dd>{contacto || <span className="hueco">{HUECO.contacto}</span>}</dd>
              </div>
              <div>
                <dt>Elaborada</dt>
                <dd>{formatDate(hoy)}</dd>
              </div>
              <div>
                <dt>Próxima revisión</dt>
                <dd>{formatDate(f.revision)}</dd>
              </div>
            </dl>
            <p className="fi-fuente">{FUENTE_FICHA}</p>
          </header>

          <Seccion n={1} titulo="Registro de bases de datos">
            {f.bases.length === 0 ? (
              <p className="fi-p">Marca en tu perfil de quiénes guardas datos y aquí aparece cada grupo.</p>
            ) : (
              <div className="fi-bases">
                {f.bases.map((b) => (
                  <div key={b.id} className="fi-base">
                    <h5 className="fi-base__t">{b.titulo}</h5>
                    <dl className="fi-dl">
                      <dt>Para qué</dt>
                      <dd>{b.para.charAt(0).toUpperCase() + b.para.slice(1)}</dd>
                      <dt>Condición de licitud</dt>
                      <dd>{b.licitud}</dd>
                      <dt>Cómo llegan</dt>
                      <dd>{b.obtiene.join('; ')}</dd>
                      <dt>Dónde se guardan</dt>
                      <dd>{b.guarda.length ? b.guarda.join('; ') : <Blank pista="Anota dónde los guardas" />}</dd>
                      <dt>Con quién se comparten</dt>
                      <dd>{b.comparte}</dd>
                      <dt>Cuánto tiempo se guardan</dt>
                      <dd>
                        <Blank
                          pista={
                            b.plazoDefinido
                              ? 'Escribe el plazo que ya definiste'
                              : 'Aún no lo has definido: decide cuánto tiempo los guardas y anótalo'
                          }
                        />
                      </dd>
                    </dl>
                  </div>
                ))}
              </div>
            )}
            <RefList refs={f.refs.bases} />
          </Seccion>

          <Seccion n={2} titulo="Medidas de seguridad">
            <table className="fi-tab">
              <thead>
                <tr>
                  <th scope="col">Medida</th>
                  <th scope="col">Lo que respondiste</th>
                  <th scope="col">Estado</th>
                </tr>
              </thead>
              <tbody>
                {f.medidas.map((m) => (
                  <tr key={m.id} data-s={m.level ?? 'sin'}>
                    <td>{m.medida}</td>
                    <td>{m.estado}</td>
                    <td className="fi-tab__e">{m.level ? ESTADO[m.level] : 'Por revisar'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <RefList refs={f.refs.medidas} />
          </Seccion>

          <Seccion n={3} titulo="Quién más maneja tus datos">
            {f.encargados.length === 0 ? (
              <p className="fi-p">Nadie fuera del negocio maneja tus datos. Si eso cambia, anótalo aquí.</p>
            ) : (
              <ul className="fi-list">
                {f.encargados.map((e) => (
                  <li key={e.nombre}>
                    <b>{e.nombre}</b>
                    {e.contrato && <span> · Contrato: {e.contrato.charAt(0).toLowerCase() + e.contrato.slice(1)}</span>}
                  </li>
                ))}
              </ul>
            )}
            <p className="fi-sub">Registro de entregas de datos</p>
            {f.registroEntregas && <p className="fi-hint">Hoy: {f.registroEntregas.charAt(0).toLowerCase() + f.registroEntregas.slice(1)}.</p>}
            <Registro label="Registro de entregas de datos" cols={['Fecha', 'Qué datos', 'A quién', 'Para qué']} />
            <RefList refs={f.refs.encargados} />
          </Seccion>

          <Seccion n={4} titulo="Si alguien pide ver, corregir o borrar sus datos">
            <ol className="fi-steps">
              {f.derechos.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <RefList refs={f.refs.derechos} />
          </Seccion>

          <Seccion n={5} titulo="Si algo sale mal">
            <ol className="fi-steps">
              {f.incidentes.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <p className="fi-sub">El aviso a las personas afectadas dice</p>
            <ul className="fi-list fi-list--inline">
              {f.avisoIncidente.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <p className="fi-sub">Registro de incidentes</p>
            <Registro label="Registro de incidentes" cols={['Fecha', 'Qué pasó', 'Qué datos y a quién afectó', 'Qué se hizo']} />
            <RefList refs={f.refs.incidentes} />
          </Seccion>

          <footer className="fi-firma">
            <div>
              <Blank pista="Encargado de los datos" />
            </div>
            <div>
              <Blank pista="Firma" />
            </div>
            <div>
              <Blank pista="Fecha" />
            </div>
          </footer>
        </article>
      </div>
      <button
        type="button"
        className="link fichabox__more no-print"
        aria-expanded={abierta}
        aria-controls="ficha"
        onClick={() => setAbierta((v) => !v)}
      >
        {abierta ? 'Mostrar menos' : 'Ver la ficha completa'}
      </button>
    </section>
  );
}
