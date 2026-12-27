/* Химия 9 — Кремниевая кислота. Силикаты. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "силикат",
      "eq": "Na₂SiO₃ + 2HCl → H₂SiO₃↓ + 2NaCl",
      "kind": "ppt",
      "type": "lim2",
      "aM": 122,
      "aCoeff": 1,
      "bM": 36.5,
      "bCoeff": 2,
      "outM": 78,
      "outCoeff": 1,
      "aName": "Na₂SiO₃",
      "bName": "HCl",
      "color": 0x3b82f6,
      "solColor": 0x93c5fd,
      "pptColor": 0xe2e8f0,
      "info": {
        "formula": "Na₂SiO₃",
        "M": 122,
        "density": 2.4,
        "valence": "Si +4",
        "sol": "растворим (жидкое стекло)",
        "activity": "с кислотой — гель",
        "ions": "Na⁺ + SiO₃²⁻",
        "ppt": "гель H₂SiO₃"
      },
      "sliders": [
        {
          "lab": "Масса Na₂SiO₃, г",
          "min": 1,
          "max": 24,
          "step": 0.5,
          "val": 6.1,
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
      "name": "H₂SiO₃",
      "eq": "SiO₃²⁻ + 2H⁺ → H₂SiO₃↓",
      "kind": "ppt",
      "type": "mass",
      "inM": 78,
      "inCoeff": 1,
      "outCoeff": 1,
      "outM": 78,
      "color": 0x94a3b8,
      "solColor": 0xcbd5e1,
      "pptColor": 0xf1f5f9,
      "info": {
        "formula": "H₂SiO₃",
        "M": 78,
        "density": 2.1,
        "valence": "Si +4",
        "sol": "нерастворима",
        "activity": "слабая кислота",
        "ions": "гель",
        "ppt": "белый гель"
      },
      "sliders": [
        {
          "lab": "Масса H₂SiO₃, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 7.8,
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
    }
  ]
});
})();
