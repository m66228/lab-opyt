/* Химия 9 — Щелочные металлы. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "Na",
      "eq": "2Na + 2H₂O → 2NaOH + H₂↑",
      "kind": "metal",
      "type": "lim2",
      "aM": 23,
      "aCoeff": 2,
      "bM": 18,
      "bCoeff": 2,
      "outIsVol": true,
      "outCoeff": 1,
      "aName": "Na",
      "bName": "H₂O",
      "color": 0x94a3b8,
      "solColor": 0xcbd5e1,
      "gasColor": 0xe0f2fe,
      "info": {
        "formula": "Na",
        "M": 23,
        "density": 0.97,
        "valence": "I",
        "sol": "металл",
        "activity": "бурно с водой",
        "ions": "Na⁺"
      },
      "sliders": [
        {
          "lab": "Масса Na, г",
          "min": 0.5,
          "max": 10,
          "step": 0.5,
          "val": 2.3,
          "unit": "г"
        },
        {
          "lab": "Масса H₂O, г",
          "min": 5,
          "max": 40,
          "step": 1,
          "val": 18,
          "unit": "г"
        }
      ]
    },
    {
      "name": "K",
      "eq": "2K + 2H₂O → 2KOH + H₂↑",
      "kind": "metal",
      "type": "lim2",
      "aM": 39,
      "aCoeff": 2,
      "bM": 18,
      "bCoeff": 2,
      "outIsVol": true,
      "outCoeff": 1,
      "aName": "K",
      "bName": "H₂O",
      "color": 0x7c3aed,
      "solColor": 0xc4b5fd,
      "gasColor": 0xe0f2fe,
      "info": {
        "formula": "K",
        "M": 39,
        "density": 0.86,
        "valence": "I",
        "sol": "металл",
        "activity": "ещё активнее Na",
        "ions": "K⁺"
      },
      "sliders": [
        {
          "lab": "Масса K, г",
          "min": 0.5,
          "max": 12,
          "step": 0.5,
          "val": 3.9,
          "unit": "г"
        },
        {
          "lab": "Масса H₂O, г",
          "min": 5,
          "max": 40,
          "step": 1,
          "val": 18,
          "unit": "г"
        }
      ]
    }
  ]
});
})();
