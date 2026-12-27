/* Химия 9 — Качественные характеристики состава растворов. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "насыщенный (NaCl)",
      "eq": "NaCl(тв) ⇌ Na⁺ + Cl⁻  (S₂₀ ≈ 36 г/100 г)",
      "kind": "ppt",
      "type": "sol",
      "S0": 35.7,
      "kT": 0.02,
      "color": 0x3b82f6,
      "solColor": 0xbfdbfe,
      "pptColor": 0xf8fafc,
      "info": {
        "formula": "NaCl",
        "M": 58.5,
        "density": 2.16,
        "valence": "I",
        "sol": "≈36 г/100 г (20 °C)",
        "activity": "осадок при избытке",
        "ions": "Na⁺ + Cl⁻",
        "ppt": "белый NaCl"
      },
      "sliders": [
        {
          "lab": "Масса соли, г / 100 г H₂O",
          "min": 1,
          "max": 50,
          "step": 0.5,
          "val": 40,
          "unit": "г",
          "key": "ra"
        },
        {
          "lab": "Температура, °C",
          "min": 0,
          "max": 100,
          "step": 1,
          "val": 20,
          "unit": "°C",
          "key": "ra"
        }
      ]
    },
    {
      "name": "ненасыщенный (сахар)",
      "eq": "C₁₂H₂₂O₁₁ растворяется без осадка, пока m < S(T)",
      "kind": "solution",
      "type": "sol",
      "S0": 180,
      "kT": 1.1,
      "color": 0x22c55e,
      "solColor": 0xbbf7d0,
      "pptColor": 0xfef3c7,
      "info": {
        "formula": "C₁₂H₂₂O₁₁",
        "M": 342,
        "density": 1.59,
        "valence": "—",
        "sol": "очень высока",
        "activity": "неэлектролит",
        "ions": "молекулы сахарозы"
      },
      "sliders": [
        {
          "lab": "Масса сахара, г / 100 г H₂O",
          "min": 10,
          "max": 400,
          "step": 5,
          "val": 120,
          "unit": "г",
          "key": "ra"
        },
        {
          "lab": "Температура, °C",
          "min": 0,
          "max": 100,
          "step": 1,
          "val": 20,
          "unit": "°C",
          "key": "ra"
        }
      ]
    }
  ]
});
})();
