import { describe, expect, it } from 'vitest';
import { profileQuestions, pruneProfile, visibleOptions } from './profile';

const personas = profileQuestions.find((q) => q.id === 'personas')!;
const ids = (tipo: string) => visibleOptions(personas, { tipo: [tipo] }).map((o) => o.id);

describe('opciones según el tipo de negocio', () => {
  it('una ferretería no ve pacientes ni menores', () => {
    expect(ids('tienda')).toEqual(['clientes', 'empleados', 'proveedores']);
  });
  it('una clínica ve pacientes; una escuela ve menores', () => {
    expect(ids('farmacia')).toContain('pacientes');
    expect(ids('escuela')).toContain('menores');
  });
  it('«Otro» ve todas las opciones', () => {
    expect(ids('otro')).toHaveLength(personas.options.length);
  });
  it('sin tipo elegido no se ofrecen las condicionales', () => {
    expect(visibleOptions(personas, {}).map((o) => o.id)).not.toContain('pacientes');
  });
});

describe('pruneProfile', () => {
  it('quita pacientes y menores si el negocio cambia a tienda', () => {
    const p = pruneProfile({ tipo: ['tienda'], personas: ['clientes', 'pacientes', 'menores'] });
    expect(p.personas).toEqual(['clientes']);
  });
  it('no toca un perfil que ya es válido', () => {
    const p = { tipo: ['escuela'], personas: ['menores'] };
    expect(pruneProfile(p)).toBe(p);
  });
});
