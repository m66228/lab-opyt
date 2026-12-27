/* Химия 9 — Алюминий. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "с кислотой",
      "eq": "2Al + 6HCl → 2AlCl₃ + 3H₂↑",
      "kind": "metal",
      "type": "lim2",
      "aM": 27,
      "aCoeff": 2,
      "bM": 36.5,
      "bCoeff": 6,
      "outIsVol": true,
      "outCoeff": 3,
      "aName": "Al",
      "bName": "HCl",
      "color": 0xef4444,
      "solColor": 0xfca5a5,
      "gasColor": 0xe0f2fe,
      "info": {
        "formula": "Al",
        "M": 27,
        "density": 2.7,
        "valence": "III",
        "sol": "амфотерный металл",
        "activity": "с кислотами даёт H₂",
        "ions": "Al³⁺"
      },
      "sliders": [
        {
          "lab": "Масса Al, г",
          "min": 0.5,
          "max": 10,
          "step": 0.5,
          "val": 2.7,
          "unit": "г"
        },
        {
          "lab": "Масса HCl, г",
          "min": 1,
          "max": 30,
          "step": 0.5,
          "val": 10.95,
          "unit": "г"
        }
      ]
    },
    {
      "name": "со щелочью",
      "eq": "2Al + 2NaOH + 6H₂O → 2Na[Al(OH)₄] + 3H₂↑",
      "kind": "metal",
      "type": "lim2",
      "aM": 27,
      "aCoeff": 2,
      "bM": 40,
      "bCoeff": 2,
      "outIsVol": true,
      "outCoeff": 3,
      "aName": "Al",
      "bName": "NaOH",
      "color": 0x3b82f6,
      "solColor": 0x93c5fd,
      "gasColor": 0xe0f2fe,
      "info": {
        "formula": "Na[Al(OH)₄]",
        "M": 118,
        "density": 1.5,
        "valence": "Al +3",
        "sol": "амфотерность",
        "activity": "с щелочью тоже H₂",
        "ions": "[Al(OH)₄]⁻"
      },
      "sliders": [
        {
          "lab": "Масса Al, г",
          "min": 0.5,
          "max": 10,
          "step": 0.5,
          "val": 2.7,
          "unit": "г"
        },
        {
          "lab": "Масса NaOH, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 4,
          "unit": "г"
        }
      ]
    }
  ]
});
})();
