/* Химия 9 — Сера. Сероводород. Сульфиды. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "горение S",
      "eq": "S + O₂ →(t°) SO₂",
      "kind": "flame",
      "type": "lim2",
      "aM": 32,
      "aCoeff": 1,
      "bIsVol": true,
      "bCoeff": 1,
      "outIsVol": true,
      "outCoeff": 1,
      "aName": "S",
      "bName": "O₂",
      "needHeat": 250,
      "color": 0xf59e0b,
      "solColor": 0xfde68a,
      "gasColor": 0xfef08a,
      "info": {
        "formula": "S",
        "M": 32,
        "density": 2.07,
        "valence": "0 / +4",
        "sol": "не растворима в воде",
        "activity": "горит синим пламенем",
        "ions": "S"
      },
      "sliders": [
        {
          "lab": "Масса S, г",
          "min": 1,
          "max": 32,
          "step": 0.5,
          "val": 8,
          "unit": "г"
        },
        {
          "lab": "Объём O₂, л",
          "min": 1,
          "max": 30,
          "step": 0.5,
          "val": 5.6,
          "unit": "л"
        }
      ]
    },
    {
      "name": "H₂S",
      "eq": "H₂S + 2NaOH → Na₂S + 2H₂O",
      "kind": "gas",
      "type": "lim2",
      "aIsVol": false,
      "aM": 34,
      "aCoeff": 1,
      "bM": 40,
      "bCoeff": 2,
      "outM": 78,
      "outCoeff": 1,
      "aName": "H₂S",
      "bName": "NaOH",
      "color": 0x94a3b8,
      "solColor": 0xcbd5e1,
      "gasColor": 0xfef08a,
      "info": {
        "formula": "H₂S",
        "M": 34,
        "density": 0.0015,
        "valence": "S −2",
        "sol": "растворим, слабая кислота",
        "activity": "восстановитель",
        "ions": "H⁺ + HS⁻ / S²⁻"
      },
      "sliders": [
        {
          "lab": "Масса H₂S, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 3.4,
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
