/**
 * Spellify Word Lists
 * 1. School Set: 2026-2027 Scripps National Spelling Bee School Study List (450 words)
 *    - One Bee (150 words)
 *    - Two Bee (150 words)
 *    - Three Bee (150 words)
 * 2. Global Set: Grade 5 Practice Lists (588 unique words)
 *    - Scripps 5th Grade Two Bee (50 words)
 *    - VCA Grade 5 Spelling Bee List (540 unique words)
 */
(function (global) {
  'use strict';

  // =========================================================================
  // SCHOOL SET — 2026-2027 School Spelling Bee Study List (450 words)
  // =========================================================================

  const SCHOOL_ONE_BEE = [
    // Page 1 (76 words)
    'ran', 'wind', 'leg', 'dirt',
    'rod', 'good', 'most', 'hurt',
    'shy', 'bunny', 'down', 'steps',
    'drink', 'silly', 'sick', 'path',
    'mist', 'stars', 'truck', 'fire',
    'still', 'hello', 'bush', 'late',
    'pump', 'shell', 'yarn', 'wings',
    'sharp', 'easy', 'body', 'house',
    'rich', 'shift', 'heart', 'tusk',
    'shoot', 'seal', 'even', 'dive',
    'claws', 'crack', 'come', 'fine',
    'winter', 'apple', 'sound', 'mossy',
    'yellow', 'shine', 'chips', 'beans',
    'mouth', 'spray', 'year', 'truth',
    'paper', 'rabbit', 'feed', 'tallest',
    'inside', 'frozen', 'speak', 'cliffs',
    'whale', 'market', 'flock', 'crunch',
    'lizard', 'beware', 'sparkle', 'sweater',
    'nurse', 'wrong', 'hopped', 'money',

    // Page 2 (74 words)
    'cabin', 'darkness', 'always', 'sprout',
    'carve', 'shadows', 'morning', 'alive',
    'earth', 'friend', 'lovely', 'return',
    'half', 'swift', 'grandfather', 'footprints',
    'fear', 'thirsty', 'peer', 'gentle',
    'riddle', 'voice', 'peach', 'pancake',
    'illness', 'lead', 'groan', 'sloth',
    'knit', 'cloak', 'parade', 'whistle',
    'total', 'indoors', 'trouble', 'relax',
    'finish', 'holiday', 'safety', 'stout',
    'spiders', 'entire', 'library', 'guide',
    'hospital', 'mustard', 'company', 'ginger',
    'narrow', 'medium', 'pennies', 'hiking',
    'foolish', 'afraid', 'remember', 'result',
    'charming', 'source', 'pearls', 'tangy',
    'beasts', 'shivering', 'barge', 'grumpily',
    'smoothly', 'cottage', 'humble', 'seventy',
    'dangle', 'distance', 'breeze', 'soared',
    'frazzled', 'bamboo'
  ];

  const SCHOOL_TWO_BEE = [
    // Page 1 (76 words)
    'buttons', 'cuddle', 'puffy', 'tiptoed',
    'clever', 'basement', 'burlap', 'wetlands',
    'invite', 'butterflies', 'kelp', 'property',
    'carefully', 'sniffling', 'beneath', 'tractor',
    'permit', 'awning', 'fickle', 'relief',
    'lunar', 'boycotting', 'molten', 'elite',
    'woven', 'proclaim', 'thimble', 'custody',
    'granola', 'warrior', 'rigid', 'fierce',
    'laughter', 'salary', 'disappear', 'hurdler',
    'lounge', 'jovial', 'inferior', 'December',
    'duration', 'dictionary', 'business', 'reinstate',
    'examine', 'versus', 'lullaby', 'opposite',
    'tissues', 'marlin', 'Halloween', 'compliment',
    'compromise', 'incident', 'Japanese', 'investment',
    'bifocals', 'cutlery', 'chisel', 'fundraiser',
    'geologist', 'bellowed', 'organism', 'quail',
    'atmosphere', 'disappointment', 'truant', 'pamphlet',
    'helium', 'suggested', 'chimpanzees', 'desperate',
    'annoyance', 'interruption', 'concentrate', 'piñata',

    // Page 2 (74 words)
    'territory', 'stragglers', 'albino', 'ridiculous',
    'monorail', 'exploratory', 'indigo', 'bratwurst',
    'alphabetical', 'integrity', 'Oregon', 'rebuttal',
    'prejudice', 'solidarity', 'calico', 'sputnik',
    'cartridge', 'segregation', 'tortillas', 'civilian',
    'fertilizer', 'apprentice', 'synthetic', 'Caesar',
    'glamorous', 'salamanders', 'suspension',
    'sorceress', 'fictitious', 'convertible', 'snarkiness',
    'singularity', 'collateral', 'initiation', 'mascara',
    'battalion', 'precedent', 'materialize', 'magnesium',
    'perimeter', 'haddock', 'optometrist',
    'meticulous', 'cosmodrome', 'hypothermia', 'schnauzer',
    'megahertz', 'regolith', 'arthritis', 'persnickety',
    'insurrection', 'pheasants', 'pentathlete', 'Senegal',
    'fascism', 'duende', 'predecessor', 'Polaroid',
    'reservoir', 'matrilineal', 'conscious', 'arnica',
    'carrion', 'glaucoma', 'piteously', 'adrenaline',
    'elliptical', 'staccato', 'iridium', 'romerillo',
    'cemetery', 'dachshund', 'rendezvous', 'Aeolus'
  ];

  const SCHOOL_THREE_BEE = [
    // Page 1 (67 words)
    'newt', 'thrummed', 'censers', 'lapels',
    'generosity', 'burnished', 'embankment', 'unrelenting',
    'wallowing', 'imperial', 'mortar', 'arsonists',
    'mewling', 'generator', 'persistent', 'authority',
    'panoramic', 'Doberman', 'dominion', 'decisively',
    'gauntlets', 'inanimate', 'lemmings', 'auditory',
    'appetizing', 'sentinels', 'frequency', 'self-sufficient',
    'prospective', 'subscription', 'blithely', 'conspicuous',
    'preconception', 'procession', 'tenuous', 'perpendicular',
    'hemisphere', 'seminal', 'saxophone', 'torrential',
    'reluctance', 'consulate', 'canter', 'sauntered',
    'propeller', 'modish', 'cuisine', 'juniper',
    'settee', 'unconscious', 'influenza', 'palazzo',
    'finesse', 'foliage', 'odorant', 'irrelevant',
    'curriculum', 'quizzically', 'diplomatically',
    'enigmatic', 'increments', 'crocheted', 'calibrate',
    'hypothesis', 'reassurance', 'apologetic', 'credenza',

    // Page 2 (83 words)
    'comprehensible', 'protectorate', 'Delaware', 'phenomenon',
    'trenchant', 'pulmonary', 'undulating', 'alleviate',
    'despondent', 'approximation', 'phantasmal', 'legation',
    'echolocation', 'glycerin', 'brazier', 'diffidence',
    'conflagration', 'alabaster', 'arachnid', 'butane',
    'thermotaxis', 'arugula', 'pathologically', 'cataract',
    'inaugurate', 'vibrometer', 'affinities', 'quiche',
    'bioluminescence', 'mayonnaise', 'embodiment', 'euphemism',
    'chickadee', 'sputum', 'porpoises', 'acolyte',
    'asymmetric', 'cerulean', 'psychological', 'innocuous',
    'sharpei', 'cul-de-sac', 'assemblage', 'Tripoli',
    'endothermy', 'electrolytes', 'leprosy', 'neurological',
    'éclair', 'ototoxic', 'eureka', 'mysticetes',
    'irascibility', 'Aphrodite', 'annelids', 'Eritrea',
    'a cappella', 'bogong moth', 'kerosene', 'forsythia',
    'Amharic', 'yakuza', 'Pennsylvania', 'salicylic acid',
    'Gloucester', 'sensilla', 'ampulla', 'stomatopods',
    'prosciutto', 'eponymous', 'solenodon', 'frankincense',
    'chitinous', 'Presbyterian', 'Sierra Leone', 'trichobothria',
    'Krio', 'lactobacillus', 'Bildungsroman', 'Cappadocia',
    'Addis Ababa', 'spes phthisica', 'vibrissae'
  ];

  // Accepted British / official alternate spellings listed on the study sheet
  const ALTERNATE_SPELLINGS = {
    fertilizer: ['fertiliser'],
    materialize: ['materialise'],
    odorant: ['odourant'],
    glycerin: ['glycerine'],
    brazier: ['brasier'],
    kerosene: ['kerosine']
  };

  // =========================================================================
  // GLOBAL SET — Scripps 5th Grade & VCA Grade 5 Lists (588 unique words)
  // =========================================================================

  const GLOBAL_SCRIPPS_FIFTH = [
    'whimper', 'mobility', 'bough', 'flurry', 'drowsy',
    'instrument', 'activists', 'nutrients', 'lairs', 'cruel',
    'splutter', 'gesture', 'imposing', 'agreement', 'chef',
    'mislead', 'retreat', 'bracelet', 'eddy', 'listlessly',
    'glisten', 'scoff', 'blissfully', 'commute', 'scarcely',
    'hybrid', 'schedule', 'convince', 'formation', 'complicated',
    'dappled', 'crease', 'subtitles', 'implore', 'inwardly',
    'fanged', 'cautioned', 'accuse', 'opposite', 'coarse',
    'cocoa', 'stretcher', 'mustard', 'goblins', 'grateful',
    'previous', 'unnoticed', 'rustle', 'whales', 'fragment'
  ];

  const GLOBAL_VCA_GRADE_5_RAW = [
    // Page 1
    'interior', 'imitate', 'howling', 'hale', 'hopelessness',
    'graze', 'goblet', 'gardenia', 'fanfare', 'faithful',
    'erode', 'elegant', 'editor', 'dribble', 'difficult',
    'daze', 'confer', 'colony', 'celery', 'cheerleader',
    'castle', 'carbon', 'bugle', 'boast', 'bait',
    'archery', 'ample', 'abode', 'nominal', 'nape',
    'motivate', 'medic', 'leach', 'microscopic', 'laziest',
    'ovation', 'parish', 'peninsula', 'pronoun', 'pincushion',
    'prophet', 'render', 'rifle', 'robberies', 'sandstone',
    'scoot', 'seemingly', 'sheepishly', 'slingshot', 'sponge',
    'superb', 'tassel', 'tepid', 'tirade', 'tread',
    'undertaker', 'wildfire', 'actual', 'annoy', 'argument',
    'assorted', 'blemish', 'bridegroom', 'bundle', 'battlewagon',
    'cactus', 'clothe', 'confusion', 'deputy', 'dilute',
    'dirtiness', 'unknowingly', 'umpteenth', 'turnstile', 'thatch',
    'tallow', 'swelter', 'superstition', 'sudsy', 'squarely',
    'showerhead', 'scrawny', 'scientist', 'revival', 'remainder',
    'priest', 'powwow', 'planetary', 'perfume', 'overburden',
    'nobility', 'minimum', 'mime', 'lounge', 'monumental',
    'lousy', 'longitude', 'kernel', 'islander', 'infancy',
    'hyphen', 'harbor', 'gorge', 'flashcube', 'fester',
    'escort', 'various', 'visor', 'whaleboat', 'unstoppable',
    'vulture', 'woodcock', 'zenith', 'zinnia', 'adjective',
    'anointment', 'apparent', 'barren', 'bronze', 'burial',
    'conviction', 'cornpone', 'counter', 'delicate', 'decision',
    'dormant', 'ecru', 'entitle', 'extract', 'extremity',
    'fervent', 'foreign', 'goalie', 'horrify', 'ignition',
    'individual', 'jargon', 'lament', 'gruel', 'comical',
    'lesion', 'herring', 'concave', 'massage', 'humongous',
    'confession', 'multiplier', 'inability', 'dangle', 'mystify',
    'expedition', 'bookkeeping', 'acceptable', 'doxology', 'forsaken',
    'reconcilable', 'importance', 'biologist', 'anxiety', 'trespass',
    'experiment', 'amorous', 'regenerate', 'obliterate', 'daughter',
    'professional', 'reluctance', 'commotion', 'pediatrics', 'prologue',

    // Page 2
    'infatuate', 'diamond', 'pliant', 'justify', 'proffer',
    'kale', 'echoes', 'keenly', 'rectangular', 'electric',
    'scheme', 'liberty', 'equally', 'scorpion', 'leotard',
    'ether', 'stickler', 'likelihood', 'evidence', 'summary',
    'lobster', 'favorite', 'superior', 'monarchy', 'furniture',
    'terrain', 'naughty', 'gallantry', 'uppity', 'northerly',
    'grainy', 'opportunity', 'humiliate', 'acrylic', 'pigsty',
    'inaccurate', 'ancient', 'precious', 'inedible', 'antelope',
    'interruption', 'arithmetic', 'relocate', 'jittery', 'avenue',
    'rumored', 'lethal', 'blouse', 'seminary', 'linoleum',
    'careless', 'singular', 'maize', 'chevron', 'solution',
    'medicine', 'chores', 'suppress', 'numerous', 'conduct',
    'tensely', 'oriole', 'corridors', 'photocopy', 'cousin',
    'vintage', 'poacher', 'covenant', 'admiration', 'provision',
    'dutiful', 'annex', 'reckon', 'enchant', 'asparagus',
    'regiment', 'epistle', 'asterisk', 'restoration', 'eternity',
    'attorney', 'screwdriver', 'fickle', 'boulder', 'specialized',
    'freight', 'brawny', 'suggestion', 'busily', 'symptom',
    'greed', 'cocoa', 'territory', 'lioness', 'laughter',
    'lamppost', 'instruction', 'imperfect', 'hydrant', 'horizontal',
    'historical', 'groggy', 'glisten', 'gentile', 'fraction',
    'figment', 'factual', 'expressive', 'exertion', 'equator',
    'entertain', 'encounter', 'dynamic', 'druggist', 'dishonest',
    'devious', 'defile', 'customer', 'conservation', 'complaint',
    'column', 'chimney', 'cabinet', 'beagle', 'archangel',
    'annually', 'abrasive', 'university', 'trampolines', 'literature',
    'compromise', 'learnable', 'contradict', 'tabernacle', 'librarian',
    'loyalty', 'decompose', 'thieves', 'liquidate', 'military',
    'demoniac', 'toiletry', 'nimbostratus', 'luncheonette', 'deportation',
    'ultraviolet', 'manually', 'narcotic', 'destruction', 'accompany',
    'metaphor', 'objection', 'dictator', 'alphabet', 'nuisance',
    'palatable', 'ambition', 'discriminate', 'occupation', 'perpendicular',

    // Page 3
    'elementary', 'apparatus', 'pitiless', 'physician', 'energize',
    'balloon', 'preamble', 'politician', 'entomb', 'braggart',
    'prejudice', 'pollution', 'excellence', 'radioactive', 'protestant',
    'excursion', 'calculate', 'revision', 'fearfully', 'cherish',
    'secrecy', 'rehearsal', 'geometry', 'sentimental', 'condense',
    'renounce', 'ghostwriter', 'smother', 'conservatory', 'renovate',
    'glimpse', 'considerate', 'sprinkling', 'righteous', 'decision',
    'glorify', 'heighten', 'degrade', 'talebearer', 'sectional',
    'delicious', 'transient', 'squirrel', 'impudent', 'description',
    'treasury', 'innermost', 'dexterity', 'stouthearted', 'veterinarian',
    'teachable', 'knitwear', 'disappear', 'transfusion', 'documentary',
    'valiant', 'lenient', 'eagerness', 'aisle', 'lozenge',
    'embarrass', 'barrette', 'accustom', 'merchant', 'eruption',
    'almanac', 'nutrient', 'estimate', 'casualty', 'appreciate',
    'obituary', 'fairground', 'croquet', 'auditorium', 'orchestra',
    'gardener', 'drudgery', 'bandage', 'pineapple', 'grammar',
    'grammar', 'essence', 'barbecue', 'greyhound', 'follicle',
    'bulldozer', 'preacher', 'hereafter', 'groveling', 'cablegram',
    'reference', 'hygiene', 'coleslaw', 'ridiculous', 'imminent',
    'incorruptible', 'collection', 'routinely', 'international', 'commandeer',
    'scribbled', 'knapsack', 'machinist', 'maintenance', 'ingenious',
    'mediocre', 'pompous', 'burglarize', 'miscellaneous', 'prowess',
    'caterpillar', 'rackety', 'eminent', 'sergeant', 'persnickety',
    'groceries', 'pleasantries', 'indestructible', 'subtle', 'lieutenant',
    'surgeon', 'thermal', 'occasionally', 'tempestuous', 'boysenberry',
    'usurp', 'premier', 'torrential', 'vaudeville', 'substantial',
    'answerable', 'bachelor', 'convertible', 'smorgasbord', 'tobogganing',
    'abbreviate', 'charismatic', 'courageous', 'dungaree', 'compassionate',
    'eavesdrop', 'gypsum', 'kleptomania', 'irritable', 'dinette',
    'pneumonia', 'nauseous', 'sleigh', 'phosphorous', 'abrupt',
    'upholstery', 'resplendent', 'advantageous', 'secretaries', 'feisty',
    'cleanse', 'furlough', 'tranquil', 'privilege', 'beneficial',

    // Page 4
    'hearth', 'betrayal', 'leukemia', 'deaconess', 'adjourn',
    'nightingale', 'pursuit', 'retaliatory', 'hullabaloo', 'cantata',
    'conspicuous', 'emphatic', 'taffeta', 'extraordinary', 'microorganism',
    'synthetic', 'legendary', 'haberdashery', 'statuesque', 'autobiographical',
    'tempestuous', 'lexicography', 'chlorophyll', 'thesaurus', 'appendicitis',
    'etcetera', 'crescendo', 'mnemonic', 'synonymous', 'communicable',
    'ninetieth', 'plagiarism', 'hydrangea', 'poinsettia', 'chrysanthemum',
    'inaugurated', 'conscientious', 'grandeur', 'poignant', 'convalesce',
    'invertebrates', 'rhinoceros', 'pachyderm', 'chameleon', 'precinct',
    'meringue', 'scythe', 'archipelago', 'aerobics', 'decathlon',
    'calisthenics', 'coffee', 'collide'
  ];

  /**
   * Deduplicates words case-insensitively while preserving proper-noun capitalization,
   * accents, hyphens, and spaces (e.g., "December", "piñata", "Addis Ababa").
   */
  function dedupe(list) {
    const seen = new Set();
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const cleaned = list[i].trim().replace(/\s+/g, ' ');
      const key = cleaned.toLowerCase();
      if (cleaned && !seen.has(key)) {
        seen.add(key);
        out.push(cleaned);
      }
    }
    return out;
  }

  function stripDiacritics(str) {
    return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  /**
   * Checks whether `typed` matches `expected` (case-insensitive, supports official
   * British/alternate spellings, and accepts unaccented typing like "pinata" for "piñata").
   */
  function checkSpelling(typedRaw, expectedRaw) {
    const typed = (typedRaw || '').trim().replace(/\s+/g, ' ').toLowerCase();
    const expected = (expectedRaw || '').trim().replace(/\s+/g, ' ').toLowerCase();

    if (!typed) return { match: false };
    if (typed === expected) return { match: true, exact: true };

    // Accept official alternate spellings (e.g., fertilizer / fertiliser)
    const alts = ALTERNATE_SPELLINGS[expected] || [];
    for (let i = 0; i < alts.length; i++) {
      if (typed === alts[i].toLowerCase()) {
        return { match: true, alternateUsed: alts[i] };
      }
    }

    // Accept plain ASCII equivalents for accented words (e.g., pinata -> piñata, eclair -> éclair)
    if (stripDiacritics(typed) === stripDiacritics(expected)) {
      return { match: true, accentNote: true };
    }

    return { match: false };
  }

  const schoolOne = dedupe(SCHOOL_ONE_BEE);
  const schoolTwo = dedupe(SCHOOL_TWO_BEE);
  const schoolThree = dedupe(SCHOOL_THREE_BEE);
  const schoolAll = dedupe(schoolOne.concat(schoolTwo, schoolThree));

  const globalScripps = dedupe(GLOBAL_SCRIPPS_FIFTH);
  const globalVca = dedupe(GLOBAL_VCA_GRADE_5_RAW);
  const globalAll = dedupe(globalScripps.concat(globalVca));

  global.Spellify = global.Spellify || {};
  global.Spellify.AlternateSpellings = ALTERNATE_SPELLINGS;
  global.Spellify.checkSpelling = checkSpelling;

  global.Spellify.WordLists = {
    // School Set (2026-2027 Scripps School Study List)
    school: {
      id: 'school',
      group: 'school',
      name: 'School Set — Full Study List',
      shortName: 'School (All)',
      description: '2026–2027 School Spelling Bee Study List — all One Bee, Two Bee & Three Bee words.',
      words: schoolAll
    },
    school_one: {
      id: 'school_one',
      group: 'school',
      name: 'School Set — One Bee',
      shortName: 'School: One Bee',
      description: '2026–2027 School Study List — One Bee (Starter Level, 150 words).',
      words: schoolOne
    },
    school_two: {
      id: 'school_two',
      group: 'school',
      name: 'School Set — Two Bee',
      shortName: 'School: Two Bee',
      description: '2026–2027 School Study List — Two Bee (Intermediate Level, 150 words).',
      words: schoolTwo
    },
    school_three: {
      id: 'school_three',
      group: 'school',
      name: 'School Set — Three Bee',
      shortName: 'School: Three Bee',
      description: '2026–2027 School Study List — Three Bee (Challenge Level, 150 words).',
      words: schoolThree
    },

    // Global Set (Previous Grade 5 lists)
    global: {
      id: 'global',
      group: 'global',
      name: 'Global Set — All Grade 5 Words',
      shortName: 'Global (All)',
      description: 'Combined Global Grade 5 practice words (Scripps 5th Grade & VCA Grade 5, deduplicated).',
      words: globalAll
    },
    global_scripps: {
      id: 'global_scripps',
      group: 'global',
      name: 'Global Set — Scripps 5th Grade',
      shortName: 'Global: Scripps',
      description: 'Scripps National Spelling Bee — Two Bee Study Words for Fifth Grade (50 words).',
      words: globalScripps
    },
    global_vca: {
      id: 'global_vca',
      group: 'global',
      name: 'Global Set — VCA Grade 5',
      shortName: 'Global: VCA',
      description: 'VCA Grade 5 Spelling Bee List (540 unique words).',
      words: globalVca
    }
  };
})(window);
