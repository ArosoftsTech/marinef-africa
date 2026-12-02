import { describe, it, expect } from 'vitest';
import { esc } from './escape';

describe('esc() — HTML escaping', () => {

  // ─── Valeurs nulles / undefined ──────────────────────
  it('retourne une chaîne vide pour null', () => {
    expect(esc(null)).toBe('');
  });

  it('retourne une chaîne vide pour undefined', () => {
    expect(esc(undefined)).toBe('');
  });

  // ─── Chaînes sans caractères spéciaux ─────────────────
  it('laisse une chaîne normale inchangée', () => {
    expect(esc('Hello World')).toBe('Hello World');
  });

  it('laisse les nombres (castés en string) inchangés', () => {
    expect(esc('42')).toBe('42');
  });

  it('gère la chaîne vide', () => {
    expect(esc('')).toBe('');
  });

  // ─── Caractère & (et commercial) ─────────────────────
  it('échappe & en &amp;', () => {
    expect(esc('AT&T')).toBe('AT&amp;T');
  });

  it('échappe plusieurs &', () => {
    expect(esc('& & &')).toBe('&amp; &amp; &amp;');
  });

  // ─── Caractère < ─────────────────────────────────────
  it('échappe < en &lt;', () => {
    expect(esc('<script>')).toBe('&lt;script&gt;');
  });

  // ─── Caractère > ─────────────────────────────────────
  it('échappe > en &gt;', () => {
    expect(esc('a > b')).toBe('a &gt; b');
  });

  // ─── Caractère " ─────────────────────────────────────
  it('échappe " en &quot;', () => {
    expect(esc('attr="value"')).toBe('attr=&quot;value&quot;');
  });

  // ─── Caractère ' ─────────────────────────────────────
  it('échappe \' en &#39;', () => {
    expect(esc("it's")).toBe('it&#39;s');
  });

  // ─── Combinaisons complexes ──────────────────────────
  it('échappe une injection XSS complète', () => {
    const malicious = `<img src=x onerror="alert('XSS')">`;
    const expected = '&lt;img src=x onerror=&quot;alert(&#39;XSS&#39;)&quot;&gt;';
    expect(esc(malicious)).toBe(expected);
  });

  it('échappe des URLs malveillantes', () => {
    const malicious = `javascript:alert("hack")`;
    const expected = `javascript:alert(&quot;hack&quot;)`;
    expect(esc(malicious)).toBe(expected);
  });

  it('n\'a pas de double-échappement problématique', () => {
    // Si on échappe du déjà échappé, les & deviennent &amp; — c'est correct
    const preEscaped = '&lt;script&gt;';
    const reEscaped = esc(preEscaped);
    expect(reEscaped).toBe('&amp;lt;script&amp;gt;');
  });

  // ─── Cas aux limites ─────────────────────────────────
  it('gère les chaînes avec uniquement des caractères spéciaux', () => {
    expect(esc('<>&"\'')).toBe('&lt;&gt;&amp;&quot;&#39;');
  });

  it('conserve les espaces et la ponctuation normale', () => {
    expect(esc('C\'est "super" !')).toBe('C&#39;est &quot;super&quot; !');
  });

  it('gère les chaînes purement numériques (inchangées)', () => {
    expect(esc('123')).toBe('123');
  });

  it('gère les sauts de ligne (inchangés)', () => {
    expect(esc('ligne 1\nligne 2')).toBe('ligne 1\nligne 2');
  });

  it('gère les caractères Unicode (inchangés)', () => {
    expect(esc('São Paulo & Côte d\'Ivoire')).toBe('São Paulo &amp; Côte d&#39;Ivoire');
  });

  // ─── Ordre des remplacements ─────────────────────────
  it('remplace & avant les autres entités pour éviter le double-échappement', () => {
    // Si on remplaçait < avant &, '<' deviendrait '&lt;' puis serait ré-échappé
    // La fonction remplace & en premier, donc c'est correct
    const result = esc('<');
    expect(result).toBe('&lt;');
    // Vérifie qu'il n'y a pas de &lt; devenu &amp;lt;
    expect(result).not.toBe('&amp;lt;');
  });
});
