/* Химия 9 — Кремний. Оксид кремния(IV). Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "SiO₂",
      "eq": "SiO₂ + 2C →(t°) Si + 2CO↑",
      "kind": "gas",
      "type": "lim2",
      "aM": 60,
      "aCoeff": 1,
      "bM": 12,
      "bCoeff": 2,
      "outM": 28,
      "outCoeff": 1,
      "aName": "SiO₂",
      "bName": "C",
      "needHeat": 1600,
      "color": 0x94a3b8,
      "solColor": 0xcbd5e1,
      "gasColor": 0xf8fafc,
      "info": {
        "formula": "SiO₂",
        "M": 60,
        "density": 2.65,
        "valence": "Si +4",
        "sol": "кварц нерастворим в воде",
        "activity": "кислотный оксид",
        "ions": "SiO₂"
      },
      "sliders": [
        {
          "lab": "Масса SiO₂, г",
          "min": 1,
          "max": 30,
          "step": 0.5,
          "val": 6,
          "unit": "г"
        },
        {
          "lab": "Масса C, г",
          "min": 1,
          "max": 12,
          "step": 0.5,
          "val": 2.4,
          "unit": "г"
        }
      ]
    },
    {
      "name": "Si",
      "eq": "Si + 2NaOH + H₂O → Na₂SiO₃ + 2H₂↑",
      "kind": "metal",
      "type": "lim2",
      "aM": 28,
      "aCoeff": 1,
      "bM": 40,
      "bCoeff": 2,
      "outIsVol": true,
      "outCoeff": 2,
      "aName": "Si",
      "bName": "NaOH",
      "color": 0x334155,
      "solColor": 0x94a3b8,
      "gasColor": 0xe0f2fe,
      "info": {
        "formula": "Si",
        "M": 28,
        "density": 2.33,
        "valence": "IV",
        "sol": "полупроводник",
        "activity": "реагирует со щелочью",
        "ions": "Si"
      },
      "sliders": [
        {
          "lab": "Масса Si, г",
          "min": 1,
          "max": 14,
          "step": 0.5,
          "val": 2.8,
          "unit": "г"
        },
        {
          "lab": "Масса NaOH, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 8,
          "unit": "г"
        }
      ]
    }
  ]
});
})();
