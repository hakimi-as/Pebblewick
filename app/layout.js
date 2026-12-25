const LAYOUT = {
  "format": 1,
  "coordinates": "1920x1080, top left, +y down. Feet anchor on ground. Angles in degrees.",
  "size": [
    1920,
    1080
  ],
  "backgrounds": [
    "world/day.png",
    "world/night.png"
  ],
  "streets": {
    "upper": [
      [
        64,
        458
      ],
      [
        1730,
        458
      ]
    ],
    "lower": [
      [
        60,
        838
      ],
      [
        1570,
        838
      ]
    ],
    "pier": [
      [
        1570,
        838
      ],
      [
        1590,
        820
      ],
      [
        1870,
        820
      ]
    ]
  },
  "stairs": {
    "polyline": [
      [
        964,
        458
      ],
      [
        1063,
        513
      ],
      [
        937,
        609
      ],
      [
        904,
        670
      ],
      [
        897,
        838
      ]
    ],
    "mask": "world/bakery-{day|night}.png",
    "topLeft": [
      900,
      550
    ],
    "hideAfter": [
      937,
      609
    ],
    "emerge": [
      897,
      838
    ],
    "note": "Animate to the bakery roof edge then hide while walking behind the building. Mask behind stairs only. Restore actor on quay at the inn side of bakery. Reverse uphill."
  },
  "residents": {
    "frame": [
      96,
      96
    ],
    "feet": [
      48,
      93
    ],
    "drawSize": [
      88,
      88
    ],
    "source": "actors/all.png",
    "idle": 1,
    "walk": [
      0,
      1,
      2,
      3
    ],
    "fps": 6,
    "mirrorForLeft": true,
    "list": [
      {
        "id": "odo",
        "row": 0,
        "sheet": "actors/odo.png",
        "portrait": "portraits/odo.png",
        "home": [
          203,
          458
        ]
      },
      {
        "id": "fenn",
        "row": 1,
        "sheet": "actors/fenn.png",
        "portrait": "portraits/fenn.png",
        "home": [
          1038,
          838
        ]
      },
      {
        "id": "mira",
        "row": 2,
        "sheet": "actors/mira.png",
        "portrait": "portraits/mira.png",
        "home": [
          1550,
          838
        ]
      },
      {
        "id": "bram",
        "row": 3,
        "sheet": "actors/bram.png",
        "portrait": "portraits/bram.png",
        "home": [
          195,
          838
        ]
      },
      {
        "id": "tilda",
        "row": 4,
        "sheet": "actors/tilda.png",
        "portrait": "portraits/tilda.png",
        "home": [
          648,
          838
        ]
      },
      {
        "id": "pim",
        "row": 5,
        "sheet": "actors/pim.png",
        "portrait": "portraits/pim.png",
        "home": [
          1602,
          458
        ]
      },
      {
        "id": "agnes",
        "row": 6,
        "sheet": "actors/agnes.png",
        "portrait": "portraits/agnes.png",
        "home": [
          1261,
          458
        ]
      },
      {
        "id": "quill",
        "row": 7,
        "sheet": "actors/quill.png",
        "portrait": "portraits/quill.png",
        "home": [
          763,
          458
        ]
      },
      {
        "id": "sorrel",
        "row": 8,
        "sheet": "actors/sorrel.png",
        "portrait": "portraits/sorrel.png",
        "home": [
          519,
          458
        ]
      },
      {
        "id": "wick",
        "row": 9,
        "sheet": "actors/wick.png",
        "portrait": "portraits/wick.png",
        "home": [
          1720,
          458
        ]
      }
    ]
  },
  "goose": {
    "sheet": "actors/goose.png",
    "frame": [
      64,
      64
    ],
    "feet": [
      32,
      61
    ],
    "drawSize": [
      44,
      44
    ],
    "idle": 1,
    "walk": [
      0,
      1,
      2,
      1
    ],
    "fps": 6,
    "mirrorForLeft": true,
    "instances": [
      {
        "id": "prize",
        "feet": [
          160,
          458
        ]
      },
      {
        "id": "g2",
        "feet": [
          110,
          458
        ]
      },
      {
        "id": "g3",
        "feet": [
          260,
          458
        ]
      }
    ]
  },
  "props": [
    {
      "id": "ladder",
      "sprite": "props/ladder.png",
      "xywh": [
        735,
        585,
        126,
        252
      ]
    },
    {
      "id": "debris",
      "sprite": "props/debris.png",
      "xywh": [
        1450,
        966,
        127,
        86
      ]
    },
    {
      "id": "boat",
      "sprite": "props/boat.png",
      "xywh": [
        75,
        888,
        163,
        163
      ]
    },
    {
      "id": "cat-sit",
      "sprite": "props/cat-sit.png",
      "xywh": [
        1708,
        763,
        76,
        63
      ]
    },
    {
      "id": "cat-walk",
      "sprite": "props/cat-walk.png",
      "xywh": [
        1708,
        763,
        76,
        63
      ]
    },
    {
      "id": "cat-sleep",
      "sprite": "props/cat-sleep.png",
      "xywh": [
        1708,
        763,
        76,
        63
      ]
    }
  ],
  "view09": {
    "dest": [
      0,
      80,
      1440,
      540
    ],
    "source": [
      0,
      154,
      1920,
      720
    ]
  },
  "view10": {
    "leadCrop": [
      0,
      300,
      1920,
      554
    ],
    "destSize": [
      530,
      153
    ]
  }
};
if (typeof module != "undefined") module.exports = LAYOUT;
