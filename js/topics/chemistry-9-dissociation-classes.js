/* Химия 9 — Электролитическая диссоциация кислот, оснований, солей. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "HCl",
      "eq": "HCl → H⁺ + Cl⁻",
      "kind": "ions",
      "type": "diss",
      "inM": 36.5,
      "nIons": 2,
      "color": 0xef4444,
      "solColor": 0xfca5a5,
      "info": {
        "formula": "HCl",
        "M": 36.5,
        "density": 1.18,
        "valence": "Cl −1",
        "sol": "сильная кислота",
        "activity": "даёт H⁺",
        "ions": "H⁺ + Cl⁻",
        "solCol": "бесцветный"
      },
      "sliders": [
        {
          "lab": "Масса HCl, г",
          "min": 1,
          "max": 36,
          "step": 0.5,
          "val": 7.3,
          "unit": "г",
          "key": "ra"
        },
        {
          "lab": "α, %",
          "min": 80,
          "max": 100,
          "step": 1,
          "val": 100,
          "unit": "%",
          "key": "ra"
        }
      ]
    },
    {
      "name": "NaOH",
      "eq": "NaOH → Na⁺ + OH⁻",
      "kind": "ions",
      "type": "diss",
      "inM": 40,
      "nIons": 2,
      "color": 0x3b82f6,
      "solColor": 0x93c5fd,
      "info": {
        "formula": "NaOH",
        "M": 40,
        "density": 2.13,
        "valence": "Na +1",
        "sol": "щёлочь",
        "activity": "даёт OH⁻",
        "ions": "Na⁺ + OH⁻"
      },
      "sliders": [
        {
          "lab": "Масса NaOH, г",
          "min": 1,
          "max": 40,
          "step": 0.5,
          "val": 8,
          "unit": "г",
          "key": "ra"
        },
        {
          "lab": "α, %",
          "min": 80,
          "max": 100,
          "step": 1,
          "val": 100,
          "unit": "%",
          "key": "ra"
        }
      ]
    },
    {
      "name": "NaCl",
      "eq": "NaCl → Na⁺ + Cl⁻",
      "kind": "ions",
      "type": "diss",
      "inM": 58.5,
      "nIons": 2,
      "color": 0x22c55e,
      "solColor": 0x86efac,
      "info": {
        "formula": "NaCl",
        "M": 58.5,
        "density": 2.16,
        "valence": "I",
        "sol": "соль",
        "activity": "катион + анион",
        "ions": "Na⁺ + Cl⁻"
      },
      "sliders": [
        {
          "lab": "Масса NaCl, г",
          "min": 1,
          "max": 58,
          "step": 0.5,
          "val": 11.7,
          "unit": "г",
          "key": "ra"
        },
        {
          "lab": "α, %",
          "min": 80,
          "max": 100,
          "step": 1,
          "val": 100,
          "unit": "%",
          "key": "ra"
        }
      ]
    }
  ]
});
})();
