/* Химия 9 — Строение атома и периодический закон. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "s-элемент (Na, Z=11)",
      "eq": "Na: 1s² 2s² 2p⁶ 3s¹",
      "kind": "electrons",
      "type": "Z",
      "color": 0x3b82f6,
      "solColor": 0x93c5fd,
      "info": {
        "formula": "Na",
        "M": 23,
        "density": 0.97,
        "valence": "I",
        "sol": "металл",
        "activity": "щелочной металл",
        "ions": "Na⁺ (отдаёт 3s¹)"
      },
      "sliders": [
        {
          "lab": "Заряд ядра Z",
          "min": 1,
          "max": 20,
          "step": 1,
          "val": 11,
          "unit": "",
          "key": "ra"
        },
        {
          "lab": "Нейтроны N",
          "min": 0,
          "max": 24,
          "step": 1,
          "val": 12,
          "unit": "",
          "key": "ra"
        }
      ]
    },
    {
      "name": "p-элемент (Cl, Z=17)",
      "eq": "Cl: …3s² 3p⁵",
      "kind": "electrons",
      "type": "Z",
      "color": 0x22c55e,
      "solColor": 0x86efac,
      "info": {
        "formula": "Cl",
        "M": 35.5,
        "density": 3.21,
        "valence": "I, VII",
        "sol": "газ Cl₂",
        "activity": "галоген",
        "ions": "Cl⁻ (принимает e⁻)"
      },
      "sliders": [
        {
          "lab": "Заряд ядра Z",
          "min": 1,
          "max": 20,
          "step": 1,
          "val": 17,
          "unit": "",
          "key": "ra"
        },
        {
          "lab": "Нейтроны N",
          "min": 0,
          "max": 24,
          "step": 1,
          "val": 18,
          "unit": "",
          "key": "ra"
        }
      ]
    },
    {
      "name": "d-элемент (Fe, Z=26)",
      "eq": "Fe: …3d⁶ 4s²",
      "kind": "electrons",
      "type": "Z",
      "color": 0xf59e0b,
      "solColor": 0xfde68a,
      "info": {
        "formula": "Fe",
        "M": 56,
        "density": 7.87,
        "valence": "II, III",
        "sol": "металл",
        "activity": "средняя",
        "ions": "Fe²⁺ / Fe³⁺"
      },
      "sliders": [
        {
          "lab": "Заряд ядра Z",
          "min": 21,
          "max": 30,
          "step": 1,
          "val": 26,
          "unit": "",
          "key": "ra"
        },
        {
          "lab": "Нейтроны N",
          "min": 24,
          "max": 36,
          "step": 1,
          "val": 30,
          "unit": "",
          "key": "ra"
        }
      ]
    }
  ]
});
})();
