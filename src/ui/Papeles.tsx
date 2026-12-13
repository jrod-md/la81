import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  HUECO,
  avisosExtra,
  conQuien,
  papelesPara,
  paraSugerido,
  textoWhatsapp,
  type DatosNegocio,
  type Papel,
  type PapelId,
} from '../content/papeles';
import { loadDatos, saveDatos } from '../engine/storage';
import type { Answers, Profile } from '../engine/types';
import { Ficha } from './Ficha';
import { RefList } from './parts';

/** Un dato que el dueño aún no escribe: se ve resaltado para que note que falta. */
function Dato({ value, hueco }: { value: string; hueco: string }) {
  const v = value.trim();
  return v ? <>{v}</> : <span className="hueco">{hueco}</span>;
}

function Camara() {
  return (
    <svg className="sign__ico" viewBox="0 0 48 32" aria-hidden="true">
      <path d="M4 9h26v16H4z M30 14l12-6v18l-12-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="11" cy="17" r="3" fill="currentColor" />
    </svg>
  );
}

/** Imprime solo un papel: el CSS de impresión mira el atributo del body. */
function imprimir(id: PapelId | 'ficha') {
  document.body.dataset.print = id;
  const done = () => {
    delete document.body.dataset.print;
    window.removeEventListener('afterprint', done);
  };
  window.addEventListener('afterprint', done);
  window.print();
}

export function Papeles({ profile, answers }: { profile: Profile; answers: Answers }) {
  const [d, setD] = useState<DatosNegocio>(() => loadDatos() ?? { nombre: '', contacto: '', para: '' });
  /** ok: copiado; manual: el navegador no dejó copiar, el texto queda seleccionado. */
  const [copia, setCopia] = useState<'' | 'ok' | 'manual'>('');
  const burbuja = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    saveDatos(d);
  }, [d]);
  const set = (k: keyof DatosNegocio) => (e: React.ChangeEvent<HTMLInputElement>) => setD((x) => ({ ...x, [k]: e.target.value }));

  const papeles = papelesPara(profile);
  const extra = avisosExtra(profile);
  const para = d.para.trim() || paraSugerido(profile);
  const quien = conQuien(profile);
  const contacto = <Dato value={d.contacto} hueco={HUECO.contacto} />;
  const nombre = <Dato value={d.nombre} hueco={HUECO.nombre} />;

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(textoWhatsapp(profile, d));
      setCopia('ok');
      window.setTimeout(() => setCopia(''), 2200);
    } catch {
      const el = burbuja.current;
      const sel = window.getSelection();
      if (el && sel) {
        sel.selectAllChildren(el);
      }
      setCopia('manual');
    }
  };

  const hoja: Record<PapelId, ReactNode> = {
    mostrador: (
      <div className="sign sign--mostrador">
        <p className="sign__kick">Cuidamos tus datos</p>
        <p className="sign__name">{nombre}</p>
        <p>Usamos tus datos para {para}.</p>
        {quien && <p>{quien}</p>}
        <p>
          Puedes pedir verlos, corregirlos o borrarlos: <b>{contacto}</b>
        </p>
        <p className="sign__foot">Protección de datos personales · Ley 81 de 2019</p>
      </div>
    ),
    camaras: (
      <div className="sign sign--camaras">
        <Camara />
        <p className="sign__big">Zona videovigilada</p>
        <p>
          Responsable: <b>{nombre}</b>
        </p>
        <p>
          Grabamos por seguridad. Consultas y derechos: <b>{contacto}</b>
        </p>
        <p className="sign__foot">Protección de datos personales · Ley 81 de 2019</p>
      </div>
    ),
    whatsapp: (
      <div className="chat">
        <p className="chat__bubble" ref={burbuja}>
          Hola, te escribe {nombre}.
          <br />
          Usamos tu número y los datos que nos compartas para {para}.{quien ? ` ${quien}` : ''}
          <br />
          Puedes pedirnos verlos, corregirlos o borrarlos cuando quieras
          {d.contacto.trim() ? <>, aquí mismo o en {d.contacto.trim()}</> : ', respondiendo a este chat'}.
        </p>
      </div>
    ),
  };

  const accion = (p: Papel) =>
    p.id === 'whatsapp' ? (
      <>
        <button type="button" className="btn btn--sm" onClick={copiar}>
          {copia === 'ok' ? 'Copiado ✓' : 'Copiar mensaje'}
        </button>
        <p className="micro" aria-live="polite">
          {copia === 'manual' && 'Tu navegador no dejó copiar. Ya está seleccionado: cópialo con Ctrl+C, o mantén presionado el texto.'}
        </p>
      </>
    ) : (
      <button type="button" className="btn btn--sm" onClick={() => imprimir(p.id)}>
        Imprimir letrero
      </button>
    );

  return (
    <section className="papeles" aria-labelledby="h-papeles">
      <div className="papeles__head">
        <h2 id="h-papeles" className="plansec__title">
          Tus papeles
        </h2>
        <p className="micro">Listos para pegar o enviar hoy. Escribe tus datos y se completan solos.</p>
      </div>

      <div className="papeles__grid">
        <form className="datos no-print" onSubmit={(e) => e.preventDefault()} aria-label="Datos de tu negocio">
          <label>
            <span>Nombre del negocio</span>
            <input value={d.nombre} onChange={set('nombre')} placeholder="Ej.: Fonda Doña Rosa" autoComplete="organization" maxLength={80} />
          </label>
          <label>
            <span>Contacto para temas de datos</span>
            <input value={d.contacto} onChange={set('contacto')} placeholder="Ej.: 6000-0000 o datos@tunegocio.com" maxLength={80} />
          </label>
          <label>
            <span>Para qué usas los datos</span>
            <input value={d.para} onChange={set('para')} placeholder={paraSugerido(profile)} maxLength={140} />
          </label>
          <p className="micro">Se guardan solo en este dispositivo, como tus respuestas.</p>
        </form>

        <ol className="papeles__list">
          {papeles.map((p) => (
            <li key={p.id} className={`papel papel--${p.id}`} data-papel={p.id}>
              {hoja[p.id]}
              <div className="papel__info no-print">
                <h3 className="papel__t">{p.titulo}</h3>
                <p className="micro">{p.uso}</p>
                {accion(p)}
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="papeles__nota no-print">
        <p className="micro">
          Es la versión corta del aviso de privacidad, que el reglamento permite dar por capas. Ten a mano el aviso
          completo: cuánto tiempo guardas los datos y cómo se piden los cambios. Son modelos para empezar, no asesoría legal.
        </p>
        {extra.length > 0 && (
          <p className="micro papeles__extra">
            Tu negocio maneja {extra.join(', ')}: para eso hace falta un permiso aparte que estos modelos no cubren.
            Revísalo con un abogado.
          </p>
        )}
        <RefList refs={[{ norma: 'DE 285', articulo: '14' }, { norma: 'DE 285', articulo: '16' }]} />
      </div>

      <Ficha profile={profile} answers={answers} datos={d} onPrint={() => imprimir('ficha')} />
    </section>
  );
}
