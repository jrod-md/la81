import type { Answers, LegalRef, Level, Profile } from '../engine/types';
import { findOption, isVisible } from '../engine/scoring';
import { paraSugerido, type DatosNegocio } from './papeles';
import { questions } from './questions';

/**
 * Ficha técnica de protección de datos (DE 285 art. 33): registros, protocolos y reglas del negocio,
 * con la estructura que propone la guía de la ANTAI. Sale armada con el perfil y las respuestas;
 * lo que la app no puede saber (plazos, encargado) queda en blanco para completarlo a mano.
 */

export const FUENTE_FICHA =
  'Basada en el Decreto Ejecutivo 285 de 2021 (artículos 33 a 38) y en la guía de la ANTAI «Protegiendo los datos personales» (2023).';

export interface BaseDatos {
  id: string;
  /** De quiénes son los datos. */
  titulo: string;
  para: string;
  /** Condición de licitud que aplica normalmente a esta base. */
  licitud: string;
  obtiene: string[];
  guarda: string[];
  comparte: string;
  /** Si el negocio dijo que ya tiene un plazo de conservación definido. */
  plazoDefinido: boolean;
}

export interface Medida {
  id: string;
  medida: string;
  /** Lo que el negocio respondió, o "Sin evaluar todavía". */
  estado: string;
  level: Level | null;
}

export interface Encargado {
  nombre: string;
  contrato: string | null;
}

export interface Ficha {
  bases: BaseDatos[];
  medidas: Medida[];
  encargados: Encargado[];
  /** Respuesta sobre si se anotan las entregas de datos a terceros. */
  registroEntregas: string | null;
  derechos: string[];
  incidentes: string[];
  avisoIncidente: string[];
  revision: Date;
  refs: Record<'bases' | 'medidas' | 'encargados' | 'derechos' | 'incidentes', LegalRef[]>;
}

const CANAL: Record<string, string> = {
  papel: 'En persona o en papel (fichas, formularios)',
  whatsapp: 'WhatsApp o redes sociales',
  web: 'Formulario de la página web',
  tienda: 'Tienda o pagos en línea',
};

const HERRAMIENTA: Record<string, string> = {
  excel: 'Excel u hojas de cálculo',
  sistema: 'Sistema de facturación, contable o de citas',
  nube: 'En la nube (Drive, OneDrive, Dropbox…)',
  celular: 'En el celular (fotos, chats, contactos)',
  archivo: 'Archivos físicos (carpetas, gavetas)',
};

/** Las mismas herramientas, como lugares donde buscar. */
const LUGAR: Record<string, string> = {
  excel: 'el Excel',
  sistema: 'el sistema',
  nube: 'la nube',
  celular: 'el celular',
  archivo: 'los archivos físicos',
};

const TERCERO: Record<string, string> = {
  contador: 'Contador o gestoría externa',
  ti: 'Proveedor de sistema o soporte técnico',
  marketing: 'Agencia de marketing o publicidad',
  delivery: 'Servicio de mensajería o delivery',
};

const MEDIDA: Record<string, string> = {
  'seg-acceso': 'Solo ve los datos quien los necesita',
  'seg-usuarios': 'Un usuario y clave por persona',
  'seg-2fa': 'Verificación en dos pasos en las cuentas',
  'seg-respaldo': 'Copia de respaldo de los datos',
  'seg-actualizaciones': 'Equipos con actualizaciones al día',
  'seg-dispositivos': 'Celulares y computadoras con clave',
  'seg-cedulas-celular': 'Cédulas fuera de los celulares personales',
  'seg-papel': 'Papeles con datos destruidos al botarlos',
  'ter-nube': 'Servicios en la nube revisados',
  'cul-confidencialidad': 'Compromiso de confidencialidad firmado',
  'cul-capacitacion': 'Capacitación del equipo',
};

const byId = new Map(questions.map((q) => [q.id, q]));

/** Etiqueta de la opción elegida, si la pregunta aplica y fue respondida. */
function respuesta(id: string, profile: Profile, answers: Answers): string | null {
  const q = byId.get(id);
  if (!q || !isVisible(q, profile)) return null;
  return findOption(q, answers[id])?.label ?? null;
}

function lista(ids: string[], nombres: Record<string, string>): string[] {
  return ids.map((id) => nombres[id]).filter((n): n is string => !!n);
}

