/* Химия 9 — Основные классы неорганических веществ. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "оксид CaO",
      "eq": "2Ca + O₂ → 2CaO",
      "kind": "mass",
      "type": "mass",
      "inM": 40,
      "inCoeff": 2,
      "outCoeff": 2,
      "outM": 56,
      "color": 0x94a3b8,
      "solColor": 0xcbd5e1,
      "info": {
        "formula": "CaO",
        "M": 56,
        "density": 3.34,
        "valence": "Ca +2",
        "sol": "гасится водой",
        "activity": "основный оксид",
        "ions": "Ca²⁺ + O²⁻",
        "solCol": "белый"
      },
      "sliders": [
        {
          "lab": "Масса Ca, г",
          "min": 1,
          "max": 40,
          "step": 0.5,
          "val": 8,
          "unit": "г",
          "key": "ra"
        },
        {
          "lab": "Температура, °C",
          "min": 20,
          "max": 900,
          "step": 10,
          "val": 600,
          "unit": "°C",
          "key": "ra"
        }
      ],
      "needHeat": 500
    },
    {
      "name": "кислота H₂SO₄",
      "eq": "H₂SO₄ → 2H⁺ + SO₄²⁻",
      "kind": "ions",
      "type": "diss",
      "inM": 98,
      "nIons": 3,
      "color": 0xef4444,
      "solColor": 0xfca5a5,
      "info": {
        "formula": "H₂SO₄",
        "M": 98,
        "density": 1.84,
        "valence": "S +6",
        "sol": "смешивается с водой",
        "activity": "сильная кислота",
        "ions": "2H⁺ + SO₄²⁻",
        "solCol": "бесцветный"
      },
      "sliders": [
        {
          "lab": "Масса H₂SO₄, г",
          "min": 1,
          "max": 98,
          "step": 1,
          "val": 9.8,
          "unit": "г",
          "key": "ra"
        },
        {
          "lab": "α, %",
          "min": 10,
          "max": 100,
          "step": 1,
          "val": 95,
          "unit": "%",
          "key": "ra"
        }
      ]
    },
    {
      "name": "основание NaOH",
      "eq": "NaOH → Na⁺ + OH⁻",
      "kind": "ions",
      "type": "diss",
      "inM": 40,
      "nIons": 2,
      "color": 0x3b82f6,
      "solColor": 0x93c5fd,
      "info": {
        "formula": "NaOH",
        "M": 40,
        "density": 2.13,
        "valence": "Na +1",
        "sol": "хорошо растворим",
        "activity": "щёлочь",
        "ions": "Na⁺ + OH⁻",
        "solCol": "бесцветный"
      },
      "sliders": [
        {
          "lab": "Масса NaOH, г",
          "min": 1,
          "max": 40,
          "step": 0.5,
          "val": 8,
          "unit": "г",
          "key": "ra"
        },
        {
          "lab": "α, %",
          "min": 50,
          "max": 100,
          "step": 1,
          "val": 100,
          "unit": "%",
          "key": "ra"
        }
      ]
    },
    {
      "name": "соль NaCl",
      "eq": "NaCl → Na⁺ + Cl⁻",
      "kind": "ions",
      "type": "diss",
      "inM": 58.5,
      "nIons": 2,
      "color": 0x22c55e,
      "solColor": 0x86efac,
      "info": {
        "formula": "NaCl",
        "M": 58.5,
        "density": 2.16,
        "valence": "Na +1",
        "sol": "хорошо растворим",
        "activity": "средняя соль",
        "ions": "Na⁺ + Cl⁻",
        "solCol": "бесцветный"
      },
      "sliders": [
        {
          "lab": "Масса NaCl, г",
          "min": 1,
          "max": 58,
          "step": 0.5,
          "val": 11.7,
          "unit": "г",
          "key": "ra"
        },
        {
          "lab": "α, %",
          "min": 50,
          "max": 100,
          "step": 1,
          "val": 100,
          "unit": "%",
          "key": "ra"
        }
      ]
    }
  ]
});
})();
