/* Химия 9 — Важнейшие соединения натрия и калия. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "NaOH",
      "eq": "NaOH + HCl → NaCl + H₂O",
      "kind": "solution",
      "type": "lim2",
      "aM": 40,
      "aCoeff": 1,
      "bM": 36.5,
      "bCoeff": 1,
      "outM": 58.5,
      "outCoeff": 1,
      "aName": "NaOH",
      "bName": "HCl",
      "color": 0x3b82f6,
      "solColor": 0x93c5fd,
      "info": {
        "formula": "NaOH",
        "M": 40,
        "density": 2.13,
        "valence": "Na +1",
        "sol": "щёлочь, гигроскопична",
        "activity": "сильное основание",
        "ions": "Na⁺ + OH⁻"
      },
      "sliders": [
        {
          "lab": "Масса NaOH, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 8,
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
      "name": "KOH",
      "eq": "KOH + HNO₃ → KNO₃ + H₂O",
      "kind": "solution",
      "type": "lim2",
      "aM": 56,
      "aCoeff": 1,
      "bM": 63,
      "bCoeff": 1,
      "outM": 101,
      "outCoeff": 1,
      "aName": "KOH",
      "bName": "HNO₃",
      "color": 0x7c3aed,
      "solColor": 0xc4b5fd,
      "info": {
        "formula": "KOH",
        "M": 56,
        "density": 2.04,
        "valence": "K +1",
        "sol": "щёлочь",
        "activity": "сильное основание",
        "ions": "K⁺ + OH⁻"
      },
      "sliders": [
        {
          "lab": "Масса KOH, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 5.6,
          "unit": "г"
        },
        {
          "lab": "Масса HNO₃, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 6.3,
          "unit": "г"
        }
      ]
    },
    {
      "name": "Na₂CO₃",
      "eq": "Na₂CO₃ + 2HCl → 2NaCl + CO₂↑ + H₂O",
      "kind": "gas",
      "type": "lim2",
      "aM": 106,
      "aCoeff": 1,
      "bM": 36.5,
      "bCoeff": 2,
      "outIsVol": true,
      "outCoeff": 1,
      "aName": "Na₂CO₃",
      "bName": "HCl",
      "color": 0x22c55e,
      "solColor": 0x86efac,
      "gasColor": 0xe2e8f0,
      "info": {
        "formula": "Na₂CO₃",
        "M": 106,
        "density": 2.54,
        "valence": "C +4",
        "sol": "кальцинированная сода",
        "activity": "гидролиз → щелочная среда",
        "ions": "Na⁺ + CO₃²⁻"
      },
      "sliders": [
        {
          "lab": "Масса Na₂CO₃, г",
          "min": 1,
          "max": 21,
          "step": 0.5,
          "val": 5.3,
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
      "name": "K₂CO₃",
      "eq": "K₂CO₃ + 2HCl → 2KCl + CO₂↑ + H₂O",
      "kind": "gas",
      "type": "lim2",
      "aM": 138,
      "aCoeff": 1,
      "bM": 36.5,
      "bCoeff": 2,
      "outIsVol": true,
      "outCoeff": 1,
      "aName": "K₂CO₃",
      "bName": "HCl",
      "color": 0xf59e0b,
      "solColor": 0xfde68a,
      "gasColor": 0xe2e8f0,
      "info": {
        "formula": "K₂CO₃",
        "M": 138,
        "density": 2.43,
        "valence": "C +4",
        "sol": "поташ",
        "activity": "гидролиз щелочной",
        "ions": "K⁺ + CO₃²⁻"
      },
      "sliders": [
        {
          "lab": "Масса K₂CO₃, г",
          "min": 1,
          "max": 28,
          "step": 0.5,
          "val": 6.9,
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
    }
  ]
});
})();
