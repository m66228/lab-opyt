/* Химия 9 — Оксиды азота. Азотная кислота. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "NO₂ (бурый)",
      "eq": "Cu + 4HNO₃(конц) → Cu(NO₃)₂ + 2NO₂↑ + 2H₂O",
      "kind": "gas",
      "type": "lim2",
      "aM": 64,
      "aCoeff": 1,
      "bM": 63,
      "bCoeff": 4,
      "outIsVol": true,
      "outCoeff": 2,
      "aName": "Cu",
      "bName": "HNO₃",
      "color": 0xb45309,
      "solColor": 0xfb923c,
      "gasColor": 0xea580c,
      "info": {
        "formula": "NO₂",
        "M": 46,
        "density": 0.0034,
        "valence": "N +4",
        "sol": "бурый газ",
        "activity": "кислотный оксид",
        "ions": "NO₂",
        "solCol": "голубой Cu²⁺"
      },
      "sliders": [
        {
          "lab": "Масса Cu, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 6.4,
          "unit": "г"
        },
        {
          "lab": "Масса HNO₃, г",
          "min": 5,
          "max": 80,
          "step": 1,
          "val": 25.2,
          "unit": "г"
        }
      ]
    },
    {
      "name": "HNO₃",
      "eq": "HNO₃ → H⁺ + NO₃⁻  (сильная кислота-окислитель)",
      "kind": "ions",
      "type": "diss",
      "inM": 63,
      "nIons": 2,
      "color": 0x3b82f6,
      "solColor": 0x93c5fd,
      "info": {
        "formula": "HNO₃",
        "M": 63,
        "density": 1.51,
        "valence": "N +5",
        "sol": "смешивается с водой",
        "activity": "окислитель (конц.)",
        "ions": "H⁺ + NO₃⁻",
        "solCol": "бесцветный / желтеет"
      },
      "sliders": [
        {
          "lab": "Масса HNO₃, г",
          "min": 1,
          "max": 63,
          "step": 0.5,
          "val": 12.6,
          "unit": "г"
        },
        {
          "lab": "Концентрация, %",
          "min": 10,
          "max": 98,
          "step": 1,
          "val": 60,
          "unit": "%"
        }
      ]
    }
  ]
});
})();
