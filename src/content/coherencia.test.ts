import { describe, expect, it } from 'vitest';
import { buildScene, featuresFromProfile } from '../drawing/scene';
import { coreQuestions, visibleQuestions } from '../engine/scoring';
import type { Profile } from '../engine/types';
import { escenas } from './escenas';
import { avisosExtra } from './papeles';
import { profileQuestions, pruneProfile, visibleOptions } from './profile';
import { questions } from './questions';

const opts = (id: string) => profileQuestions.find((q) => q.id === id)!.options.map((o) => o.id);
const TIPOS = opts('tipo');
const TAMANOS = opts('tamano');

/** Perfil con todo marcado, como lo dejaría alguien que elige cada opción posible. */
function todo(tipo: string, tamano: string): Profile {
  const p: Profile = { tipo: [tipo], tamano: [tamano] };
  for (const pq of profileQuestions.filter((q) => q.multi)) {
    p[pq.id] = visibleOptions(pq, p)
      .filter((o) => !o.exclusive)
      .map((o) => o.id);
  }
  return pruneProfile(p);
}

describe('coherencia en todas las combinaciones de tipo y tamaño', () => {
  for (const tipo of TIPOS) {
    for (const tamano of TAMANOS) {
      const p = todo(tipo, tamano);
      const ids = visibleQuestions(questions, p).map((q) => q.id);
      it(`${tipo} · ${tamano}`, () => {
        const salud = (p.personas ?? []).includes('pacientes');
        const menores = (p.personas ?? []).includes('menores');
        // Pacientes y menores solo donde el tipo los ofrece, y sus preguntas solo si se marcaron.
        expect(ids.includes('lic-sensibles')).toBe(salud);
        expect(ids.includes('lic-menores')).toBe(menores);
        expect(avisosExtra(p).includes('datos de salud')).toBe(salud);
        // Quien trabaja solo no ve preguntas sobre su equipo.
        for (const q of ['cul-confidencialidad', 'cul-capacitacion', 'seg-usuarios']) {
          expect(ids.includes(q)).toBe(tamano !== 'solo');
        }
        // Toda pregunta esencial tiene su escena, y cada opción de la escena existe en la pregunta.
        for (const q of coreQuestions(questions, p)) {
          const e = escenas[q.id];
          expect(e, q.id).toBeDefined();
          for (const o of q.options) expect(e!.opciones[o.id], `${q.id}:${o.id}`).toBeDefined();
        }
        // El dibujo tiene un lugar con nombre para cada una de las 8 áreas.
        const scene = buildScene(featuresFromProfile(p));
        expect(scene.callouts).toHaveLength(8);
        for (const c of scene.callouts) expect(c.place.length).toBeGreaterThan(0);
        // Permiso y Seguridad nunca comparten lugar.
        const at = (a: string) => scene.callouts.find((c) => c.area === a)!.anchor;
        expect(at('licitud')).not.toEqual(at('seguridad'));
      });
    }
  }

  it('ningún tipo sin salud ofrece «pacientes»; ninguno sin menores ofrece «menores»', () => {
    const personas = profileQuestions.find((q) => q.id === 'personas')!;
    for (const tipo of ['tienda', 'fonda', 'campo', 'taller', 'obra', 'transporte', 'casa']) {
      const ids = visibleOptions(personas, { tipo: [tipo] }).map((o) => o.id);
      expect(ids, tipo).not.toContain('pacientes');
      expect(ids, tipo).not.toContain('menores');
    }
  });

  it('sin WhatsApp, el celular no se llama «WhatsApp» en ningún lugar dibujado', () => {
    for (const tipo of TIPOS) {
      const scene = buildScene(featuresFromProfile({ tipo: [tipo], herramientas: ['celular'], canales: [] }));
      for (const c of scene.callouts) expect(c.place, tipo).not.toContain('WhatsApp');
    }
  });
});
