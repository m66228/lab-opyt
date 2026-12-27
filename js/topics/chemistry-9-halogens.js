/* Химия 9 — Галогены и галогеноводородные кислоты. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "Cl₂",
      "eq": "Cl⁻ + Ag⁺ → AgCl↓ (белый)",
      "kind": "ppt",
      "type": "lim2",
      "aM": 58.5,
      "aCoeff": 1,
      "bM": 170,
      "bCoeff": 1,
      "outM": 143.5,
      "outCoeff": 1,
      "aName": "NaCl",
      "bName": "AgNO₃",
      "color": 0x22c55e,
      "solColor": 0xbbf7d0,
      "pptColor": 0xf8fafc,
      "gasColor": 0x86efac,
      "info": {
        "formula": "Cl₂",
        "M": 71,
        "density": 0.0032,
        "valence": "I",
        "sol": "умеренно",
        "activity": "самый активный из Cl–I",
        "ions": "Cl⁻",
        "ppt": "белый AgCl"
      },
      "sliders": [
        {
          "lab": "Масса NaCl, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 5.85,
          "unit": "г"
        },
        {
          "lab": "Масса AgNO₃, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 8.5,
          "unit": "г"
        }
      ]
    },
    {
      "name": "Br₂",
      "eq": "Br⁻ + Ag⁺ → AgBr↓ (желтоватый)",
      "kind": "ppt",
      "type": "lim2",
      "aM": 103,
      "aCoeff": 1,
      "bM": 170,
      "bCoeff": 1,
      "outM": 188,
      "outCoeff": 1,
      "aName": "NaBr",
      "bName": "AgNO₃",
      "color": 0xef4444,
      "solColor": 0xfca5a5,
      "pptColor": 0xfde68a,
      "info": {
        "formula": "Br₂",
        "M": 160,
        "density": 3.12,
        "valence": "I",
        "sol": "лучше Cl₂",
        "activity": "слабее хлора",
        "ions": "Br⁻",
        "ppt": "желтоватый AgBr",
        "solCol": "бурый"
      },
      "sliders": [
        {
          "lab": "Масса NaBr, г",
          "min": 1,
          "max": 25,
          "step": 0.5,
          "val": 10.3,
          "unit": "г"
        },
        {
          "lab": "Масса AgNO₃, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 8.5,
          "unit": "г"
        }
      ]
    },
    {
      "name": "I₂",
      "eq": "I⁻ + Ag⁺ → AgI↓ (жёлтый)",
      "kind": "ppt",
      "type": "lim2",
      "aM": 150,
      "aCoeff": 1,
      "bM": 170,
      "bCoeff": 1,
      "outM": 235,
      "outCoeff": 1,
      "aName": "NaI",
      "bName": "AgNO₃",
      "color": 0x7c3aed,
      "solColor": 0xc4b5fd,
      "pptColor": 0xfacc15,
      "info": {
        "formula": "I₂",
        "M": 254,
        "density": 4.93,
        "valence": "I",
        "sol": "плохо в воде, хорошо в KI",
        "activity": "наименее активен",
        "ions": "I⁻",
        "ppt": "жёлтый AgI",
        "solCol": "буро-фиолетовый"
      },
      "sliders": [
        {
          "lab": "Масса NaI, г",
          "min": 1,
          "max": 30,
          "step": 0.5,
          "val": 15,
          "unit": "г"
        },
        {
          "lab": "Масса AgNO₃, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 8.5,
          "unit": "г"
        }
      ]
    }
  ]
});
})();
