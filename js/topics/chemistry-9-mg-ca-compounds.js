/* Химия 9 — Важнейшие соединения магния и кальция. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "MgO",
      "eq": "MgO + 2HCl → MgCl₂ + H₂O",
      "kind": "solution",
      "type": "lim2",
      "aM": 40,
      "aCoeff": 1,
      "bM": 36.5,
      "bCoeff": 2,
      "outM": 95,
      "outCoeff": 1,
      "aName": "MgO",
      "bName": "HCl",
      "color": 0x94a3b8,
      "solColor": 0xe2e8f0,
      "info": {
        "formula": "MgO",
        "M": 40,
        "density": 3.58,
        "valence": "Mg +2",
        "sol": "основный оксид",
        "activity": "с кислотами",
        "ions": "Mg²⁺ + O²⁻"
      },
      "sliders": [
        {
          "lab": "Масса MgO, г",
          "min": 1,
          "max": 16,
          "step": 0.5,
          "val": 4,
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
      "name": "CaO",
      "eq": "CaO + H₂O → Ca(OH)₂ + Q  (гашение извести)",
      "kind": "solution",
      "type": "Q",
      "inM": 56,
      "dH": -65,
      "color": 0x22c55e,
      "solColor": 0xd9f99d,
      "info": {
        "formula": "CaO",
        "M": 56,
        "density": 3.34,
        "valence": "Ca +2",
        "sol": "гасится водой",
        "activity": "экзотермия",
        "ions": "Ca²⁺ + 2OH⁻"
      },
      "sliders": [
        {
          "lab": "Масса CaO, г",
          "min": 1,
          "max": 28,
          "step": 0.5,
          "val": 5.6,
          "unit": "г"
        },
        {
          "lab": "Температура, °C",
          "min": 10,
          "max": 80,
          "step": 1,
          "val": 25,
          "unit": "°C"
        }
      ]
    },
    {
      "name": "Ca(OH)₂",
      "eq": "Ca(OH)₂ + CO₂ → CaCO₃↓ + H₂O",
      "kind": "ppt",
      "type": "lim2",
      "aM": 74,
      "aCoeff": 1,
      "bIsVol": true,
      "bCoeff": 1,
      "outM": 100,
      "outCoeff": 1,
      "aName": "Ca(OH)₂",
      "bName": "CO₂",
      "color": 0x3b82f6,
      "solColor": 0xbfdbfe,
      "pptColor": 0xf8fafc,
      "info": {
        "formula": "Ca(OH)₂",
        "M": 74,
        "density": 2.21,
        "valence": "Ca +2",
        "sol": "малорастворима",
        "activity": "известковая вода мутнеет",
        "ions": "Ca²⁺ + 2OH⁻",
        "ppt": "белый CaCO₃"
      },
      "sliders": [
        {
          "lab": "Масса Ca(OH)₂, г",
          "min": 1,
          "max": 15,
          "step": 0.5,
          "val": 7.4,
          "unit": "г"
        },
        {
          "lab": "Объём CO₂, л",
          "min": 0.5,
          "max": 10,
          "step": 0.5,
          "val": 2.24,
          "unit": "л"
        }
      ]
    }
  ]
});
})();
