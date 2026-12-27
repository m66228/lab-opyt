/* Химия 9 — Общие химические свойства металлов. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "с O₂",
      "eq": "2Mg + O₂ →(t°) 2MgO",
      "kind": "flame",
      "type": "lim2",
      "aM": 24,
      "aCoeff": 2,
      "bIsVol": true,
      "bCoeff": 1,
      "outM": 40,
      "outCoeff": 2,
      "aName": "Mg",
      "bName": "O₂",
      "needHeat": 500,
      "color": 0xef4444,
      "solColor": 0xfca5a5,
      "info": {
        "formula": "MgO",
        "M": 40,
        "density": 3.58,
        "valence": "Mg +2",
        "sol": "основный оксид",
        "activity": "горение",
        "ions": "Mg²⁺ + O²⁻"
      },
      "sliders": [
        {
          "lab": "Масса Mg, г",
          "min": 1,
          "max": 12,
          "step": 0.5,
          "val": 4.8,
          "unit": "г"
        },
        {
          "lab": "Объём O₂, л",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 2.24,
          "unit": "л"
        }
      ]
    },
    {
      "name": "с Cl₂",
      "eq": "2Na + Cl₂ → 2NaCl",
      "kind": "ions",
      "type": "lim2",
      "aM": 23,
      "aCoeff": 2,
      "bIsVol": true,
      "bCoeff": 1,
      "outM": 58.5,
      "outCoeff": 2,
      "aName": "Na",
      "bName": "Cl₂",
      "color": 0x22c55e,
      "solColor": 0x86efac,
      "info": {
        "formula": "NaCl",
        "M": 58.5,
        "density": 2.16,
        "valence": "Na +1",
        "sol": "соль",
        "activity": "ионная связь",
        "ions": "Na⁺ + Cl⁻"
      },
      "sliders": [
        {
          "lab": "Масса Na, г",
          "min": 1,
          "max": 12,
          "step": 0.5,
          "val": 4.6,
          "unit": "г"
        },
        {
          "lab": "Объём Cl₂, л",
          "min": 1,
          "max": 15,
          "step": 0.5,
          "val": 2.24,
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
      "name": "с H₂O",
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
      "color": 0x3b82f6,
      "solColor": 0x93c5fd,
      "gasColor": 0xe0f2fe,
      "info": {
        "formula": "NaOH",
        "M": 40,
        "density": 2.13,
        "valence": "Na +1",
        "sol": "щёлочь",
        "activity": "бурно с водой",
        "ions": "Na⁺ + OH⁻"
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
          "max": 50,
          "step": 1,
          "val": 18,
          "unit": "г"
        }
      ]
    },
    {
      "name": "с кислотой",
      "eq": "Zn + 2HCl → ZnCl₂ + H₂↑",
      "kind": "metal",
      "type": "lim2",
      "aM": 65,
      "aCoeff": 1,
      "bM": 36.5,
      "bCoeff": 2,
      "outIsVol": true,
      "outCoeff": 1,
      "aName": "Zn",
      "bName": "HCl",
      "color": 0x94a3b8,
      "solColor": 0xe2e8f0,
      "gasColor": 0xe0f2fe,
      "info": {
        "formula": "ZnCl₂",
        "M": 136,
        "density": 2.91,
        "valence": "Zn +2",
        "sol": "соль",
        "activity": "ряд напряжений",
        "ions": "Zn²⁺ + Cl⁻"
      },
      "sliders": [
        {
          "lab": "Масса Zn, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 6.5,
          "unit": "г"
        },
        {
          "lab": "Масса HCl, г",
          "min": 1,
          "max": 25,
          "step": 0.5,
          "val": 14.6,
          "unit": "г"
        }
      ]
    }
  ]
});
})();
