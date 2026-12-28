export const FREE_USE = ['the','is','i','a','and','it','can','we','big','my']

export const LEVELS = [
  { id:'sounds', name:'Letter Sounds', subtitle:'Meet the sounds', icon:'🌱', modes:['blend'], sentences:[],
    words:[
      { word:'s', sounds:['s'], pic:'🐍' },{ word:'a', sounds:['a'], pic:'🍎' },
      { word:'t', sounds:['t'], pic:'🐢' },{ word:'p', sounds:['p'], pic:'🐷' },
      { word:'i', sounds:['i'], pic:'🐛' },{ word:'n', sounds:['n'], pic:'🥜' },
      { word:'m', sounds:['m'], pic:'🌙' },{ word:'d', sounds:['d'], pic:'🐶' },
    ] },
  { id:'cvc', name:'CVC Words', subtitle:'Put sounds together', icon:'☀️', modes:['blend','build'], sentences:[],
    words:[
      { word:'cat', sounds:['c','a','t'], pic:'🐱' },{ word:'pig', sounds:['p','i','g'], pic:'🐷' },
      { word:'sun', sounds:['s','u','n'], pic:'☀️' },{ word:'dog', sounds:['d','o','g'], pic:'🐶' },
      { word:'bed', sounds:['b','e','d'], pic:'🛏️' },{ word:'bus', sounds:['b','u','s'], pic:'🚌' },
      { word:'big', sounds:['b','i','g'], pic:'🐘' },{ word:'map', sounds:['m','a','p'], pic:'🗺️' },
    ] },
  { id:'digraphs', name:'sh ch th', subtitle:'Sounds that team up', icon:'🌼', modes:['blend','build'], sentences:[],
    words:[
      { word:'fish', sounds:['f','i','sh'], pic:'🐟' },{ word:'chip', sounds:['ch','i','p'], pic:'🍟' },
      { word:'ship', sounds:['sh','i','p'], pic:'🚢' },{ word:'bath', sounds:['b','a','th'], pic:'🛁' },
      { word:'thin', sounds:['th','i','n'], pic:'📏' },{ word:'sock', sounds:['s','o','ck'], pic:'🧦' },
      { word:'shop', sounds:['sh','o','p'], pic:'🏪' },{ word:'chop', sounds:['ch','o','p'], pic:'🥕' },
    ] },
  { id:'final-ck-ng', name:'ck and ng', subtitle:'Sounds at the end', icon:'🧦', modes:['blend','build'], sentences:[],
    words:[
      { word:'duck', sounds:['d','u','ck'], pic:'🦆' },{ word:'chick', sounds:['ch','i','ck'], pic:'🐣' },
      { word:'kick', sounds:['k','i','ck'], pic:'👟' },{ word:'lock', sounds:['l','o','ck'], pic:'🔒' },
      { word:'milk', sounds:['m','i','l','ck'], pic:'🥛' },{ word:'song', sounds:['s','o','n','g'], pic:'🎵' },
      { word:'bank', sounds:['b','a','n','g'], pic:'🏦' },{ word:'ink', sounds:['i','n','k'], pic:'🖋️' },
    ] },
  { id:'blends', name:'Blends', subtitle:'Slide two sounds', icon:'🚂', modes:['blend','build','sentence'],
    words:[
      { word:'flag', sounds:['fl','a','g'], pic:'🚩' },{ word:'stop', sounds:['st','o','p'], pic:'🚦' },
      { word:'spin', sounds:['sp','i','n'], pic:'🌪️' },{ word:'blue', sounds:['bl','u','e'], pic:'💙' },
      { word:'crab', sounds:['cr','a','b'], pic:'🦀' },{ word:'trap', sounds:['tr','a','p'], pic:'🪤' },
      { word:'brick', sounds:['br','i','c','k'], pic:'🧱' },{ word:'drum', sounds:['dr','u','m'], pic:'🥁' },
    ],
    sentences:[ { target:'The dog is big.', words:['The','dog','is','big','.'] } ] },
  { id:'magic-e', name:'Silent-e', subtitle:'The magic e', icon:'✨', modes:['blend','build','sentence'],
    words:[
      { word:'cake', sounds:['c','a_e','k'], pic:'🍰' },{ word:'bike', sounds:['b','i_e','k'], pic:'🚲' },
      { word:'ride', sounds:['r','i_e','d'], pic:'🏇' },{ word:'home', sounds:['h','o_e','m'], pic:'🏠' },
      { word:'line', sounds:['l','i_e','n'], pic:'➰' },{ word:'rope', sounds:['r','o_e','p'], pic:'🪢' },
      { word:'cute', sounds:['c','u_e','t'], pic:'🧸' },{ word:'kite', sounds:['k','i_e','t'], pic:'🪁' },
    ],
    sentences:[ { target:'We ride a bike.', words:['We','ride','a','bike','.'] } ] },
  { id:'vowel-teams', name:'Vowel Teams', subtitle:'Two vowels walk together', icon:'🌈', modes:['blend','build','sentence'],
    words:[
      { word:'rain', sounds:['r','ai','n'], pic:'🌧️' },{ word:'tree', sounds:['tr','ee'], pic:'🌳' },
      { word:'boat', sounds:['b','oa','t'], pic:'⛵' },{ word:'moon', sounds:['m','oo','n'], pic:'🌙' },
      { word:'seed', sounds:['s','ee','d'], pic:'🌱' },{ word:'coat', sounds:['c','oa','t'], pic:'🧥' },
      { word:'see', sounds:['s','ee'], pic:'👀' },{ word:'book', sounds:['b','oo','k'], pic:'📚' },
    ],
    sentences:[ { target:'I see the rain.', words:['I','see','the','rain','.'] } ] },
  { id:'bossy-r', name:'Bossy R', subtitle:'R makes vowels say rrr', icon:'⭐', modes:['blend','build'], sentences:[],
    words:[
      { word:'car', sounds:['c','ar'], pic:'🚗' },{ word:'fork', sounds:['f','or'], pic:'🍴' },
      { word:'star', sounds:['st','ar'], pic:'⭐' },{ word:'corn', sounds:['c','or'], pic:'🌽' },
      { word:'bird', sounds:['b','ir','d'], pic:'🐦' },{ word:'shirt', sounds:['sh','ir','t'], pic:'👕' },
      { word:'fern', sounds:['f','er','n'], pic:'🌿' },{ word:'horn', sounds:['h','or','n'], pic:'📯' },
    ] },
  { id:'word-families', name:'Word Families', subtitle:'-at -og -en -ub', icon:'🪵', modes:['blend','build'], sentences:[],
    words:[
      { word:'hat', sounds:['h','a','t'], pic:'🎩' },{ word:'log', sounds:['l','o','g'], pic:'🪵' },
      { word:'hen', sounds:['h','e','n'], pic:'🐔' },{ word:'cub', sounds:['c','u','b'], pic:'🐻' },
      { word:'rig', sounds:['r','i','g'], pic:'🚤' },{ word:'run', sounds:['r','u','n'], pic:'🏃' },
      { word:'bat', sounds:['b','a','t'], pic:'🦇' },{ word:'ten', sounds:['t','e','n'], pic:'🖐️' },
    ] },
  { id:'sight-words', name:'Sight Words', subtitle:'Read them whole', icon:'🚀', modes:['blend','sentence'],
    words:[
      { word:'the', sounds:['the'], pic:'📖' },{ word:'and', sounds:['and'], pic:'➕' },
      { word:'you', sounds:['you'], pic:'👉' },{ word:'my', sounds:['my'], pic:'🙋' },
      { word:'can', sounds:['can'], pic:'🥫' },{ word:'one', sounds:['one'], pic:'1️⃣' },
      { word:'two', sounds:['two'], pic:'2️⃣' },{ word:'like', sounds:['like'], pic:'👍' },
      { word:'read', sounds:['read'], pic:'📗' },
    ],
    sentences:[ { target:'I can read a big book.', words:['I','can','read','a','big','book','.'] } ] },
]

export function levelById(id){ return LEVELS.find((l) => l.id === id) }
