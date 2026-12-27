/* Химия 9 — Качественное обнаружение ионов кальция и бария. Жёсткость воды. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "Ca²⁺",
      "eq": "Ca²⁺ + CO₃²⁻ → CaCO₃↓",
      "kind": "ppt",
      "type": "lim2",
      "aM": 111,
      "aCoeff": 1,
      "bM": 106,
      "bCoeff": 1,
      "outM": 100,
      "outCoeff": 1,
      "aName": "CaCl₂",
      "bName": "Na₂CO₃",
      "color": 0x22c55e,
      "solColor": 0xbbf7d0,
      "pptColor": 0xf8fafc,
      "info": {
        "formula": "Ca²⁺",
        "M": 40,
        "density": 1,
        "valence": "II",
        "sol": "жёсткость воды",
        "activity": "устранение содой",
        "ions": "Ca²⁺ + CO₃²⁻",
        "ppt": "белый CaCO₃"
      },
      "sliders": [
        {
          "lab": "Масса CaCl₂, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 5.55,
          "unit": "г"
        },
        {
          "lab": "Масса Na₂CO₃, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 5.3,
          "unit": "г"
        }
      ]
    },
    {
      "name": "Ba²⁺",
      "eq": "Ba²⁺ + SO₄²⁻ → BaSO₄↓",
      "kind": "ppt",
      "type": "lim2",
      "aM": 208,
      "aCoeff": 1,
      "bM": 142,
      "bCoeff": 1,
      "outM": 233,
      "outCoeff": 1,
      "aName": "BaCl₂",
      "bName": "Na₂SO₄",
      "color": 0x7c3aed,
      "solColor": 0xddd6fe,
      "pptColor": 0xf8fafc,
      "info": {
        "formula": "Ba²⁺",
        "M": 137,
        "density": 1,
        "valence": "II",
        "sol": "качественная реакция",
        "activity": "белый осадок BaSO₄",
        "ions": "Ba²⁺ + SO₄²⁻",
        "ppt": "белый BaSO₄"
      },
      "sliders": [
        {
          "lab": "Масса BaCl₂, г",
          "min": 1,
          "max": 25,
          "step": 0.5,
          "val": 10.4,
          "unit": "г"
        },
        {
          "lab": "Масса Na₂SO₄, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 7.1,
          "unit": "г"
        }
      ]
    }
  ]
});
})();
