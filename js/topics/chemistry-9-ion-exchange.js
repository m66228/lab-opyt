/* Химия 9 — Реакции ионного обмена. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "осадок AgCl",
      "eq": "Ag⁺ + Cl⁻ → AgCl↓",
      "kind": "ppt",
      "type": "lim2",
      "aM": 170,
      "aCoeff": 1,
      "bM": 58.5,
      "bCoeff": 1,
      "outM": 143.5,
      "outCoeff": 1,
      "aName": "AgNO₃",
      "bName": "NaCl",
      "color": 0x94a3b8,
      "solColor": 0xe2e8f0,
      "pptColor": 0xf8fafc,
      "info": {
        "formula": "AgCl",
        "M": 143.5,
        "density": 5.56,
        "valence": "Ag +1",
        "sol": "нерастворим",
        "activity": "белый творожистый осадок",
        "ions": "Ag⁺ + Cl⁻",
        "ppt": "белый AgCl"
      },
      "sliders": [
        {
          "lab": "Масса AgNO₃, г",
          "min": 1,
          "max": 34,
          "step": 0.5,
          "val": 8.5,
          "unit": "г",
          "key": "ra"
        },
        {
          "lab": "Масса NaCl, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 5.85,
          "unit": "г",
          "key": "ra"
        }
      ]
    },
    {
      "name": "газ CO₂",
      "eq": "CO₃²⁻ + 2H⁺ → CO₂↑ + H₂O",
      "kind": "gas",
      "type": "lim2",
      "aM": 106,
      "aCoeff": 1,
      "bM": 36.5,
      "bCoeff": 2,
      "outM": 44,
      "outCoeff": 1,
      "outIsVol": true,
      "aName": "Na₂CO₃",
      "bName": "HCl",
      "color": 0x3b82f6,
      "solColor": 0x93c5fd,
      "gasColor": 0xe2e8f0,
      "info": {
        "formula": "CO₂",
        "M": 44,
        "density": 0.002,
        "valence": "C +4",
        "sol": "газ",
        "activity": "известковая вода мутнеет",
        "ions": "CO₃²⁻ + 2H⁺"
      },
      "sliders": [
        {
          "lab": "Масса Na₂CO₃, г",
          "min": 1,
          "max": 21,
          "step": 0.5,
          "val": 5.3,
          "unit": "г",
          "key": "ra"
        },
        {
          "lab": "Масса HCl, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 7.3,
          "unit": "г",
          "key": "ra"
        }
      ]
    },
    {
      "name": "вода (нейтрализация)",
      "eq": "H⁺ + OH⁻ → H₂O",
      "kind": "solution",
      "type": "lim2",
      "aM": 36.5,
      "aCoeff": 1,
      "bM": 40,
      "bCoeff": 1,
      "outM": 18,
      "outCoeff": 1,
      "aName": "HCl",
      "bName": "NaOH",
      "color": 0x22c55e,
      "solColor": 0xbbf7d0,
      "info": {
        "formula": "H₂O",
        "M": 18,
        "density": 1,
        "valence": "O −2",
        "sol": "молекулы воды",
        "activity": "ионы-свидетели Na⁺, Cl⁻",
        "ions": "H⁺ + OH⁻"
      },
      "sliders": [
        {
          "lab": "Масса HCl, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 7.3,
          "unit": "г",
          "key": "ra"
        },
        {
          "lab": "Масса NaOH, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 8,
          "unit": "г",
          "key": "ra"
        }
      ]
    }
  ]
});
})();
