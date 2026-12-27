/* Химия 9 — Электролитическая диссоциация веществ в растворах. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "электролит NaCl",
      "eq": "NaCl → Na⁺ + Cl⁻",
      "kind": "ions",
      "type": "diss",
      "inM": 58.5,
      "nIons": 2,
      "color": 0x3b82f6,
      "solColor": 0x93c5fd,
      "info": {
        "formula": "NaCl",
        "M": 58.5,
        "density": 2.16,
        "valence": "I",
        "sol": "сильный электролит",
        "activity": "проводимость высокая",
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
          "min": 50,
          "max": 100,
          "step": 1,
          "val": 100,
          "unit": "%",
          "key": "ra"
        }
      ]
    },
    {
      "name": "неэлектролит сахар",
      "eq": "C₁₂H₂₂O₁₁ не даёт ионов",
      "kind": "solution",
      "type": "diss",
      "inM": 342,
      "nIons": 0,
      "color": 0x94a3b8,
      "solColor": 0xcbd5e1,
      "info": {
        "formula": "C₁₂H₂₂O₁₁",
        "M": 342,
        "density": 1.59,
        "valence": "—",
        "sol": "растворим",
        "activity": "не проводит ток",
        "ions": "молекулы"
      },
      "sliders": [
        {
          "lab": "Масса сахара, г",
          "min": 1,
          "max": 100,
          "step": 1,
          "val": 34,
          "unit": "г",
          "key": "ra"
        },
        {
          "lab": "α, %",
          "min": 0,
          "max": 5,
          "step": 1,
          "val": 0,
          "unit": "%",
          "key": "ra"
        }
      ]
    }
  ]
});
})();
