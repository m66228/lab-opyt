/* Химия 9 — Оксиды углерода. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "CO₂",
      "eq": "CaCO₃ + 2HCl → CaCl₂ + CO₂↑ + H₂O",
      "kind": "gas",
      "type": "lim2",
      "aM": 100,
      "aCoeff": 1,
      "bM": 36.5,
      "bCoeff": 2,
      "outIsVol": true,
      "outCoeff": 1,
      "aName": "CaCO₃",
      "bName": "HCl",
      "color": 0x94a3b8,
      "solColor": 0xcbd5e1,
      "gasColor": 0xe2e8f0,
      "info": {
        "formula": "CO₂",
        "M": 44,
        "density": 0.002,
        "valence": "C +4",
        "sol": "умеренно, даёт H₂CO₃",
        "activity": "кислотный оксид",
        "ions": "H₂CO₃ ⇌ H⁺ + HCO₃⁻"
      },
      "sliders": [
        {
          "lab": "Масса CaCO₃, г",
          "min": 1,
          "max": 30,
          "step": 0.5,
          "val": 10,
          "unit": "г"
        },
        {
          "lab": "Масса HCl, г",
          "min": 1,
          "max": 30,
          "step": 0.5,
          "val": 7.3,
          "unit": "г"
        }
      ]
    },
    {
      "name": "CO",
      "eq": "C + CO₂ →(t°) 2CO",
      "kind": "gas",
      "type": "lim2",
      "aM": 12,
      "aCoeff": 1,
      "bIsVol": true,
      "bCoeff": 1,
      "outIsVol": true,
      "outCoeff": 2,
      "aName": "C",
      "bName": "CO₂",
      "needHeat": 900,
      "color": 0xef4444,
      "solColor": 0xfca5a5,
      "gasColor": 0xf8fafc,
      "info": {
        "formula": "CO",
        "M": 28,
        "density": 0.00125,
        "valence": "C +2",
        "sol": "плохо",
        "activity": "ядовит, восстановитель",
        "ions": "CO"
      },
      "sliders": [
        {
          "lab": "Масса C, г",
          "min": 1,
          "max": 12,
          "step": 0.5,
          "val": 3,
          "unit": "г"
        },
        {
          "lab": "Объём CO₂, л",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 5.6,
          "unit": "л"
        }
      ]
    }
  ]
});
})();
