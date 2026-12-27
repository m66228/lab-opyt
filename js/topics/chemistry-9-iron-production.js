/* Химия 9 — Получение железа. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "доменный процесс",
      "eq": "Fe₂O₃ + 3CO →(t°) 2Fe + 3CO₂",
      "kind": "flame",
      "type": "lim2",
      "aM": 160,
      "aCoeff": 1,
      "bIsVol": true,
      "bCoeff": 3,
      "outM": 56,
      "outCoeff": 2,
      "aName": "Fe₂O₃",
      "bName": "CO",
      "needHeat": 700,
      "color": 0xef4444,
      "solColor": 0xf97316,
      "pptColor": 0x44403c,
      "info": {
        "formula": "Fe",
        "M": 56,
        "density": 7.87,
        "valence": "0",
        "sol": "чугун / сталь",
        "activity": "восстановление CO в домне",
        "ions": "Fe"
      },
      "sliders": [
        {
          "lab": "Масса Fe₂O₃, г",
          "min": 5,
          "max": 80,
          "step": 1,
          "val": 16,
          "unit": "г"
        },
        {
          "lab": "Объём CO, л",
          "min": 5,
          "max": 40,
          "step": 0.5,
          "val": 13.44,
          "unit": "л"
        }
      ]
    }
  ]
});
})();
