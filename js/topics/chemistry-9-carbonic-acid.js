/* Химия 9 — Угольная кислота. Карбонаты. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "H₂CO₃",
      "eq": "CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻",
      "kind": "ions",
      "type": "pH",
      "color": 0x3b82f6,
      "solColor": 0x93c5fd,
      "info": {
        "formula": "H₂CO₃",
        "M": 62,
        "density": 1,
        "valence": "C +4",
        "sol": "слабая кислота",
        "activity": "неустойчива",
        "ions": "H⁺ + HCO₃⁻"
      },
      "sliders": [
        {
          "lab": "C(CO₂), ммоль/л",
          "min": 1,
          "max": 80,
          "step": 1,
          "val": 20,
          "unit": ""
        },
        {
          "lab": "pCO₂, кПа",
          "min": 10,
          "max": 100,
          "step": 1,
          "val": 40,
          "unit": "кПа"
        }
      ]
    },
    {
      "name": "карбонат",
      "eq": "CaCO₃ + 2H⁺ → Ca²⁺ + CO₂↑ + H₂O",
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
      "solColor": 0xe2e8f0,
      "gasColor": 0xf8fafc,
      "pptColor": 0xf1f5f9,
      "info": {
        "formula": "CaCO₃",
        "M": 100,
        "density": 2.71,
        "valence": "Ca +2",
        "sol": "нерастворим",
        "activity": "с кислотой — газ",
        "ions": "Ca²⁺ + CO₃²⁻"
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
          "max": 25,
          "step": 0.5,
          "val": 7.3,
          "unit": "г"
        }
      ]
    }
  ]
});
})();
