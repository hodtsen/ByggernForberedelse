import { resolveGenerated } from '../generators/index.js';

// Lager et spørsmål klart for visning. Gen-spørsmål får felter fra generatoren.
// `seed` ≠ undefined betyr en ny variant, og da brukes generatorens egen oppgavetekst.
export function materialize(q, seed) {
  if (q.type !== 'gen') return q;
  const g = resolveGenerated(q, seed);
  const lead = seed !== undefined ? g.sporsmal : (q.sporsmal || g.sporsmal);
  return {
    ...q,
    sporsmal: g.data ? `${lead}\n\n${g.data}` : lead,
    svg: g.svg,
    svgLosning: g.svgLosning,
    felter: g.felter,
    forklaring: q.forklaring ? `${g.forklaring}\n\n${q.forklaring}` : g.forklaring,
    genTittel: g.tittel,
  };
}

// Gen-referanse fra eksamenssett («gen:spi» + params) → spørsmål.
export function genQuestion(name, params, id) {
  return materialize({ id, type: 'gen', generator: name, params, niva: 2, kilde: 'Generert oppgave' });
}
