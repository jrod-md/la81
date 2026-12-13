import { describe, expect, it } from 'vitest';
import { fichaTecnica, FUENTE_FICHA } from './ficha';
import { DATOS_VACIOS } from './papeles';
import { profileQuestions } from './profile';
import type { Profile } from '../engine/types';

const HOY = new Date(2026, 11, 13);
const datos = { nombre: 'Ferretería El Clavo', contacto: '6000-0000', para: '' };

describe('ficha técnica', () => {
  it('cita el reglamento y la guía de la ANTAI, sin presentarse como asesoría', () => {
    expect(FUENTE_FICHA).toMatch(/Decreto Ejecutivo 285/);
    expect(FUENTE_FICHA).toMatch(/ANTAI/);
    expect(FUENTE_FICHA).not.toMatch(/asesor/i);
  });

  it('tiene una base de datos por cada tipo de persona del perfil, y una de cámaras si las hay', () => {
    const f = fichaTecnica(
      { tipo: ['escuela'], personas: ['clientes', 'empleados', 'menores'], canales: ['papel', 'camaras'] },
      {},
      datos,
      HOY,
    );
    expect(f.bases.map((b) => b.id)).toEqual(['clientes', 'menores', 'empleados', 'camaras']);
  });

  it('una ferretería no tiene bases de pacientes ni de menores', () => {
    const f = fichaTecnica({ tipo: ['tienda'], personas: ['clientes', 'proveedores'] }, {}, datos, HOY);
    expect(f.bases.map((b) => b.id)).toEqual(['clientes', 'proveedores']);
  });

  it('usa la finalidad escrita por el dueño o la sugerida para su tipo de negocio', () => {
    const sugerida = fichaTecnica({ tipo: ['fonda'], personas: ['clientes'] }, {}, DATOS_VACIOS, HOY);
    expect(sugerida.bases[0]?.para).toBe('tomar tus pedidos y hacer entregas');
    const propia = fichaTecnica({ tipo: ['fonda'], personas: ['clientes'] }, {}, { ...DATOS_VACIOS, para: 'cobrar' }, HOY);
    expect(propia.bases[0]?.para).toBe('cobrar');
  });

  it('dice dónde se guardan y con quién se comparten, según el perfil', () => {
    const f = fichaTecnica(
      { personas: ['clientes'], herramientas: ['excel', 'celular'], terceros: ['contador'] },
      {},
      datos,
      HOY,
    );
    expect(f.bases[0]?.guarda).toEqual(['Excel u hojas de cálculo', 'En el celular (fotos, chats, contactos)']);
    expect(f.bases[0]?.comparte).toBe('Contador o gestoría externa');
    expect(f.encargados.map((e) => e.nombre)).toEqual(['Contador o gestoría externa']);
    const solo = fichaTecnica({ personas: ['clientes'], terceros: ['ninguno'] }, {}, datos, HOY);
    expect(solo.bases[0]?.comparte).toBe('Con nadie');
    expect(solo.encargados).toEqual([]);
  });

  it('las medidas reflejan las respuestas y marcan lo que falta por evaluar', () => {
    const f = fichaTecnica({ tamano: ['2-10'] }, { 'seg-respaldo': 'no' }, datos, HOY);
    const respaldo = f.medidas.find((m) => m.id === 'seg-respaldo');
    expect(respaldo).toMatchObject({ estado: 'No tenemos copia', level: 'atender' });
    expect(f.medidas.find((m) => m.id === 'seg-2fa')).toMatchObject({ estado: 'Sin evaluar todavía', level: null });
  });

  it('quien trabaja solo no ve medidas de equipo', () => {
    const f = fichaTecnica({ tamano: ['solo'] }, {}, datos, HOY);
    const ids = f.medidas.map((m) => m.id);
    expect(ids).not.toContain('seg-usuarios');
    expect(ids).not.toContain('cul-confidencialidad');
    expect(ids).not.toContain('cul-capacitacion');
  });

  it('el protocolo de derechos usa el contacto y los lugares del negocio', () => {
    const f = fichaTecnica({ herramientas: ['excel', 'archivo'] }, {}, datos, HOY);
    expect(f.derechos[0]).toContain('6000-0000');
    expect(f.derechos[2]).toBe('Busca sus datos en: el Excel, los archivos físicos.');
  });

  it('el aviso de incidente tiene los cinco puntos del artículo 37 y la revisión es en un año', () => {
    const f = fichaTecnica({}, {}, datos, HOY);
    expect(f.avisoIncidente).toHaveLength(5);
    expect(f.revision.getFullYear()).toBe(2027);
  });

  it('funciona con cualquier combinación de perfil, sin textos vacíos', () => {
    const all = (id: string) => profileQuestions.find((q) => q.id === id)!.options.map((o) => o.id);
    for (const tipo of all('tipo')) {
      const profile: Profile = {
        tipo: [tipo],
        tamano: ['2-10'],
        personas: all('personas'),
        canales: all('canales'),
        herramientas: all('herramientas'),
        terceros: ['contador', 'ti'],
      };
      const f = fichaTecnica(profile, {}, DATOS_VACIOS, HOY);
      for (const b of f.bases) {
        for (const v of [b.titulo, b.para, b.licitud, b.comparte]) expect(v.trim().length).toBeGreaterThan(0);
        expect(b.obtiene.length).toBeGreaterThan(0);
        expect(b.guarda.length).toBeGreaterThan(0);
      }
    }
  });
});
