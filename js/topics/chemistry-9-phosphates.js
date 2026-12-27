/* Химия 9 — Соли фосфорной кислоты. Фосфаты. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "PO₄³⁻",
      "eq": "3Ag⁺ + PO₄³⁻ → Ag₃PO₄↓ (жёлтый)",
      "kind": "ppt",
      "type": "lim2",
      "aM": 164,
      "aCoeff": 1,
      "bM": 170,
      "bCoeff": 3,
      "outM": 419,
      "outCoeff": 1,
      "aName": "Na₃PO₄",
      "bName": "AgNO₃",
      "color": 0xf59e0b,
      "solColor": 0xfde68a,
      "pptColor": 0xfacc15,
      "info": {
        "formula": "Na₃PO₄",
        "M": 164,
        "density": 2.54,
        "valence": "P +5",
        "sol": "растворим",
        "activity": "качественная на PO₄³⁻",
        "ions": "Na⁺ + PO₄³⁻",
        "ppt": "жёлтый Ag₃PO₄"
      },
      "sliders": [
        {
          "lab": "Масса Na₃PO₄, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 8.2,
          "unit": "г"
        },
        {
          "lab": "Масса AgNO₃, г",
          "min": 1,
          "max": 40,
          "step": 0.5,
          "val": 25.5,
          "unit": "г"
        }
      ]
    },
    {
      "name": "Ag₃PO₄",
      "eq": "Ag₃PO₄↓ — жёлтый осадок, нерастворим в воде",
      "kind": "ppt",
      "type": "mass",
      "inM": 419,
      "inCoeff": 1,
      "outCoeff": 1,
      "outM": 419,
      "color": 0x22c55e,
      "solColor": 0xfef9c3,
      "pptColor": 0xeab308,
      "info": {
        "formula": "Ag₃PO₄",
        "M": 419,
        "density": 6.37,
        "valence": "Ag +1",
        "sol": "нерастворим",
        "activity": "жёлтый",
        "ions": "Ag⁺ + PO₄³⁻",
        "ppt": "жёлтый"
      },
      "sliders": [
        {
          "lab": "Масса Ag₃PO₄, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 4.2,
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
