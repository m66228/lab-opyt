/* Химия 9 — Химические свойства серной кислоты. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "металл (Zn)",
      "eq": "Zn + H₂SO₄(разб.) → ZnSO₄ + H₂↑",
      "kind": "metal",
      "type": "lim2",
      "aM": 65,
      "aCoeff": 1,
      "bM": 98,
      "bCoeff": 1,
      "outIsVol": true,
      "outCoeff": 1,
      "aName": "Zn",
      "bName": "H₂SO₄",
      "color": 0x94a3b8,
      "solColor": 0xe2e8f0,
      "gasColor": 0xe0f2fe,
      "info": {
        "formula": "ZnSO₄",
        "M": 161,
        "density": 3.8,
        "valence": "Zn +2",
        "sol": "растворим",
        "activity": "разб. H₂SO₄ даёт H₂",
        "ions": "Zn²⁺ + SO₄²⁻"
      },
      "sliders": [
        {
          "lab": "Масса Zn, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 6.5,
          "unit": "г"
        },
        {
          "lab": "Масса H₂SO₄, г",
          "min": 1,
          "max": 40,
          "step": 0.5,
          "val": 9.8,
          "unit": "г"
        }
      ]
    },
    {
      "name": "оксид (CuO)",
      "eq": "CuO + H₂SO₄ → CuSO₄ + H₂O",
      "kind": "solution",
      "type": "lim2",
      "aM": 80,
      "aCoeff": 1,
      "bM": 98,
      "bCoeff": 1,
      "outM": 160,
      "outCoeff": 1,
      "aName": "CuO",
      "bName": "H₂SO₄",
      "color": 0x1d4ed8,
      "solColor": 0x38bdf8,
      "info": {
        "formula": "CuSO₄",
        "M": 160,
        "density": 3.6,
        "valence": "Cu +2",
        "sol": "растворим",
        "activity": "синий раствор",
        "ions": "Cu²⁺ + SO₄²⁻",
        "solCol": "голубой"
      },
      "sliders": [
        {
          "lab": "Масса CuO, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 8,
          "unit": "г"
        },
        {
          "lab": "Масса H₂SO₄, г",
          "min": 1,
          "max": 30,
          "step": 0.5,
          "val": 9.8,
          "unit": "г"
        }
      ]
    },
    {
      "name": "основание (NaOH)",
      "eq": "H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O",
      "kind": "solution",
      "type": "lim2",
      "aM": 98,
      "aCoeff": 1,
      "bM": 40,
      "bCoeff": 2,
      "outM": 142,
      "outCoeff": 1,
      "aName": "H₂SO₄",
      "bName": "NaOH",
      "color": 0x3b82f6,
      "solColor": 0x93c5fd,
      "info": {
        "formula": "Na₂SO₄",
        "M": 142,
        "density": 2.66,
        "valence": "S +6",
        "sol": "растворим",
        "activity": "нейтрализация",
        "ions": "Na⁺ + SO₄²⁻"
      },
      "sliders": [
        {
          "lab": "Масса H₂SO₄, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 9.8,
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
    },
    {
      "name": "соль (BaCl₂)",
      "eq": "H₂SO₄ + BaCl₂ → BaSO₄↓ + 2HCl",
      "kind": "ppt",
      "type": "lim2",
      "aM": 98,
      "aCoeff": 1,
      "bM": 208,
      "bCoeff": 1,
      "outM": 233,
      "outCoeff": 1,
      "aName": "H₂SO₄",
      "bName": "BaCl₂",
      "color": 0x22c55e,
      "solColor": 0xd1fae5,
      "pptColor": 0xf8fafc,
      "info": {
        "formula": "BaSO₄",
        "M": 233,
        "density": 4.5,
        "valence": "Ba +2",
        "sol": "нерастворим",
        "activity": "качественный на SO₄²⁻",
        "ions": "Ba²⁺ + SO₄²⁻",
        "ppt": "белый BaSO₄"
      },
      "sliders": [
        {
          "lab": "Масса H₂SO₄, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 4.9,
          "unit": "г"
        },
        {
          "lab": "Масса BaCl₂, г",
          "min": 1,
          "max": 30,
          "step": 0.5,
          "val": 10.4,
          "unit": "г"
        }
      ]
    }
  ]
});
})();
