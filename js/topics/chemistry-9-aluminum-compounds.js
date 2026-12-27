/* Химия 9 — Оксид и гидроксид алюминия. Соли алюминия. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "Al₂O₃",
      "eq": "Al₂O₃ + 6HCl → 2AlCl₃ + 3H₂O",
      "kind": "solution",
      "type": "lim2",
      "aM": 102,
      "aCoeff": 1,
      "bM": 36.5,
      "bCoeff": 6,
      "outM": 133.5,
      "outCoeff": 2,
      "aName": "Al₂O₃",
      "bName": "HCl",
      "color": 0x94a3b8,
      "solColor": 0xe2e8f0,
      "info": {
        "formula": "Al₂O₃",
        "M": 102,
        "density": 3.95,
        "valence": "Al +3",
        "sol": "амфотерный оксид",
        "activity": "с кислотами и щелочами",
        "ions": "Al³⁺"
      },
      "sliders": [
        {
          "lab": "Масса Al₂O₃, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 5.1,
          "unit": "г"
        },
        {
          "lab": "Масса HCl, г",
          "min": 1,
          "max": 30,
          "step": 0.5,
          "val": 10.95,
          "unit": "г"
        }
      ]
    },
    {
      "name": "Al(OH)₃",
      "eq": "Al(OH)₃ + 3HCl → AlCl₃ + 3H₂O",
      "kind": "ppt",
      "type": "lim2",
      "aM": 78,
      "aCoeff": 1,
      "bM": 36.5,
      "bCoeff": 3,
      "outM": 133.5,
      "outCoeff": 1,
      "aName": "Al(OH)₃",
      "bName": "HCl",
      "color": 0x3b82f6,
      "solColor": 0xbfdbfe,
      "pptColor": 0xe2e8f0,
      "info": {
        "formula": "Al(OH)₃",
        "M": 78,
        "density": 2.42,
        "valence": "Al +3",
        "sol": "амфотерный гидроксид",
        "activity": "белый осадок растворяется в кислоте и щёлочи",
        "ions": "Al³⁺ / [Al(OH)₄]⁻",
        "ppt": "белый Al(OH)₃"
      },
      "sliders": [
        {
          "lab": "Масса Al(OH)₃, г",
          "min": 1,
          "max": 16,
          "step": 0.5,
          "val": 7.8,
          "unit": "г"
        },
        {
          "lab": "Масса HCl, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 10.95,
          "unit": "г"
        }
      ]
    }
  ]
});
})();