export function fichaTecnica(profile: Profile, answers: Answers, datos: DatosNegocio, today: Date): Ficha {
  const personas = profile.personas ?? [];
  const canales = profile.canales ?? [];
  const terceros = (profile.terceros ?? []).filter((t) => t !== 'ninguno');
  const guarda = lista(profile.herramientas ?? [], HERRAMIENTA);
  const llegan = lista(canales, CANAL);
  const nombresTerceros = lista(terceros, TERCERO);
  const comparte = nombresTerceros.length ? nombresTerceros.join('; ') : 'Con nadie';
  const plazoDefinido = answers['inv-conservacion'] === 'plazo';
  const deLaPersona = 'Directamente de la persona';

  const base = (b: Omit<BaseDatos, 'guarda' | 'comparte' | 'plazoDefinido'> & Partial<BaseDatos>): BaseDatos => ({
    guarda,
    comparte,
    plazoDefinido,
    ...b,
  });

  const bases: BaseDatos[] = [];
  if (personas.includes('clientes'))
    bases.push(
      base({
        id: 'clientes',
        titulo: 'Clientes',
        para: datos.para.trim() || paraSugerido(profile),
        licitud: 'Relación contractual, para venderles o darles el servicio. Para enviarles promociones, su permiso aparte.',
        obtiene: llegan.length ? llegan : [deLaPersona],
      }),
    );
  if (personas.includes('pacientes'))
    bases.push(
      base({
        id: 'pacientes',
        titulo: 'Pacientes (datos de salud)',
        para: 'Atender su salud y llevar su historial',
        licitud: 'Consentimiento previo, expreso y por escrito: los datos de salud lo exigen.',
        obtiene: llegan.length ? llegan : [deLaPersona],
      }),
    );
  if (personas.includes('menores'))
    bases.push(
      base({
        id: 'menores',
        titulo: 'Menores de edad',
        para: 'Atenderlos y comunicarnos con su familia',
        licitud: 'Autorización por escrito de su padre, madre o acudiente.',
        obtiene: llegan.length ? llegan : [deLaPersona],
      }),
    );
  if (personas.includes('empleados'))
    bases.push(
      base({
        id: 'empleados',
        titulo: 'Empleados o colaboradores',
        para: 'Contratarlos, pagar la planilla y cumplir las obligaciones laborales',
        licitud: 'Relación laboral y obligación legal (planilla e impuestos).',
        obtiene: canales.includes('biometria')
          ? [deLaPersona, 'Huella o reconocimiento facial para la asistencia']
          : [deLaPersona],
      }),
    );
  if (personas.includes('proveedores'))
    bases.push(
      base({
        id: 'proveedores',
        titulo: 'Proveedores (personas naturales)',
        para: 'Comprarles, pagarles y llevar la contabilidad',
        licitud: 'Relación contractual.',
        obtiene: [deLaPersona],
      }),
    );
  if (canales.includes('camaras'))
    bases.push(
      base({
        id: 'camaras',
        titulo: 'Personas grabadas por las cámaras',
        para: 'Seguridad del local y de las personas',
        licitud: 'Marca la que aplica: consentimiento, relación contractual, obligación legal o interés legítimo.',
        obtiene: ['Cámaras de seguridad, con letrero visible'],
        guarda: ['El grabador o la aplicación de las cámaras'],
        comparte: 'Anota si alguien más ve las grabaciones',
      }),
    );

  const medidas: Medida[] = [];
  for (const [id, medida] of Object.entries(MEDIDA)) {
    const q = byId.get(id);
    if (!q || !isVisible(q, profile)) continue;
    const opt = findOption(q, answers[id]);
    if (opt?.level === 'na') continue;
    medidas.push({ id, medida, estado: opt?.label ?? 'Sin evaluar todavía', level: opt ? (opt.level as Level) : null });
  }

  const contrato = respuesta('ter-contrato', profile, answers);
  const encargados = nombresTerceros.map((nombre) => ({ nombre, contrato }));

  const contacto = datos.contacto.trim();
  const lugares = lista(profile.herramientas ?? [], LUGAR);
  const donde = lugares.length ? lugares.join(', ') : 'todos los lugares donde guardas datos';
  const derechos = [
    `Recibe la solicitud por ${contacto || 'el contacto publicado en tu aviso'}. Atenderla es gratis.`,
    'Confirma que quien pide es la persona dueña de los datos, o quien la representa.',
    `Busca sus datos en: ${donde}.`,
    'Si pide verlos, responde en un máximo de 10 días hábiles. Si pide corregirlos, hazlo en 5 días hábiles, en todos los lugares donde estén.',
    'Si pide borrarlos, conserva solo lo que la ley obliga a guardar (por ejemplo, facturas) y explícale qué se conservó y por qué.',
  ];

  const incidentes = [
    'Cambia las contraseñas y cierra las sesiones abiertas.',
    'Averigua qué datos se afectaron y de quiénes.',
    'Si hay riesgo para las personas, avisa a la ANTAI (protecciondedatos@antai.gob.pa) y a los afectados en un plazo de 72 horas.',
    'Anótalo en el registro de incidentes de esta ficha, aunque haya sido pequeño.',
  ];
  const avisoIncidente = [
    'Qué pasó',
    'Qué datos se comprometieron',
    'Qué hiciste de inmediato para corregirlo',
    'Qué puede hacer la persona para protegerse',
    'Dónde puede pedir más información',
  ];

  const revision = new Date(today);
  revision.setFullYear(revision.getFullYear() + 1);

  return {
    bases,
    medidas,
    encargados,
    registroEntregas: respuesta('inv-registro-transferencias', profile, answers),
    derechos,
    incidentes,
    avisoIncidente,
    revision,
    refs: {
      bases: [
        { norma: 'Ley 81', articulo: '6' },
        { norma: 'DE 285', articulo: '17' },
        { norma: 'DE 285', articulo: '35' },
      ],
      medidas: [
        { norma: 'DE 285', articulo: '34' },
        { norma: 'DE 285', articulo: '36' },
      ],
      encargados: [
        { norma: 'DE 285', articulo: '35' },
        { norma: 'DE 285', articulo: '48' },
      ],
      derechos: [
        { norma: 'Ley 81', articulo: '15' },
        { norma: 'Ley 81', articulo: '16' },
        { norma: 'Ley 81', articulo: '17' },
        { norma: 'DE 285', articulo: '21' },
        { norma: 'DE 285', articulo: '26' },
      ],
      incidentes: [
        { norma: 'DE 285', articulo: '37' },
        { norma: 'DE 285', articulo: '38' },
      ],
    },
  };
}
