/* Химия 9 — Магний и щёлочноземельные металлы. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "Mg",
      "eq": "Mg + 2HCl → MgCl₂ + H₂↑",
      "kind": "metal",
      "type": "lim2",
      "aM": 24,
      "aCoeff": 1,
      "bM": 36.5,
      "bCoeff": 2,
      "outIsVol": true,
      "outCoeff": 1,
      "aName": "Mg",
      "bName": "HCl",
      "color": 0x94a3b8,
      "solColor": 0xe2e8f0,
      "gasColor": 0xe0f2fe,
      "info": {
        "formula": "Mg",
        "M": 24,
        "density": 1.74,
        "valence": "II",
        "sol": "металл",
        "activity": "активный, горит",
        "ions": "Mg²⁺"
      },
      "sliders": [
        {
          "lab": "Масса Mg, г",
          "min": 0.5,
          "max": 12,
          "step": 0.5,
          "val": 2.4,
          "unit": "г"
        },
        {
          "lab": "Масса HCl, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 7.3,
          "unit": "г"
        }
      ]
    },
    {
      "name": "Ca",
      "eq": "Ca + 2H₂O → Ca(OH)₂ + H₂↑",
      "kind": "metal",
      "type": "lim2",
      "aM": 40,
      "aCoeff": 1,
      "bM": 18,
      "bCoeff": 2,
      "outIsVol": true,
      "outCoeff": 1,
      "aName": "Ca",
      "bName": "H₂O",
      "color": 0x22c55e,
      "solColor": 0x86efac,
      "gasColor": 0xe0f2fe,
      "info": {
        "formula": "Ca",
        "M": 40,
        "density": 1.55,
        "valence": "II",
        "sol": "металл",
        "activity": "с водой при комнатной t",
        "ions": "Ca²⁺"
      },
      "sliders": [
        {
          "lab": "Масса Ca, г",
          "min": 0.5,
          "max": 12,
          "step": 0.5,
          "val": 4,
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
