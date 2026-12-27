/* Химия 9 — Оксид серы(VI). Серная кислота. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "SO₃",
      "eq": "SO₃ + H₂O → H₂SO₄ + Q",
      "kind": "solution",
      "type": "Q",
      "inM": 80,
      "dH": -88,
      "color": 0x94a3b8,
      "solColor": 0xfca5a5,
      "info": {
        "formula": "SO₃",
        "M": 80,
        "density": 1.92,
        "valence": "S +6",
        "sol": "бурно с водой",
        "activity": "кислотный оксид",
        "ions": "H⁺ + HSO₄⁻"
      },
      "sliders": [
        {
          "lab": "Масса SO₃, г",
          "min": 1,
          "max": 40,
          "step": 0.5,
          "val": 8,
          "unit": "г"
        },
        {
          "lab": "Температура, °C",
          "min": 0,
          "max": 100,
          "step": 1,
          "val": 25,
          "unit": "°C"
        }
      ]
    },
    {
      "name": "H₂SO₄",
      "eq": "кислоту льют в воду (не наоборот)",
      "kind": "solution",
      "type": "Q",
      "inM": 98,
      "dH": -74,
      "color": 0xef4444,
      "solColor": 0xf87171,
      "info": {
        "formula": "H₂SO₄",
        "M": 98,
        "density": 1.84,
        "valence": "S +6",
        "sol": "смешивается, экзотермия",
        "activity": "сильная кислота",
        "ions": "2H⁺ + SO₄²⁻",
        "solCol": "бесцветный (конц. маслянистый)"
      },
      "sliders": [
        {
          "lab": "Масса H₂SO₄, г",
          "min": 1,
          "max": 98,
          "step": 1,
          "val": 19.6,
          "unit": "г"
        },
        {
          "lab": "Концентрация, %",
          "min": 10,
          "max": 98,
          "step": 1,
          "val": 98,
          "unit": "%"
        }
      ]
    }
  ]
});
})();
