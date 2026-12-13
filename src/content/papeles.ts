import type { Profile } from '../engine/types';

/**
 * Papeles listos para usar: la "primera capa" del aviso de privacidad (DE 285 art. 16),
 * armada con lo que el negocio contó en el perfil y tres datos que escribe el dueño.
 * Son modelos para empezar, no un aviso completo ni asesoría legal.
 */

export interface DatosNegocio {
  nombre: string;
  contacto: string;
  /** Para qué usa el negocio los datos. Vacío: se usa el texto sugerido por tipo de negocio. */
  para: string;
}

export const DATOS_VACIOS: DatosNegocio = { nombre: '', contacto: '', para: '' };

/** Lo que se muestra mientras el dueño no ha escrito el dato. */
export const HUECO = {
  nombre: 'Nombre de tu negocio',
  contacto: 'teléfono o correo',
} as const;

const PARA_POR_TIPO: Record<string, string> = {
  tienda: 'atender tus compras, facturar y hacer entregas',
  fonda: 'tomar tus pedidos y hacer entregas',
  farmacia: 'atenderte, despachar tus pedidos y facturar',
  salon: 'agendar tus citas y atenderte',
  oficina: 'prestarte nuestros servicios y facturar',
  campo: 'vender, despachar y facturar',
  taller: 'recibir tu encargo, avisarte cuando esté listo y facturar',
  obra: 'cotizar, hacer el trabajo y facturar',
  escuela: 'matricular, comunicarnos con la familia y facturar',
  hospedaje: 'gestionar tu reserva y tu estadía',
  transporte: 'coordinar tus envíos o viajes y facturar',
  casa: 'procesar tus pedidos, entregas y pagos',
  organizacion: 'gestionar la membresía y comunicarnos contigo',
};
const PARA_GENERICO = 'atenderte y facturar';

/** Finalidad sugerida según el tipo de negocio del perfil. */
export function paraSugerido(profile: Profile): string {
  return PARA_POR_TIPO[profile.tipo?.[0] ?? ''] ?? PARA_GENERICO;
}

const TERCERO: Record<string, string> = {
  contador: 'nuestro contador',
  ti: 'quien nos da soporte de sistemas',
  marketing: 'nuestra agencia de publicidad',
  delivery: 'el servicio de entregas',
};

/** Con quién se comparten los datos, en una frase. null si el perfil no lo dice. */
export function conQuien(profile: Profile): string | null {
  const ids = profile.terceros ?? [];
  if (ids.includes('ninguno')) return 'No los compartimos con otras empresas.';
  const nombres = ids.map((id) => TERCERO[id]).filter((n): n is string => !!n);
  if (nombres.length === 0) return null;
  const lista = nombres.length === 1 ? nombres[0] : `${nombres.slice(0, -1).join(', ')} y ${nombres[nombres.length - 1]}`;
  return `Solo los compartimos con ${lista}, para ese mismo fin.`;
}

export type PapelId = 'mostrador' | 'camaras' | 'whatsapp';

export interface Papel {
  id: PapelId;
  /** Nombre del papel en la pantalla. */
  titulo: string;
  /** Dónde se usa, en una línea. */
  uso: string;
}

const MOSTRADOR: Papel = {
  id: 'mostrador',
  titulo: 'Letrero para el mostrador',
  uso: 'Pégalo donde pides datos: caja, recepción o junto a las fichas.',
};
const AVISO_CORTO: Papel = {
  id: 'mostrador',
  titulo: 'Aviso corto de privacidad',
  uso: 'Guárdalo como PDF y compártelo, o ponlo junto al formulario donde pides datos.',
};
const CAMARAS: Papel = {
  id: 'camaras',
  titulo: 'Letrero de cámaras',
  uso: 'En la entrada y donde graban las cámaras, a la vista.',
};
const WHATSAPP: Papel = {
  id: 'whatsapp',
  titulo: 'Mensaje para WhatsApp',
  uso: 'Envíalo la primera vez que alguien te escribe, o déjalo como mensaje de bienvenida.',
};

/** Qué papeles le sirven a este negocio, en orden. El del mostrador va siempre. */
export function papelesPara(profile: Profile): Papel[] {
  const canales = profile.canales ?? [];
  // Un negocio en línea sin fichas no tiene mostrador: el aviso corto se comparte como imagen o PDF.
  const enPersona = canales.includes('papel') || profile.tipo?.[0] !== 'casa';
  const out = [enPersona ? MOSTRADOR : AVISO_CORTO];
  if (canales.includes('camaras')) out.push(CAMARAS);
  if (canales.includes('whatsapp')) out.push(WHATSAPP);
  return out;
}

/** Casos que estos modelos no cubren y conviene revisar con un abogado. */
export function avisosExtra(profile: Profile): string[] {
  const personas = profile.personas ?? [];
  const out: string[] = [];
  if (personas.includes('pacientes')) out.push('datos de salud');
  if (personas.includes('menores')) out.push('datos de menores de edad');
  if ((profile.canales ?? []).includes('biometria')) out.push('huellas o reconocimiento facial');
  return out;
}

/** Texto del mensaje de WhatsApp, listo para copiar. */
export function textoWhatsapp(profile: Profile, d: DatosNegocio): string {
  const nombre = d.nombre.trim() || HUECO.nombre;
  const para = d.para.trim() || paraSugerido(profile);
  const contacto = d.contacto.trim();
  const quien = conQuien(profile);
  return [
    `Hola, te escribe ${nombre}.`,
    `Usamos tu número y los datos que nos compartas para ${para}.${quien ? ` ${quien}` : ''}`,
    `Puedes pedirnos verlos, corregirlos o borrarlos cuando quieras${contacto ? `, aquí mismo o en ${contacto}` : ', respondiendo a este chat'}.`,
  ].join('\n');
}
