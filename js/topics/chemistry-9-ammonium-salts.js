/* Химия 9 — Соли аммония. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "NH₄Cl",
      "eq": "NH₄Cl + NaOH →(t°) NH₃↑ + H₂O + NaCl",
      "kind": "gas",
      "type": "lim2",
      "aM": 53.5,
      "aCoeff": 1,
      "bM": 40,
      "bCoeff": 1,
      "outIsVol": true,
      "outCoeff": 1,
      "aName": "NH₄Cl",
      "bName": "NaOH",
      "needHeat": 40,
      "color": 0x3b82f6,
      "solColor": 0x93c5fd,
      "gasColor": 0xe0f2fe,
      "info": {
        "formula": "NH₄Cl",
        "M": 53.5,
        "density": 1.53,
        "valence": "N −3",
        "sol": "хорошо растворим",
        "activity": "качественная на NH₄⁺",
        "ions": "NH₄⁺ + Cl⁻"
      },
      "sliders": [
        {
          "lab": "Масса NH₄Cl, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 5.35,
          "unit": "г"
        },
        {
          "lab": "Масса NaOH, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 4,
          "unit": "г"
        }
      ]
    },
    {
      "name": "NH₄NO₃",
      "eq": "NH₄NO₃ →(t°) N₂O + 2H₂O",
      "kind": "gas",
      "type": "gas",
      "inM": 80,
      "inCoeff": 1,
      "outCoeff": 1,
      "needHeat": 180,
      "color": 0x22c55e,
      "solColor": 0x86efac,
      "gasColor": 0xe0f2fe,
      "info": {
        "formula": "NH₄NO₃",
        "M": 80,
        "density": 1.72,
        "valence": "N −3/+5",
        "sol": "хорошо растворим",
        "activity": "разлагается при нагреве",
        "ions": "NH₄⁺ + NO₃⁻"
      },
      "sliders": [
        {
          "lab": "Масса NH₄NO₃, г",
          "min": 1,
          "max": 40,
          "step": 0.5,
          "val": 8,
          "unit": "г"
        },
        {
          "lab": "Температура, °C",
          "min": 20,
          "max": 280,
          "step": 5,
          "val": 220,
          "unit": "°C"
        }
      ]
    }
  ]
});
})();
