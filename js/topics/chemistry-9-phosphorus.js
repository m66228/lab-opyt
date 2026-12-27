/* Химия 9 — Фосфор. Оксид фосфора(V). Фосфорная кислота. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "белый P",
      "eq": "P₄ + 5O₂ →(t°) 2P₂O₅",
      "kind": "flame",
      "type": "lim2",
      "aM": 124,
      "aCoeff": 1,
      "bIsVol": true,
      "bCoeff": 5,
      "outM": 142,
      "outCoeff": 2,
      "aName": "P₄",
      "bName": "O₂",
      "needHeat": 40,
      "color": 0xf8fafc,
      "solColor": 0xfef3c7,
      "info": {
        "formula": "P₄",
        "M": 124,
        "density": 1.82,
        "valence": "III, V",
        "sol": "в CS₂",
        "activity": "очень активен",
        "ions": "P₄"
      },
      "sliders": [
        {
          "lab": "Масса P₄, г",
          "min": 1,
          "max": 25,
          "step": 0.5,
          "val": 6.2,
          "unit": "г"
        },
        {
          "lab": "Объём O₂, л",
          "min": 1,
          "max": 40,
          "step": 0.5,
          "val": 11.2,
          "unit": "л"
        }
      ]
    },
    {
      "name": "красный P",
      "eq": "4P + 5O₂ →(t°) 2P₂O₅;  P₂O₅ + 3H₂O → 2H₃PO₄",
      "kind": "solution",
      "type": "mass",
      "inM": 142,
      "inCoeff": 1,
      "outCoeff": 2,
      "outM": 98,
      "color": 0xef4444,
      "solColor": 0xfca5a5,
      "info": {
        "formula": "P₂O₅",
        "M": 142,
        "density": 2.39,
        "valence": "P +5",
        "sol": "гигроскопичен",
        "activity": "кислотный оксид",
        "ions": "H⁺ + H₂PO₄⁻"
      },
      "sliders": [
        {
          "lab": "Масса P₂O₅, г",
          "min": 1,
          "max": 28,
          "step": 0.5,
          "val": 7.1,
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
