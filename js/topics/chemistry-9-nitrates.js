/* Химия 9 — Соли азотной кислоты. Нитраты. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "разложение NaNO₃",
      "eq": "2NaNO₃ →(t°) 2NaNO₂ + O₂↑",
      "kind": "gas",
      "type": "gas",
      "inM": 85,
      "inCoeff": 2,
      "outCoeff": 1,
      "needHeat": 300,
      "color": 0x3b82f6,
      "solColor": 0x93c5fd,
      "gasColor": 0x7dd3fc,
      "info": {
        "formula": "NaNO₃",
        "M": 85,
        "density": 2.26,
        "valence": "N +5",
        "sol": "хорошо растворим",
        "activity": "нитраты щелочных → нитрит + O₂",
        "ions": "Na⁺ + NO₃⁻"
      },
      "sliders": [
        {
          "lab": "Масса NaNO₃, г",
          "min": 1,
          "max": 40,
          "step": 0.5,
          "val": 17,
          "unit": "г"
        },
        {
          "lab": "Температура, °C",
          "min": 20,
          "max": 500,
          "step": 10,
          "val": 380,
          "unit": "°C"
        }
      ]
    }
  ]
});
})();
