/**
 * 365 Flower Garden — Real-Life Botanical Flower Generator
 * - Real multi-year dates (Dec 31, 2026 -> Jan 1, 2027)
 * - 12 Distinct Real-Life Flower Species with natural botanical geometry, sepals, and skies
 * - Special Milestones:
 *     • Jan 11: Nikita's Birthday
 *     • 17th of every month & Nov 17: First Talk Day (17th November)
 *     • Nov 21: The Day We Met (21st November)
 * - "Nikita I love you" appears delicately ONLY on the blooming flower itself.
 */

window.NikitaGardenData = (function () {
  'use strict';

  function createRng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Soft, pleasant, painterly garden palettes (sky + hill + real botanical flower colors)
  const PALETTES = [
    {
      name: 'Rose Garden',
      skyTop: '#161129',
      skyMid: '#311f45',
      skyHorizon: '#593356',
      hillFar: '#1c2433',
      hillMid: '#18332c',
      hillNear: '#102620',
      petalDark: '#8c1743',
      petalMid: '#e03e73',
      petalLight: '#ffa8c9',
      petalTip: '#fff0f6',
      vein: 'rgba(255, 224, 238, 0.34)',
      centerDark: '#8c4b14',
      centerLight: '#ffe082',
      stemDark: '#1c4d35',
      stemLight: '#58b37b',
      accent: '#ff7eb6',
      accent2: '#ffe299',
      glow: 'rgba(255, 130, 185, 0.32)'
    },
    {
      name: 'Sakura Dawn',
      skyTop: '#1a1530',
      skyMid: '#3a274f',
      skyHorizon: '#6e4568',
      hillFar: '#24233b',
      hillMid: '#1d3632',
      hillNear: '#132824',
      petalDark: '#c75b8c',
      petalMid: '#ff9ec9',
      petalLight: '#ffe0ef',
      petalTip: '#ffffff',
      vein: 'rgba(255, 255, 255, 0.42)',
      centerDark: '#b84b6e',
      centerLight: '#ffe89c',
      stemDark: '#23523b',
      stemLight: '#6cc48c',
      accent: '#ffa6d0',
      accent2: '#ffeb9e',
      glow: 'rgba(255, 174, 214, 0.34)'
    },
    {
      name: 'Peach Meadow',
      skyTop: '#1a1226',
      skyMid: '#3d243b',
      skyHorizon: '#734452',
      hillFar: '#262436',
      hillMid: '#1e382d',
      hillNear: '#132920',
      petalDark: '#c94c4c',
      petalMid: '#ff8a80',
      petalLight: '#ffd5c2',
      petalTip: '#fff6f0',
      vein: 'rgba(255, 240, 230, 0.36)',
      centerDark: '#9e471b',
      centerLight: '#ffe08a',
      stemDark: '#255739',
      stemLight: '#73c785',
      accent: '#ff9999',
      accent2: '#ffe0b5',
      glow: 'rgba(255, 150, 145, 0.34)'
    },
    {
      name: 'Lavender Dusk',
      skyTop: '#111026',
      skyMid: '#26204d',
      skyHorizon: '#4c3e78',
      hillFar: '#1b2038',
      hillMid: '#183033',
      hillNear: '#102326',
      petalDark: '#5746a8',
      petalMid: '#9886f2',
      petalLight: '#ddd6ff',
      petalTip: '#f7f5ff',
      vein: 'rgba(245, 242, 255, 0.36)',
      centerDark: '#5b4799',
      centerLight: '#fff0a6',
      stemDark: '#1b4f52',
      stemLight: '#5ec4ba',
      accent: '#a999ff',
      accent2: '#f0e6ff',
      glow: 'rgba(162, 145, 255, 0.34)'
    },
    {
      name: 'Golden Sunbeam',
      skyTop: '#171324',
      skyMid: '#38293b',
      skyHorizon: '#6e5047',
      hillFar: '#232630',
      hillMid: '#1e3826',
      hillNear: '#14291b',
      petalDark: '#cc6d0e',
      petalMid: '#ffae33',
      petalLight: '#ffe58f',
      petalTip: '#fffbe6',
      vein: 'rgba(255, 250, 220, 0.36)',
      centerDark: '#5e2c0c',
      centerLight: '#d9822b',
      stemDark: '#295922',
      stemLight: '#7ac767',
      accent: '#ffbe4d',
      accent2: '#fff0a8',
      glow: 'rgba(255, 190, 77, 0.34)'
    },
    {
      name: 'Crimson Velvet',
      skyTop: '#140c1c',
      skyMid: '#2e1633',
      skyHorizon: '#572542',
      hillFar: '#1f1e2e',
      hillMid: '#183029',
      hillNear: '#0f221d',
      petalDark: '#690c29',
      petalMid: '#c41d4e',
      petalLight: '#ff7098',
      petalTip: '#ffd9e4',
      vein: 'rgba(255, 210, 226, 0.30)',
      centerDark: '#5c0b24',
      centerLight: '#ffd97d',
      stemDark: '#1a4a33',
      stemLight: '#54b078',
      accent: '#ff5c8a',
      accent2: '#ffe082',
      glow: 'rgba(220, 48, 98, 0.34)'
    },
    {
      name: 'Bluebell Mist',
      skyTop: '#0d1429',
      skyMid: '#1b2d52',
      skyHorizon: '#35537a',
      hillFar: '#172638',
      hillMid: '#153336',
      hillNear: '#0e2426',
      petalDark: '#265ec7',
      petalMid: '#61baff',
      petalLight: '#d1eeff',
      petalTip: '#f5fbff',
      vein: 'rgba(235, 248, 255, 0.38)',
      centerDark: '#1d4c8c',
      centerLight: '#ffe885',
      stemDark: '#175249',
      stemLight: '#5bc9b4',
      accent: '#6ec4ff',
      accent2: '#ffeb99',
      glow: 'rgba(105, 195, 255, 0.32)'
    },
    {
      name: 'Orchid Twilight',
      skyTop: '#150e24',
      skyMid: '#301c4a',
      skyHorizon: '#5c326e',
      hillFar: '#212036',
      hillMid: '#1a332f',
      hillNear: '#112421',
      petalDark: '#7b26b8',
      petalMid: '#d678f5',
      petalLight: '#f6d6ff',
      petalTip: '#ffffff',
      vein: 'rgba(252, 238, 255, 0.36)',
      centerDark: '#6e1e8c',
      centerLight: '#ffe48a',
      stemDark: '#1c523e',
      stemLight: '#61c496',
      accent: '#de87ff',
      accent2: '#ffd9f2',
      glow: 'rgba(218, 125, 250, 0.34)'
    },
    {
      name: 'Ivory Magnolia',
      skyTop: '#131626',
      skyMid: '#282d47',
      skyHorizon: '#4c4e6b',
      hillFar: '#1e2633',
      hillMid: '#19332b',
      hillNear: '#11241e',
      petalDark: '#b89ca8',
      petalMid: '#f2e4e8',
      petalLight: '#fffaf5',
      petalTip: '#ffffff',
      vein: 'rgba(230, 200, 212, 0.38)',
      centerDark: '#a66d2e',
      centerLight: '#ffe594',
      stemDark: '#23523c',
      stemLight: '#6dc491',
      accent: '#f5dbe3',
      accent2: '#ffe699',
      glow: 'rgba(248, 232, 238, 0.28)'
    },
    {
      name: 'Coral Hibiscus',
      skyTop: '#1a101d',
      skyMid: '#3d1e33',
      skyHorizon: '#70384b',
      hillFar: '#242230',
      hillMid: '#1b362b',
      hillNear: '#12261e',
      petalDark: '#bf214b',
      petalMid: '#ff637d',
      petalLight: '#ffc2b8',
      petalTip: '#fff2ed',
      vein: 'rgba(255, 232, 224, 0.34)',
      centerDark: '#8f1537',
      centerLight: '#ffe17d',
      stemDark: '#1f5438',
      stemLight: '#68c488',
      accent: '#ff788e',
      accent2: '#ffdfb8',
      glow: 'rgba(255, 110, 134, 0.34)'
    }
  ];

  const BIRTHDAY_PALETTE = {
    name: 'Birthday Rose Gold',
    skyTop: '#1a0e29',
    skyMid: '#3d1b4d',
    skyHorizon: '#783b66',
    hillFar: '#252138',
    hillMid: '#1d3830',
    hillNear: '#122822',
    petalDark: '#c41d6c',
    petalMid: '#ff6eb4',
    petalLight: '#ffe4a8',
    petalTip: '#fffdf5',
    vein: 'rgba(255, 245, 215, 0.42)',
    centerDark: '#b86814',
    centerLight: '#ffe066',
    stemDark: '#1f593f',
    stemLight: '#75d69e',
    accent: '#ff7ac0',
    accent2: '#ffe17d',
    glow: 'rgba(255, 138, 200, 0.44)'
  };

  // 10 Truly Distinct Real-Life Botanical Flower Species!
  // Each species uses custom real-life cup/bloom layout, petal shape, calyx, & stamens
  const SPECIES = [
    {
      id: 'rose',
      name: 'Garden Rose',
      style: 'cupped-spiral',
      petalShape: 'rose',
      layers: [
        { count: 6, len: 1.05, wid: 0.72, tiltY: 0.78, openAngle: 1.0 },
        { count: 6, len: 0.86, wid: 0.65, tiltY: 0.72, openAngle: 0.82 },
        { count: 5, len: 0.64, wid: 0.54, tiltY: 0.68, openAngle: 0.62 },
        { count: 4, len: 0.42, wid: 0.42, tiltY: 0.64, openAngle: 0.42 }
      ],
      centerType: 'rosebud',
      centerRadius: 0.16,
      stamenCount: 0
    },
    {
      id: 'tulip',
      name: 'Garden Tulip',
      style: 'chalice',
      petalShape: 'tulip',
      layers: [
        { count: 3, len: 1.18, wid: 0.68, spreads: [-0.54, 0, 0.54] },
        { count: 3, len: 1.08, wid: 0.64, spreads: [-0.28, 0.28, 0] }
      ],
      centerType: 'glow',
      centerRadius: 0.12,
      stamenCount: 6
    },
    {
      id: 'lotus',
      name: 'Blooming Lotus',
      style: 'lotus-cup',
      petalShape: 'lotus',
      layers: [
        { count: 7, len: 1.12, wid: 0.46, spread: 1.28 },
        { count: 6, len: 0.96, wid: 0.42, spread: 0.94 },
        { count: 5, len: 0.78, wid: 0.36, spread: 0.56 }
      ],
      centerType: 'pod',
      centerRadius: 0.20,
      stamenCount: 14
    },
    {
      id: 'sakura',
      name: 'Cherry Blossom',
      style: 'open-bloom',
      petalShape: 'sakura',
      layers: [
        { count: 5, len: 1.12, wid: 0.68, tiltY: 0.88 }
      ],
      centerType: 'stamens',
      centerRadius: 0.14,
      stamenCount: 22
    },
    {
      id: 'peony',
      name: 'Fluffy Peony',
      style: 'cupped-spiral',
      petalShape: 'peony',
      layers: [
        { count: 8, len: 1.08, wid: 0.62, tiltY: 0.80 },
        { count: 8, len: 0.88, wid: 0.56, tiltY: 0.75 },
        { count: 7, len: 0.68, wid: 0.48, tiltY: 0.70 },
        { count: 5, len: 0.48, wid: 0.38, tiltY: 0.66 }
      ],
      centerType: 'stamens',
      centerRadius: 0.17,
      stamenCount: 18
    },
    {
      id: 'lily',
      name: 'Stargazer Lily',
      style: 'open-bloom',
      petalShape: 'lily',
      layers: [
        { count: 3, len: 1.22, wid: 0.44, tiltY: 0.86, offset: 0 },
        { count: 3, len: 1.12, wid: 0.40, tiltY: 0.86, offset: Math.PI / 3 }
      ],
      centerType: 'lily-stamens',
      centerRadius: 0.12,
      stamenCount: 6
    },
    {
      id: 'sunflower',
      name: 'Sunlit Daisy',
      style: 'open-bloom',
      petalShape: 'sunflower',
      layers: [
        { count: 14, len: 1.12, wid: 0.26, tiltY: 0.86, offset: 0 },
        { count: 14, len: 0.96, wid: 0.24, tiltY: 0.86, offset: Math.PI / 14 }
      ],
      centerType: 'disc',
      centerRadius: 0.30,
      stamenCount: 0
    },
    {
      id: 'hibiscus',
      name: 'Tropical Hibiscus',
      style: 'open-bloom',
      petalShape: 'hibiscus',
      layers: [
        { count: 5, len: 1.16, wid: 0.80, tiltY: 0.88 }
      ],
      centerType: 'hibiscus-pistil',
      centerRadius: 0.14,
      stamenCount: 16
    },
    {
      id: 'magnolia',
      name: 'Silk Magnolia',
      style: 'lotus-cup',
      petalShape: 'magnolia',
      layers: [
        { count: 5, len: 1.16, wid: 0.56, spread: 1.18 },
        { count: 4, len: 0.94, wid: 0.50, spread: 0.68 }
      ],
      centerType: 'stamens',
      centerRadius: 0.14,
      stamenCount: 12
    },
    {
      id: 'camellia',
      name: 'Velvet Camellia',
      style: 'cupped-spiral',
      petalShape: 'rose',
      layers: [
        { count: 8, len: 1.06, wid: 0.56, tiltY: 0.84 },
        { count: 8, len: 0.84, wid: 0.50, tiltY: 0.80 },
        { count: 6, len: 0.60, wid: 0.42, tiltY: 0.76 }
      ],
      centerType: 'stamens',
      centerRadius: 0.15,
      stamenCount: 16
    }
  ];

  const POETIC_PREFIXES = [
    'Morning', 'Velvet', 'Softest', 'Blushing', 'Starlight', 'Tender',
    'Dewy', 'Serene', 'Golden', 'Dreaming', 'Sweet', 'Radiant',
    'Gentle', 'Luminous', 'Blooming', 'Graceful', 'Peaceful', 'Purest'
  ];

  // 64 Warm, Comforting Daily Notes to Make Her Feel Better Every Day
  const COMFORT_NOTES = [
    'Take a deep, gentle breath today, Nikita. You don’t have to carry everything at once — you are doing so much better than you think.',
    'Whenever the world feels a little too loud, come back to this quiet garden and remember: you are deeply loved, safe, and cherished.',
    'You have survived 100% of your hardest days, and you still carry the softest heart. I am endlessly proud of you.',
    'Just a gentle reminder today: drop your shoulders, drink some water, eat something yummy, and be kind to yourself.',
    'Even on days when you feel tired or quiet, you are still the brightest, most adorable part of my world.',
    'You don’t need to be perfect to be worthy of love, rest, and peace. You are already more than enough, just as you are.',
    'If today feels heavy, let this fresh bloom hold a little warmth for you. Lighter, calmer hours are already on their way.',
    'Your smile has a way of turning ordinary days into something unforgettable. I hope something makes you smile softly today.',
    'It is completely okay to slow down and rest. Real flowers don’t bloom in a rush, and neither do you.',
    'No matter what went wrong yesterday, today is a brand new flower opening just for you. Start softly.',
    'In case nobody told you yet today: you matter so much, your feelings are valid, and I am always in your corner.',
    'When your mind feels crowded with worries, remember you are never walking through any of it alone.',
    'You bring so much warmth into the lives around you without even trying. Today, let some of that warmth come back to you.',
    'Some days are for conquering big dreams, and some days are just for resting, dancing a little, and breathing. Both are brave.',
    'Every small step you take counts. Even getting through a quiet, tiring day is a real victory.',
    'May today be gentle with your heart, soft on your mind, and full of little moments that make you feel at peace.',
    'You are allowed to pause, let go of what drains you, and choose your own calm today.',
    'Whenever you doubt how special you are, look at this garden blooming quietly just to remind you how loved you are.',
    'Your kindness, your strength, and your joyful spirit make you one in a billion. Never shrink yourself for anyone.',
    'Close your eyes for five seconds and breathe in peace. Whatever is stressing you right now will pass, and you will still shine.',
    'You deserve the same patience, care, and tenderness that you so freely give to everyone else.',
    'Even when skies look grey, the light never disappears — it’s just resting behind the clouds, waiting to shine on you again.',
    'I hope today brings you a quiet moment where everything feels lighter and your heart feels completely at ease.',
    'You don’t have to have everything figured out today. Just take this hour gently, one breath at a time.',
    'Every single day I’m grateful that you exist in this world. You make life softer, warmer, and infinitely better.',
    'If your heart feels a little tired today, wrap yourself in comfort and treat yourself to your favorite food. You’ve earned it.',
    'Nothing about today can take away your worth or your glow. You are stronger than any passing storm.',
    'Here is your daily hug in the shape of a fresh flower. Whenever you need comfort, open this garden and feel cared for.',
    'You are not behind, you are not failing, and you are not too much. You are growing at your own beautiful pace.',
    'Let go of the tiny mistakes from yesterday. Today is fresh and soft, and it belongs completely to you.',
    'Your laugh is one of the sweetest sounds in the world. I hope today gives you at least three reasons to laugh out loud.',
    'On days when you feel small, remember how huge your heart is and how deeply you are treasured.',
    'Be gentle with yourself today — you are learning, healing, and glowing all at the same time.',
    'Whenever overthinking tries to steal your peace, come back here and breathe — everything is going to be okay.',
    'You deserve mornings that feel peaceful, afternoons that feel light, and nights that let you sleep without a single worry.',
    'There is no rush. Good things take time, and so many beautiful travels, laughs, and successes are still ahead of you.',
    'Even on your quietest days, your presence makes the world a noticeably kinder place.',
    'If today asked too much of you, put the weight down right now. You did enough. Now it’s time to breathe.',
    'You have a rare, genuine beauty that starts from the inside and lights up everything around you.',
    'Whatever is weighing on your chest today, I hope it melts away a little more with every breath you take.',
    'You are worthy of soft mornings, gentle love, loyal people, and dreams that actually come true.',
    'Don’t forget how far you’ve already come. The version of you from a year ago would be so proud of you today.',
    'Here’s a quiet promise for today: no matter the season, no matter the mood, someone is always cheering for you.',
    'Take a break from trying to fix everything. Put on a favorite song, sway a little, and let yourself feel light.',
    'You are allowed to have bad days and still be an amazing, lovable, extraordinary person.',
    'May something unexpectedly sweet happen to you today — even if it’s just a calm breeze and a peaceful mind.',
    'Your heart is precious; protect your peace today and don’t let small worries steal your joy.',
    'Every flower in this garden blooms as a quiet reminder that your happiness and success matter endlessly.',
    'You don’t have to pretend to be strong all the time. It’s okay to feel soft, to rest, and to let yourself be comforted.',
    'Right here, right now, you are safe. Breathe in slowly, breathe out the stress, and let your shoulders relax.',
    'Thank you for being you — real, warm, wonderful, and completely irreplaceable.',
    'Even when things feel uncertain, trust that you will land somewhere gentle, bright, and joyful.',
    'You deserve to feel proud of yourself today, not just for big achievements, but for your pure heart.',
    'If you’re feeling overwhelmed, pick just one tiny thing to do, and let the rest wait. You’ve got this.',
    'My favorite thing about any day is knowing you’re in it. Keep shining at your own soft pace.',
    'Let today be lighter than yesterday. You deserve ease, laughter, good food, and genuine peace.',
    'No storm lasts forever, and no heavy feeling stays permanent. Brighter, calmer days are always blooming ahead.',
    'You are deeply appreciated — not for what you do for others, but simply for who you are.',
    'Whenever you need a reminder of your worth, open this garden and watch a fresh bloom open just for you.',
    'May your favorite drink be warm, your thoughts be calm, and your heart feel completely full today.',
    'You are doing better than your inner critic tells you. Quiet that voice and listen to kindness instead.',
    'Softness is not weakness — your gentle heart is one of the rarest strengths in the world.',
    'End today knowing you tried, you cared, and you are deeply appreciated more than words can hold.',
    'Every single day of the year, a new flower opens quietly here just to brighten your day.'
  ];

  const MONTHLY_17TH_NOTES = [
    'Happy 17th! Every month on the 17th brings me right back to 17th November — the day we first talked ever, when my favorite story began.',
    'It’s the 17th again — our little monthly reminder of 17th November, the sweetest first conversation that quietly changed everything for me.',
    'Another 17th, and I’m still just as grateful for 17th November — the day we first talked ever and you walked into my life.',
    'Every 17th belongs to our very first talk on 17th November. Thank you for replying, for smiling, and for being you.'
  ];

  const MONTHLY_21ST_NOTES = [
    'Happy 21st! Every month on the 21st reminds me of 21st November — the unforgettable day we first met, when everything felt warmer the second I saw you.',
    'It’s the 21st again — our sweet monthly reminder of 21st November, the day we first met in person and my favorite memory was made.',
    'Another 21st, and I still smile thinking about 21st November — the very first time we met. Holding onto that feeling forever.',
    'Every 21st belongs to 21st November — the day we first met. Thank you for making that day one I will cherish for a lifetime.'
  ];

  function isLeapYear(year) {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  }

  function getDayOfYear(date) {
    const start = new Date(date.getFullYear(), 0, 0);
    const diff = date - start + (start.getTimezoneOffset() - date.getTimezoneOffset()) * 60000;
    return Math.floor(diff / 86400000);
  }

  function getTotalDaysInYear(year) {
    return isLeapYear(year) ? 366 : 365;
  }

  function getSpecialDayInfo(date) {
    const m = date.getMonth(); // 0 = Jan, 10 = Nov
    const d = date.getDate();

    if (m === 0 && d === 11) {
      return {
        type: 'birthday',
        tag: '🎂 Happy Birthday',
        calBadge: '🎂 BDAY',
        title: 'Happy Birthday, Nikita ✨',
        note: 'Happy Birthday, Nikita! I always wish you the happiest, most wildly successful life — filled with endless travelling to dream places, dancing your heart out freely, and enjoying every delicious foodie adventure. You deserve all the magic in this world!'
      };
    }
    if (m === 10 && d === 17) {
      return {
        type: 'first-talk-anniversary',
        tag: '💫 Nov 17 · First Talk',
        calBadge: '💫 TALK',
        title: 'The Day We First Talked',
        note: '17th November — the very first day we ever talked! I still smile thinking about how one conversation turned into my favorite part of every single day. Forever grateful for this date.'
      };
    }
    if (m === 10 && d === 21) {
      return {
        type: 'met-anniversary',
        tag: '🌹 Nov 21 · Day We Met',
        calBadge: '🌹 MET',
        title: 'The Day We First Met',
        note: '21st November — the unforgettable day we finally met! Seeing you in person made the whole world feel warmer and brighter. Holding onto that memory forever.'
      };
    }
    if (d === 17) {
      return {
        type: 'monthly-17th',
        tag: '✨ 17th · First Talk Day',
        calBadge: '✨ 17TH',
        title: 'Our 17th First-Talk Bloom',
        note: MONTHLY_17TH_NOTES[m % MONTHLY_17TH_NOTES.length]
      };
    }
    if (d === 21) {
      return {
        type: 'monthly-21st',
        tag: '🌹 21st · First Met Day',
        calBadge: '🌹 21ST',
        title: 'Our 21st First-Met Bloom',
        note: MONTHLY_21ST_NOTES[m % MONTHLY_21ST_NOTES.length]
      };
    }
    return null;
  }

  function getFlowerForDate(dateObj) {
    const cleanDate = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
    const year = cleanDate.getFullYear();
    const dayOfYear = getDayOfYear(cleanDate);
    const totalDays = getTotalDaysInYear(year);
    const special = getSpecialDayInfo(cleanDate);

    const seed = ((dayOfYear * 2654435761) ^ (year * 40503) ^ 0x9e3779b9) >>> 0;
    const rng = createRng(seed);

    let speciesIdx = (dayOfYear * 3 + Math.floor(rng() * 3)) % SPECIES.length;
    let paletteIdx = (dayOfYear * 7 + Math.floor(rng() * 4)) % PALETTES.length;
    let species = SPECIES[speciesIdx];
    let palette = PALETTES[paletteIdx];

    if (special) {
      if (special.type === 'birthday') {
        species = SPECIES[4]; // Lush Fluffy Peony for her Birthday!
        palette = BIRTHDAY_PALETTE;
      } else if (special.type === 'met-anniversary') {
        species = SPECIES[0]; // Velvet Garden Rose for Nov 21
        palette = PALETTES[0];
      } else if (special.type === 'first-talk-anniversary') {
        species = SPECIES[3]; // Cherry Blossom for Nov 17
        palette = PALETTES[1];
      } else if (special.type === 'monthly-17th') {
        palette = PALETTES[(cleanDate.getMonth() * 3) % PALETTES.length];
      } else if (special.type === 'monthly-21st') {
        species = SPECIES[0]; // Romantic Garden Rose on every 21st!
        palette = PALETTES[(cleanDate.getMonth() * 2) % PALETTES.length];
      }
    }

    const prefix = POETIC_PREFIXES[(dayOfYear * 5 + Math.floor(rng() * 5)) % POETIC_PREFIXES.length];
    const title = special ? special.title : `${prefix} ${species.name}`;
    const note = special ? special.note : COMFORT_NOTES[(dayOfYear - 1) % COMFORT_NOTES.length];

    return {
      dateObj: cleanDate,
      year,
      month: cleanDate.getMonth(),
      day: cleanDate.getDate(),
      dayOfYear,
      totalDays,
      seed,
      special,
      title,
      speciesName: species.name,
      species,
      note,
      palette,
      globalScale: special && special.type === 'birthday' ? 1.12 : (0.96 + rng() * 0.10),
      stemBend: (rng() - 0.5) * 0.42,
      rotationOffset: rng() * Math.PI * 2
    };
  }

  const CLICK_LOVE_WORDS = [
    'my lovely vampire',
    'my rashmalai',
    'i love you baby',
    '♥',
    'my lovely vampire ♥',
    'my rashmalai ♥',
    'i love you baby ♥',
    'madam ji ♥',
    'Nikita ♥'
  ];

  /**
   * 24-Hour Time-of-Day Sky & Valley of Flowers Atmosphere
   *   05:00 - 07:59 : Dawn / Sunrise
   *   08:00 - 15:59 : Morning / Sunny Day
   *   16:00 - 19:29 : Evening / Golden Sunset
   *   19:30 - 20:59 : Twilight / Dusk
   *   21:00 - 04:59 : Starry Night
   */
  const TIME_THEMES = {
    dawn: {
      id: 'dawn',
      label: 'Dawn',
      icon: '🌅',
      bodyClass: 'sky-sunset',
      skyTop: '#2c2552',
      skyMid: '#7d4c7a',
      skyLow: '#e89588',
      skyHorizon: '#ffd9b0',
      mountainFar: '#4c3e6b',
      mountainMid: '#373b5c',
      valleyFar: '#2c4f44',
      valleyMid: '#235940',
      valleyNear: '#17402e',
      streamColor: 'rgba(255, 224, 194, 0.52)',
      cloudColor: 'rgba(255, 222, 212, 0.45)',
      celestial: 'sunrise',
      sunPos: { x: 0.76, y: 0.48 },
      starsAlpha: 0.22,
      firefliesAlpha: 0.25,
      butterfliesAlpha: 0.65,
      birdsAlpha: 0.6,
      sunbeamsAlpha: 0.16,
      gardenBrightness: 0.85
    },
    day: {
      id: 'day',
      label: 'Morning Sun',
      icon: '☀️',
      bodyClass: 'sky-daytime',
      skyTop: '#2b7de0',
      skyMid: '#68b6f8',
      skyLow: '#b5e3ff',
      skyHorizon: '#eaf7ff',
      mountainFar: '#6e99c9',
      mountainMid: '#4f859e',
      valleyFar: '#478f5c',
      valleyMid: '#357d49',
      valleyNear: '#215c34',
      streamColor: 'rgba(186, 234, 255, 0.68)',
      cloudColor: 'rgba(255, 255, 255, 0.72)',
      celestial: 'sun',
      sunPos: { x: 0.80, y: 0.19 },
      starsAlpha: 0,
      firefliesAlpha: 0,
      butterfliesAlpha: 1.0,
      birdsAlpha: 0.75,
      sunbeamsAlpha: 0.24,
      gardenBrightness: 1.0
    },
    sunset: {
      id: 'sunset',
      label: 'Sunset',
      icon: '🌇',
      bodyClass: 'sky-sunset',
      skyTop: '#221747',
      skyMid: '#782d5e',
      skyLow: '#e06458',
      skyHorizon: '#ffbe6b',
      mountainFar: '#4d2b4f',
      mountainMid: '#362340',
      valleyFar: '#2b4238',
      valleyMid: '#213d2f',
      valleyNear: '#152b21',
      streamColor: 'rgba(255, 198, 128, 0.60)',
      cloudColor: 'rgba(255, 186, 146, 0.54)',
      celestial: 'sunset',
      sunPos: { x: 0.77, y: 0.45 },
      starsAlpha: 0.26,
      firefliesAlpha: 0.35,
      butterfliesAlpha: 0.55,
      birdsAlpha: 0.9,
      sunbeamsAlpha: 0.22,
      gardenBrightness: 0.82
    },
    twilight: {
      id: 'twilight',
      label: 'Twilight',
      icon: '🌆',
      bodyClass: '',
      skyTop: '#11102b',
      skyMid: '#2f2054',
      skyLow: '#6e3768',
      skyHorizon: '#ad5874',
      mountainFar: '#282247',
      mountainMid: '#1f2640',
      valleyFar: '#1a3630',
      valleyMid: '#142e27',
      valleyNear: '#0d211b',
      streamColor: 'rgba(222, 186, 232, 0.36)',
      cloudColor: 'rgba(186, 134, 186, 0.28)',
      celestial: 'moon',
      sunPos: { x: 0.82, y: 0.20 },
      starsAlpha: 0.65,
      firefliesAlpha: 0.78,
      butterfliesAlpha: 0.1,
      birdsAlpha: 0.25,
      sunbeamsAlpha: 0,
      gardenBrightness: 0.65
    },
    night: {
      id: 'night',
      label: 'Starry Night',
      icon: '🌙',
      bodyClass: '',
      skyTop: '#070a1a',
      skyMid: '#121836',
      skyLow: '#1f254f',
      skyHorizon: '#2f3363',
      mountainFar: '#161d38',
      mountainMid: '#122133',
      valleyFar: '#112926',
      valleyMid: '#0d241f',
      valleyNear: '#081a16',
      streamColor: 'rgba(186, 212, 255, 0.32)',
      cloudColor: 'rgba(130, 148, 200, 0.14)',
      celestial: 'moon',
      sunPos: { x: 0.83, y: 0.17 },
      starsAlpha: 1.0,
      firefliesAlpha: 1.0,
      butterfliesAlpha: 0,
      birdsAlpha: 0,
      sunbeamsAlpha: 0,
      gardenBrightness: 0.58
    }
  };

  function getTimeThemeForHour(hourFloat) {
    if (hourFloat >= 5 && hourFloat < 8) return TIME_THEMES.dawn;
    if (hourFloat >= 8 && hourFloat < 16) return TIME_THEMES.day;
    if (hourFloat >= 16 && hourFloat < 19.5) return TIME_THEMES.sunset;
    if (hourFloat >= 19.5 && hourFloat < 21) return TIME_THEMES.twilight;
    return TIME_THEMES.night;
  }

  return {
    CLICK_LOVE_WORDS,
    TIME_THEMES,
    getTimeThemeForHour,
    PALETTES,
    SPECIES,
    COMFORT_NOTES,
    createRng,
    getDayOfYear,
    getTotalDaysInYear,
    getSpecialDayInfo,
    getFlowerForDate
  };
})();
