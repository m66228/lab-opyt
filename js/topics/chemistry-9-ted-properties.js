/* Химия 9 — Химические свойства кислот, оснований, солей (ТЭД). Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "нейтрализация",
      "eq": "H⁺ + OH⁻ → H₂O",
      "kind": "solution",
      "type": "pH",
      "color": 0xef4444,
      "solColor": 0xfca5a5,
      "info": {
        "formula": "H₂O",
        "M": 18,
        "density": 1,
        "valence": "—",
        "sol": "pH → 7",
        "activity": "экзотермическая",
        "ions": "H⁺ + OH⁻"
      },
      "sliders": [
        {
          "lab": "C(кислоты), ммоль/л",
          "min": 1,
          "max": 100,
          "step": 1,
          "val": 10,
          "unit": "",
          "key": "ra"
        },
        {
          "lab": "C(щёлочи), ммоль/л",
          "min": 1,
          "max": 100,
          "step": 1,
          "val": 10,
          "unit": "",
          "key": "ra"
        }
      ],
      "calc": function (s, m) {
            var h = s.ra / 1000, oh = s.rb / 1000, excess = h - oh, pH;
            if (Math.abs(excess) < 1e-6) pH = 7;
            else if (excess > 0) pH = -Math.log(excess) / Math.LN10;
            else pH = 14 + Math.log(-excess) / Math.LN10;
            pH = Chem9.clamp(pH, 0, 14);
            return { y: pH, yOf: function (x) { var e = x / 1000 - oh; if (Math.abs(e) < 1e-6) return 7; return Chem9.clamp(e > 0 ? -Math.log(e) / Math.LN10 : 14 + Math.log(-e) / Math.LN10, 0, 14); },
              xMax: 100, xLabel: 'C(к-ты), ммоль/л', yLabel: 'pH', result: 'pH ≈ ' + Chem9.fmt(pH, 2), extra: excess > 0 ? 'избыток H⁺' : excess < 0 ? 'избыток OH⁻' : 'точка эквивалентности',
              intensity: Chem9.clamp(Math.abs(pH - 7) / 7, 0.12, 1), eq: m.eq, name: m.name, info: m.info };
          }
    },
    {
      "name": "осаждение BaSO₄",
      "eq": "Ba²⁺ + SO₄²⁻ → BaSO₄↓",
      "kind": "ppt",
      "type": "lim2",
      "aM": 208,
      "aCoeff": 1,
      "bM": 142,
      "bCoeff": 1,
      "outM": 233,
      "outCoeff": 1,
      "aName": "BaCl₂",
      "bName": "Na₂SO₄",
      "color": 0x3b82f6,
      "solColor": 0xdbeafe,
      "pptColor": 0xf8fafc,
      "info": {
        "formula": "BaSO₄",
        "M": 233,
        "density": 4.5,
        "valence": "Ba +2",
        "sol": "нерастворим",
        "activity": "белый осадок",
        "ions": "Ba²⁺ + SO₄²⁻",
        "ppt": "белый BaSO₄"
      },
      "sliders": [
        {
          "lab": "Масса BaCl₂, г",
          "min": 1,
          "max": 30,
          "step": 0.5,
          "val": 10.4,
          "unit": "г",
          "key": "ra"
        },
        {
          "lab": "Масса Na₂SO₄, г",
          "min": 1,
          "max": 30,
          "step": 0.5,
          "val": 7.1,
          "unit": "г",
          "key": "ra"
        }
      ]
    }
  ]
});
})();
