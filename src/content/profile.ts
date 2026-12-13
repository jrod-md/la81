import type { Area, Profile, ProfileOption, ProfileQuestion } from '../engine/types';

/** Negocios donde es normal guardar datos de salud o de menores. «Otro» los ve todos. */
const CON_SALUD = ['farmacia', 'salon', 'oficina', 'escuela', 'organizacion', 'otro'];
const CON_MENORES = ['escuela', 'farmacia', 'salon', 'organizacion', 'hospedaje', 'otro'];

/** Preguntas iniciales: adaptan qué preguntas del cuestionario se muestran. */
export const profileQuestions: ProfileQuestion[] = [
  {
    id: 'tipo',
    prompt: '¿Qué tipo de negocio tienes?',
    multi: false,
    options: [
      { id: 'tienda', label: 'Comercio: tienda, minisúper, ferretería, ropa o repuestos' },
      { id: 'fonda', label: 'Comida: fonda, restaurante, cafetería o panadería' },
      { id: 'farmacia', label: 'Salud: farmacia, clínica, consultorio, laboratorio o veterinaria' },
      { id: 'salon', label: 'Belleza y bienestar: salón, barbería, spa o gimnasio' },
      { id: 'oficina', label: 'Oficina o servicios profesionales: abogados, contadores, seguros, bienes raíces' },
      { id: 'campo', label: 'Campo: finca, agricultura, ganadería, pesca o vivero' },
      { id: 'taller', label: 'Taller o fábrica: mecánica, carpintería, imprenta, manufactura' },
      { id: 'obra', label: 'Construcción y oficios: obras, electricidad, plomería, mantenimiento' },
      { id: 'escuela', label: 'Educación y cuidado: escuela, academia, guardería, tutorías' },
      { id: 'hospedaje', label: 'Hospedaje y turismo: hotel, hostal, tours, eventos' },
      { id: 'transporte', label: 'Transporte y carga: taxi, bus, acarreo, mensajería, bodega' },
      { id: 'casa', label: 'En línea o desde casa: tienda en línea, freelance, tecnología' },
      { id: 'organizacion', label: 'Organización: asociación, iglesia, cooperativa, fundación, PH' },
      { id: 'otro', label: 'Otro: ninguno se parece' },
    ],
  },
  {
    id: 'tamano',
    prompt: '¿Cuántas personas trabajan en tu negocio, contándote a ti?',
    multi: false,
    options: [
      { id: 'solo', label: 'Solo yo' },
      { id: '2-10', label: 'De 2 a 10' },
      { id: '11-50', label: 'De 11 a 50' },
      { id: '50+', label: 'Más de 50' },
    ],
  },
  {
    id: 'personas',
    prompt: '¿De quiénes guardas datos?',
    help: 'Nombre, teléfono, cédula, dirección, correo... todo eso cuenta como dato personal.',
    multi: true,
    options: [
      { id: 'clientes', label: 'Clientes' },
      { id: 'empleados', label: 'Empleados o colaboradores' },
      { id: 'proveedores', label: 'Proveedores (personas naturales)' },
      { id: 'pacientes', label: 'Pacientes o datos de salud', showIf: { profile: 'tipo', anyOf: CON_SALUD } },
      { id: 'menores', label: 'Menores de edad (estudiantes, niños)', showIf: { profile: 'tipo', anyOf: CON_MENORES } },
    ],
  },
  {
    id: 'canales',
    prompt: '¿Por dónde te llegan esos datos?',
    multi: true,
    options: [
      { id: 'papel', label: 'En persona o en papel (fichas, formularios)' },
      { id: 'whatsapp', label: 'WhatsApp o redes sociales' },
      { id: 'web', label: 'Formulario en mi página web' },
      { id: 'tienda', label: 'Tienda en línea o pagos en línea' },
      { id: 'camaras', label: 'Cámaras de seguridad' },
      { id: 'biometria', label: 'Huella o reconocimiento facial' },
    ],
  },
  {
    id: 'herramientas',
    prompt: '¿Dónde guardas la información?',
    multi: true,
    options: [
      { id: 'excel', label: 'Excel u hojas de cálculo' },
      { id: 'sistema', label: 'Sistema de facturación, contable o de citas' },
      { id: 'nube', label: 'En la nube (Google Drive, OneDrive, Dropbox...)' },
      { id: 'celular', label: 'En el celular (fotos, chats, contactos)' },
      { id: 'archivo', label: 'Archivos físicos (carpetas, gavetas)' },
    ],
  },
  {
    id: 'terceros',
    prompt: '¿Alguien de afuera maneja datos por ti?',
    help: 'La ley los llama "custodios": trabajan con tus datos por encargo tuyo.',
    multi: true,
    options: [
      { id: 'contador', label: 'Contador o gestoría externa' },
      { id: 'ti', label: 'Proveedor de sistema o soporte técnico' },
      { id: 'marketing', label: 'Agencia de marketing o publicidad' },
      { id: 'delivery', label: 'Servicio de mensajería o delivery' },
      { id: 'ninguno', label: 'Nadie, todo lo hacemos nosotros', exclusive: true },
    ],
  },
];

/** Opciones que se ofrecen con el perfil actual. */
export function visibleOptions(pq: ProfileQuestion, profile: Profile): ProfileOption[] {
  return pq.options.filter((o) => !o.showIf || (profile[o.showIf.profile] ?? []).some((v) => o.showIf!.anyOf.includes(v)));
}

/** Quita respuestas que ya no aplican (p. ej. «pacientes» si el negocio pasó a ser una ferretería). */
export function pruneProfile(profile: Profile): Profile {
  let next = profile;
  for (const pq of profileQuestions) {
    const sel = next[pq.id];
    if (!sel) continue;
    const ok = new Set(visibleOptions(pq, next).map((o) => o.id));
    const kept = sel.filter((id) => ok.has(id));
    if (kept.length !== sel.length) next = { ...next, [pq.id]: kept };
  }
  return next;
}

export const areas: Area[] = [
  { id: 'inventario', title: 'Conoce tus datos', summary: 'Qué datos guardas, para qué y por cuánto tiempo.' },
  { id: 'licitud', title: 'Permiso y base legal', summary: 'Con qué derecho usas los datos de cada persona.' },
  { id: 'transparencia', title: 'Avisar con claridad', summary: 'Que la gente sepa quién eres y qué haces con sus datos.' },
  { id: 'derechos', title: 'Derechos de las personas', summary: 'Responder cuando alguien pide ver, corregir o borrar sus datos.' },
  { id: 'seguridad', title: 'Seguridad del día a día', summary: 'Claves, respaldos, accesos y papeles.' },
  { id: 'terceros', title: 'Proveedores y nube', summary: 'Quién más toca tus datos y con qué garantías.' },
  { id: 'incidentes', title: 'Si algo sale mal', summary: 'Qué hacer ante una filtración o un hackeo.' },
  { id: 'cultura', title: 'Tu equipo', summary: 'Confidencialidad, capacitación y responsables.' },
];
