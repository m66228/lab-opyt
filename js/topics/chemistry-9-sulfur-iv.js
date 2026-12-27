/* Химия 9 — Оксид серы(IV). Сернистая кислота. Сульфиты. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "SO₂",
      "eq": "SO₂ + H₂O ⇌ H₂SO₃",
      "kind": "gas",
      "type": "mass",
      "inM": 64,
      "inCoeff": 1,
      "outCoeff": 1,
      "outM": 82,
      "color": 0x94a3b8,
      "solColor": 0xcbd5e1,
      "gasColor": 0xe2e8f0,
      "info": {
        "formula": "SO₂",
        "M": 64,
        "density": 0.0029,
        "valence": "S +4",
        "sol": "хорошо в воде",
        "activity": "кислотный оксид",
        "ions": "HSO₃⁻ / SO₃²⁻"
      },
      "sliders": [
        {
          "lab": "Масса SO₂, г",
          "min": 1,
          "max": 32,
          "step": 0.5,
          "val": 6.4,
          "unit": "г"
        },
        {
          "lab": "Температура, °C",
          "min": 0,
          "max": 80,
          "step": 1,
          "val": 20,
          "unit": "°C"
        }
      ]
    },
    {
      "name": "H₂SO₃",
      "eq": "H₂SO₃ ⇌ H⁺ + HSO₃⁻",
      "kind": "ions",
      "type": "pH",
      "color": 0x3b82f6,
      "solColor": 0x93c5fd,
      "info": {
        "formula": "H₂SO₃",
        "M": 82,
        "density": 1.03,
        "valence": "S +4",
        "sol": "слабая кислота",
        "activity": "восстановитель",
        "ions": "H⁺ + HSO₃⁻"
      },
      "sliders": [
        {
          "lab": "C, ммоль/л",
          "min": 1,
          "max": 100,
          "step": 1,
          "val": 20,
          "unit": ""
        },
        {
          "lab": "α, %",
          "min": 1,
          "max": 30,
          "step": 1,
          "val": 10,
          "unit": "%"
        }
      ]
    },
    {
      "name": "сульфит",
      "eq": "SO₂ + 2NaOH → Na₂SO₃ + H₂O",
      "kind": "solution",
      "type": "lim2",
      "aM": 64,
      "aCoeff": 1,
      "bM": 40,
      "bCoeff": 2,
      "outM": 126,
      "outCoeff": 1,
      "aName": "SO₂",
      "bName": "NaOH",
      "color": 0x22c55e,
      "solColor": 0x86efac,
      "info": {
        "formula": "Na₂SO₃",
        "M": 126,
        "density": 2.63,
        "valence": "S +4",
        "sol": "растворим",
        "activity": "восстановитель",
        "ions": "Na⁺ + SO₃²⁻"
      },
      "sliders": [
        {
          "lab": "Масса SO₂, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 6.4,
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
