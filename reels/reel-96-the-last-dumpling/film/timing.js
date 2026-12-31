// The film's one clock: the picture and the sound both read it (sound.py parses the JSON).
// cut: the first frame of every shot, 30 a second. lines: who speaks, in which shot, how far into it, and the syllables:
//   [starts at, lasts, letters written by its end, pitch (midi), loudness, where the pitch slides to]
// ev: the moments picture and sound share: [shot, seconds into it]
window.TIMING = {
 "cut": {
  "slap": 0,
  "ill": 29,
  "paid": 47,
  "did": 70,
  "soup": 90,
  "dumpling": 117,
  "wall": 138,
  "kick": 157,
  "back": 166,
  "better": 190,
  "wham": 238,
  "bathroom": 250,
  "wedding": 291,
  "ceiling": 343,
  "roof": 360,
  "high": 399,
  "leap": 423,
  "beep": 447,
  "thinking": 463,
  "declined1": 489,
  "declined2": 513,
  "sock": 546,
  "march": 573,
  "still": 663,
  "howmuch": 714,
  "lastweek": 753,
  "whopaid": 801,
  "marchpaid": 852,
  "why": 909,
  "hand": 936,
  "soaked": 990,
  "never": 1020,
  "no": 1092,
  "well": 1152,
  "decide": 1188,
  "belt": 1233,
  "three": 1263,
  "end": 1290
 },
 "lines": {
  "ill": {
   "who": "T",
   "shot": "ill",
   "at": 0.1,
   "text": [ "I'LL GET IT."],
   "syl": [ [  0,  0.12,  4,  76,  0.75,  76 ], [  0.15,  0.11,  8,  79,  0.8,  79 ], [  0.28,  0.2,  12,  74,  0.75,  73 ]]
  },
  "paid": {
   "who": "R",
   "shot": "paid",
   "at": 0.11,
   "text": [ "YOU PAID", "LAST WEEK!"],
   "syl": [ [  0,  0.11,  3,  50,  0.75,  50 ], [  0.14,  0.13,  8,  53,  0.85,  53 ], [  0.3,  0.13,  13,  50,  0.8,  50 ], [  0.45,  0.24,  18,  57,  0.95,  59 ]]
  },
  "noyou": {
   "who": "T",
   "shot": "did",
   "at": 0.015,
   "text": [ "NO, YOU"],
   "syl": [ [  0,  0.09,  3,  79,  0.85,  79 ], [  0.095,  0.09,  7,  81,  1,  81 ]]
  },
  "did": {
   "who": "T",
   "shot": "did",
   "at": 0.233,
   "text": [ "DID!"],
   "syl": [ [  0,  0.34,  4,  86,  1,  84 ]]
  },
  "back": {
   "who": "T",
   "shot": "back",
   "at": 0.2,
   "text": [ "MY BACK."],
   "syl": [ [  0,  0.15,  3,  81,  0.35,  80 ], [  0.2,  0.36,  8,  79,  0.4,  74 ]]
  },
  "better1": {
   "who": "R",
   "shot": "better",
   "at": 0.72,
   "text": [ "BETTER?"],
   "syl": [ [  0,  0.11,  3,  48,  0.7,  48 ], [  0.14,  0.24,  7,  52,  0.8,  57 ]]
  },
  "better2": {
   "who": "T",
   "shot": "better",
   "at": 1.1,
   "text": [ "BETTER."],
   "syl": [ [  0,  0.13,  3,  76,  0.6,  76 ], [  0.16,  0.32,  7,  74,  0.55,  69 ]]
  },
  "bath": {
   "who": "R",
   "shot": "bathroom",
   "at": 0.1,
   "text": [ "JUST GOING", "TO THE BATHROOM."],
   "syl": [ [  0,  0.1,  4,  55,  0.6,  55 ], [  0.12,  0.1,  7,  57,  0.6,  57 ], [  0.23,  0.09,  10,  55,  0.55,  55 ], [  0.36,  0.08,  12,  52,  0.5,  52 ], [  0.45,  0.08,  15,  52,  0.5,  52 ], [  0.55,  0.13,  20,  57,  0.65,  57 ], [  0.7,  0.2,  26,  50,  0.6,  50 ]]
  },
  "wed1": {
   "who": "T",
   "shot": "wedding",
   "at": 0.26,
   "text": [ "YOU DID THAT AT MY"],
   "syl": [ [  0,  0.11,  3,  69,  0.45,  69 ], [  0.14,  0.15,  7,  71,  0.55,  71 ], [  0.32,  0.15,  12,  72,  0.6,  72 ], [  0.5,  0.08,  15,  74,  0.65,  74 ], [  0.59,  0.12,  18,  76,  0.75,  77 ]]
  },
  "wed2": {
   "who": "T",
   "shot": "wedding",
   "at": 0.98,
   "text": [ "WEDDING!"],
   "syl": [ [  0,  0.2,  4,  83,  1,  83 ], [  0.22,  0.46,  8,  88,  1,  91 ]]
  },
  "since": {
   "who": "T",
   "shot": "march",
   "at": 0.24,
   "text": [ "SINCE WHEN?"],
   "syl": [ [  0,  0.2,  5,  64,  0.4,  63 ], [  0.24,  0.34,  11,  62,  0.4,  65 ]]
  },
  "march1": {
   "who": "R",
   "shot": "march",
   "at": 1.08,
   "text": [ "MARCH."],
   "syl": [ [  0,  0.5,  6,  50,  0.55,  47 ]]
  },
  "you": {
   "who": "R",
   "shot": "march",
   "at": 1.92,
   "text": [ "YOU?"],
   "syl": [ [  0,  0.32,  4,  52,  0.45,  57 ]]
  },
  "march2": {
   "who": "T",
   "shot": "march",
   "at": 2.42,
   "text": [ "MARCH."],
   "syl": [ [  0,  0.52,  6,  65,  0.45,  61 ]]
  },
  "how": {
   "who": "T",
   "shot": "howmuch",
   "at": 0.12,
   "text": [ "HOW MUCH IS IT,", "ANYWAY?"],
   "syl": [ [  0,  0.1,  3,  69,  0.5,  69 ], [  0.12,  0.11,  8,  72,  0.55,  72 ], [  0.25,  0.08,  11,  71,  0.45,  71 ], [  0.34,  0.12,  15,  71,  0.5,  71 ], [  0.52,  0.1,  17,  74,  0.55,  74 ], [  0.63,  0.09,  19,  71,  0.5,  71 ], [  0.74,  0.2,  22,  67,  0.5,  69 ]]
  },
  "lw": {
   "who": "T",
   "shot": "whopaid",
   "at": 0.12,
   "text": [ "YOU PAID LAST WEEK."],
   "syl": [ [  0,  0.12,  3,  62,  0.4,  62 ], [  0.15,  0.14,  8,  65,  0.45,  65 ], [  0.32,  0.14,  13,  62,  0.4,  62 ], [  0.48,  0.28,  19,  67,  0.45,  66 ]]
  },
  "ithought": {
   "who": "R",
   "shot": "whopaid",
   "at": 0.92,
   "text": [ "I THOUGHT YOU DID."],
   "syl": [ [  0,  0.1,  1,  45,  0.4,  45 ], [  0.13,  0.16,  9,  48,  0.45,  48 ], [  0.32,  0.12,  13,  50,  0.54,  50 ], [  0.46,  0.34,  18,  52,  0.45,  48 ]]
  },
  "no1": {
   "who": "T",
   "shot": "no",
   "at": 0.7,
   "text": [ "NO."],
   "syl": [ [  0,  0.32,  3,  72,  0.7,  70 ]]
  },
  "no2": {
   "who": "R",
   "shot": "no",
   "at": 1.22,
   "text": [ "NO, NO, NO."],
   "syl": [ [  0,  0.15,  4,  45,  0.65,  45 ], [  0.2,  0.15,  8,  47,  0.75,  47 ], [  0.4,  0.3,  11,  50,  0.85,  48 ]]
  },
  "well": {
   "who": "B",
   "shot": "well",
   "at": 0.05,
   "text": [ "WE'LL", "GET IT."],
   "syl": [ [  0,  0.17,  5,  76,  0.95,  76 ], [  0.2,  0.12,  8,  79,  0.95,  79 ], [  0.34,  0.24,  12,  74,  1,  74 ]],
   "cello": [ 52, 55, 50]
  }
 },
 "ev": {
  "slap": [
   "slap",
   0
  ],
  "bowls": [
   "slap",
   0.2
  ],
  "tug1": [
   "slap",
   0.62
  ],
  "tug2": [
   "slap",
   0.8
  ],
  "crack": [
   "did",
   0.233
  ],
  "fwup": [
   "soup",
   0.05
  ],
  "splash": [
   "soup",
   0.2
  ],
  "plop": [
   "dumpling",
   0.13
  ],
  "cap": [
   "dumpling",
   0.5
  ],
  "step1": [
   "wall",
   0.1
  ],
  "step2": [
   "wall",
   0.2
  ],
  "step3": [
   "wall",
   0.3
  ],
  "step4": [
   "wall",
   0.4
  ],
  "step5": [
   "wall",
   0.5
  ],
  "jump": [
   "wall",
   0.56
  ],
  "whoosh": [
   "kick",
   0.0
  ],
  "stop": [
   "back",
   0
  ],
  "zap": [
   "back",
   0.06
  ],
  "catch": [
   "better",
   0.13
  ],
  "bone": [
   "better",
   0.5
  ],
  "wham": [
   "wham",
   0.066
  ],
  "shoe": [
   "wham",
   0.066
  ],
  "zip": [
   "bathroom",
   1.17
  ],
  "ceiling": [
   "ceiling",
   0.1
  ],
  "card1": [
   "roof",
   0.1
  ],
  "card2": [
   "roof",
   0.27
  ],
  "hatch": [
   "roof",
   0.55
  ],
  "arm": [
   "high",
   0.1
  ],
  "leap": [
   "leap",
   0.1
  ],
  "hit": [
   "beep",
   0
  ],
  "beep": [
   "beep",
   0.17
  ],
  "brush": [
   "thinking",
   0
  ],
  "drum1": [
   "declined1",
   0
  ],
  "drum2": [
   "declined2",
   0
  ],
  "toe": [
   "sock",
   0.45
  ],
  "capoff": [
   "still",
   0.25
  ],
  "snort": [
   "still",
   0.83
  ],
  "open": [
   "howmuch",
   0.8
  ],
  "lift": [
   "lastweek",
   0.72
  ],
  "paid": [
   "lastweek",
   0.92
  ],
  "pages": [
   "marchpaid",
   0.05
  ],
  "stoppages": [
   "marchpaid",
   1.05
  ],
  "hand": [
   "hand",
   0.1
  ],
  "rain": [
   "soaked",
   0
  ],
  "page": [
   "never",
   0
  ],
  "coins": [
   "well",
   0.52
  ],
  "clack": [
   "decide",
   0.62
  ],
  "roll1": ["decide", 0.98],
  "roll2": ["decide", 1.19],
  "pull": [
   "belt",
   0.2
  ],
  "knot": [
   "belt",
   0.55
  ],
  "gong": [
   "belt",
   0.55
  ],
  "slap3": [
   "three",
   0.066
  ]
 }
};
