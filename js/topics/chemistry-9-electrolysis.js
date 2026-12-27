/* Химия 9 — Электролиз расплавов солей. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "электролиз NaCl",
      "eq": "2NaCl(расплав) →(эл.ток) 2Na + Cl₂↑",
      "kind": "electrons",
      "type": "el",
      "z": 1,
      "outM": 23,
      "color": 0x94a3b8,
      "solColor": 0xcbd5e1,
      "gasColor": 0x86efac,
      "info": {
        "formula": "NaCl",
        "M": 58.5,
        "density": 2.16,
        "valence": "Na +1",
        "sol": "расплав",
        "activity": "катод: Na; анод: Cl₂",
        "ions": "Na⁺ + Cl⁻"
      },
      "sliders": [
        {
          "lab": "Ток, А",
          "min": 1,
          "max": 10,
          "step": 0.5,
          "val": 5,
          "unit": "А"
        },
        {
          "lab": "Время, мин",
          "min": 1,
          "max": 60,
          "step": 1,
          "val": 10,
          "unit": "мин"
        }
      ]
    }
  ]
});
})();
