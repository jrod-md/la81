import { describe, expect, it } from 'vitest';
import { avisosExtra, conQuien, papelesPara, paraSugerido, textoWhatsapp } from './papeles';
import { clearState, loadDatos, saveDatos, PAPELES_KEY, type StorageLike } from '../engine/storage';

const memoria = (): StorageLike & { data: Map<string, string> } => {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
};

describe('papeles', () => {
  it('el letrero del mostrador va siempre; cámaras y WhatsApp según los canales', () => {
    expect(papelesPara({}).map((p) => p.id)).toEqual(['mostrador']);
    expect(papelesPara({ canales: ['whatsapp', 'camaras'] }).map((p) => p.id)).toEqual(['mostrador', 'camaras', 'whatsapp']);
  });

  it('sugiere para qué se usan los datos según el tipo de negocio', () => {
    expect(paraSugerido({ tipo: ['fonda'] })).toBe('tomar tus pedidos y hacer entregas');
    expect(paraSugerido({ tipo: ['otro'] })).toBe('atenderte y facturar');
    expect(paraSugerido({})).toBe('atenderte y facturar');
  });

  it('dice con quién se comparten los datos solo si el perfil lo cuenta', () => {
    expect(conQuien({})).toBeNull();
    expect(conQuien({ terceros: ['ninguno'] })).toBe('No los compartimos con otras empresas.');
    expect(conQuien({ terceros: ['contador'] })).toBe('Solo los compartimos con nuestro contador, para ese mismo fin.');
    expect(conQuien({ terceros: ['contador', 'ti', 'delivery'] })).toBe(
      'Solo los compartimos con nuestro contador, quien nos da soporte de sistemas y el servicio de entregas, para ese mismo fin.',
    );
  });

  it('avisa cuando hay datos que estos modelos no cubren', () => {
    expect(avisosExtra({ personas: ['clientes'] })).toEqual([]);
    expect(avisosExtra({ personas: ['pacientes', 'menores'], canales: ['biometria'] })).toEqual([
      'datos de salud',
      'datos de menores de edad',
      'huellas o reconocimiento facial',
    ]);
  });

  it('arma el mensaje de WhatsApp con los datos escritos o con huecos visibles', () => {
    const p = { tipo: ['salon'], terceros: ['ninguno'] };
    expect(textoWhatsapp(p, { nombre: '', contacto: '', para: '' })).toBe(
      'Hola, te escribe Nombre de tu negocio.\nUsamos tu número y los datos que nos compartas para agendar tus citas y atenderte. No los compartimos con otras empresas.\nPuedes pedirnos verlos, corregirlos o borrarlos cuando quieras, respondiendo a este chat.',
    );
    expect(textoWhatsapp(p, { nombre: ' Salón Brillo ', contacto: 'datos@brillo.test', para: 'agendar citas' })).toContain(
      'Hola, te escribe Salón Brillo.\nUsamos tu número y los datos que nos compartas para agendar citas.',
    );
  });
});

describe('datos del negocio en el dispositivo', () => {
  it('se guardan, se leen y se borran junto con las respuestas', () => {
    const s = memoria();
    expect(loadDatos(s)).toBeNull();
    saveDatos({ nombre: 'Fonda', contacto: '6000-0000', para: '' }, s);
    expect(loadDatos(s)).toEqual({ nombre: 'Fonda', contacto: '6000-0000', para: '' });
    clearState(s);
    expect(s.data.has(PAPELES_KEY)).toBe(false);
  });

  it('ignora lo que no tiene la forma esperada', () => {
    const s = memoria();
    s.setItem(PAPELES_KEY, '{malo');
    expect(loadDatos(s)).toBeNull();
    s.setItem(PAPELES_KEY, JSON.stringify({ nombre: 5, contacto: 'x' }));
    expect(loadDatos(s)).toEqual({ nombre: '', contacto: 'x', para: '' });
  });
});

describe('papel principal según cómo llegan los datos', () => {
  it('con fichas en papel es el letrero del mostrador', () => {
    expect(papelesPara({ canales: ['papel'] })[0]?.titulo).toBe('Letrero para el mostrador');
  });
  it('solo en línea es un aviso corto para compartir', () => {
    expect(papelesPara({ tipo: ['casa'], canales: ['web'] })[0]?.titulo).toBe('Aviso corto de privacidad');
    expect(papelesPara({ tipo: ['casa'], canales: [] })[0]?.titulo).toBe('Aviso corto de privacidad');
  });
});
