/* Химия 9 — Железо. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "с O₂",
      "eq": "3Fe + 2O₂ →(t°) Fe₃O₄",
      "kind": "flame",
      "type": "lim2",
      "aM": 56,
      "aCoeff": 3,
      "bIsVol": true,
      "bCoeff": 2,
      "outM": 232,
      "outCoeff": 1,
      "aName": "Fe",
      "bName": "O₂",
      "needHeat": 500,
      "color": 0xef4444,
      "solColor": 0xf97316,
      "pptColor": 0x7f1d1d,
      "info": {
        "formula": "Fe₃O₄",
        "M": 232,
        "density": 5.17,
        "valence": "Fe +2/+3",
        "sol": "окалина",
        "activity": "горение в кислороде",
        "ions": "Fe²⁺, Fe³⁺"
      },
      "sliders": [
        {
          "lab": "Масса Fe, г",
          "min": 1,
          "max": 30,
          "step": 0.5,
          "val": 8.4,
          "unit": "г"
        },
        {
          "lab": "Объём O₂, л",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 4.48,
          "unit": "л"
        }
      ]
    },
    {
      "name": "с Cl₂",
      "eq": "2Fe + 3Cl₂ →(t°) 2FeCl₃",
      "kind": "ions",
      "type": "lim2",
      "aM": 56,
      "aCoeff": 2,
      "bIsVol": true,
      "bCoeff": 3,
      "outM": 162.5,
      "outCoeff": 2,
      "aName": "Fe",
      "bName": "Cl₂",
      "needHeat": 200,
      "color": 0x22c55e,
      "solColor": 0xfde68a,
      "info": {
        "formula": "FeCl₃",
        "M": 162.5,
        "density": 2.9,
        "valence": "Fe +3",
        "sol": "гигроскопичен",
        "activity": "бурый раствор",
        "ions": "Fe³⁺ + Cl⁻",
        "solCol": "жёлто-бурый"
      },
      "sliders": [
        {
          "lab": "Масса Fe, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 5.6,
          "unit": "г"
        },
        {
          "lab": "Объём Cl₂, л",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 6.72,
          "unit": "л"
        }
      ]
    },
    {
      "name": "с S",
      "eq": "Fe + S →(t°) FeS",
      "kind": "mass",
      "type": "lim2",
      "aM": 56,
      "aCoeff": 1,
      "bM": 32,
      "bCoeff": 1,
      "outM": 88,
      "outCoeff": 1,
      "aName": "Fe",
      "bName": "S",
      "needHeat": 300,
      "color": 0xf59e0b,
      "solColor": 0xfde68a,
      "info": {
        "formula": "FeS",
        "M": 88,
        "density": 4.84,
        "valence": "Fe +2",
        "sol": "сульфид",
        "activity": "нагрев",
        "ions": "Fe²⁺ + S²⁻"
      },
      "sliders": [
        {
          "lab": "Масса Fe, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 5.6,
          "unit": "г"
        },
        {
          "lab": "Масса S, г",
          "min": 1,
          "max": 16,
          "step": 0.5,
          "val": 3.2,
          "unit": "г"
        }
      ]
    },
    {
      "name": "с H₂O (пар)",
      "eq": "3Fe + 4H₂O(г) →(t°) Fe₃O₄ + 4H₂↑",
      "kind": "gas",
      "type": "lim2",
      "aM": 56,
      "aCoeff": 3,
      "bIsVol": true,
      "bCoeff": 4,
      "outIsVol": true,
      "outCoeff": 4,
      "aName": "Fe",
      "bName": "H₂O",
      "needHeat": 500,
      "color": 0x3b82f6,
      "solColor": 0x93c5fd,
      "gasColor": 0xe0f2fe,
      "info": {
        "formula": "Fe₃O₄",
        "M": 232,
        "density": 5.17,
        "valence": "Fe +2/+3",
        "sol": "раскалённое Fe + пар",
        "activity": "восстановление даёт H₂",
        "ions": "Fe₃O₄"
      },
      "sliders": [
        {
          "lab": "Масса Fe, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 8.4,
          "unit": "г"
        },
        {
          "lab": "Объём паров H₂O, л",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 8.96,
          "unit": "л"
        }
      ]
    }
  ]
});
})();
