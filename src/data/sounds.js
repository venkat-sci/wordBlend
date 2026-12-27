// Approximate phoneme strings for TTS. Web Speech reads these letter
// approximations close enough for digraphs/blends/vowel teams.
export const SOUND = {
  // single letters
  s: 'sss', a: 'ah', t: 'tuh', p: 'puh', i: 'ih', n: 'nnn', m: 'mmm', d: 'duh',
  c: 'kuh', k: 'kuh', e: 'eh', r: 'rrr', h: 'huh', b: 'buh', f: 'fff', l: 'lll',
  o: 'o', g: 'guh', u: 'uh', v: 'vvv', w: 'wuh', x: 'ks', y: 'yeh', z: 'zzz',
  q: 'kw', j: 'juh',
  // digraphs
  sh: 'shh', ch: 'ch', th: 'th', ck: 'kuh', ng: 'ng',
  // blends
  tr: 'tr', st: 'st', fl: 'fl', bl: 'bl', cr: 'cr', br: 'br', dr: 'dr', sp: 'sp',
  // vowel teams
  ai: 'ay', ee: 'ee', oa: 'oh', oo: 'oo',
  // bossy r
  ar: 'ar', or: 'or', er: 'er', ir: 'ir',
  // magic e
  a_e: 'ay', i_e: 'eye', o_e: 'oh', u_e: 'ew',
}

export function soundText(key) {
  return SOUND[key] ?? key
}

export function blendText(sounds) {
  return sounds.map(soundText).join(' ')
}
