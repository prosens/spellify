/**
 * Spellify Word Lists
 * Sources:
 * 1. Scripps National Spelling Bee — Two Bee Study Words for Fifth Grade (2020-2021)
 * 2. Grade 5 Spelling Bee List (VCA)
 */
(function (global) {
  'use strict';

  const SCRIPPS_FIFTH_GRADE = [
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

  const VCA_GRADE_5_RAW = [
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

  function dedupe(list) {
    const seen = new Set();
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const normalized = list[i].trim().toLowerCase();
      if (normalized && !seen.has(normalized)) {
        seen.add(normalized);
        out.push(normalized);
      }
    }
    return out;
  }

  const scrippsWords = dedupe(SCRIPPS_FIFTH_GRADE);
  const vcaWords = dedupe(VCA_GRADE_5_RAW);
  const allWords = dedupe(scrippsWords.concat(vcaWords));

  global.Spellify = global.Spellify || {};
  global.Spellify.WordLists = {
    all: {
      id: 'all',
      name: 'All Grade 5 Lists',
      shortName: 'All Lists',
      description: 'Combined Scripps & VCA Grade 5 Spelling Bee words (deduplicated)',
      words: allWords
    },
    scripps: {
      id: 'scripps',
      name: 'Scripps 5th Grade (Two Bee)',
      shortName: 'Scripps (50)',
      description: 'Scripps National Spelling Bee — Two Bee Study Words for Fifth Grade',
      words: scrippsWords
    },
    vca: {
      id: 'vca',
      name: 'VCA Grade 5 Spelling Bee',
      shortName: 'VCA List',
      description: 'Grade 5 Spelling Bee List (VCA)',
      words: vcaWords
    }
  };
})(window);
