/* Химия 9 — Вода и растворы в жизнедеятельности человека. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "роль в организме",
      "eq": "H₂O — растворитель; t тела ≈ 37 °C",
      "kind": "solution",
      "type": "table",
      "color": 0x3b82f6,
      "solColor": 0x7dd3fc,
      "info": {
        "formula": "H₂O",
        "M": 18,
        "density": 0.993,
        "valence": "O −2",
        "sol": "плазма крови ~90 % H₂O",
        "activity": "теплоёмкость 4,18 кДж/(кг·K)",
        "ions": "Na⁺, K⁺, Cl⁻, HCO₃⁻"
      },
      "sliders": [
        {
          "lab": "Температура, °C",
          "min": 30,
          "max": 42,
          "step": 0.5,
          "val": 37,
          "unit": "°C",
          "key": "ra"
        },
        {
          "lab": "Объём воды, л",
          "min": 1,
          "max": 6,
          "step": 0.1,
          "val": 3,
          "unit": "л",
          "key": "ra"
        }
      ],
      "calc": function (s, m) {
            var c = 4.18, Q = s.rb * c * (s.ra - 36.6);
            return { y: Q, yOf: function (x) { return s.rb * c * (x - 36.6); }, xMax: 42, xLabel: 't, °C', yLabel: 'Q, кДж',
              result: 'Q ≈ ' + Chem9.fmt(Q, 1) + ' кДж на нагрев/охлаждение относительно 36,6 °C', extra: 'ρ(37 °C) ≈ 0,993 г/см³', intensity: 0.5, eq: m.eq, name: m.name, info: m.info };
          }
    },
    {
      "name": "круговорот",
      "eq": "H₂O(ж) ⇌ H₂O(г)  (испарение / конденсация)",
      "kind": "gas",
      "type": "Q",
      "inM": 18,
      "dH": 44,
      "color": 0x22c55e,
      "solColor": 0x86efac,
      "gasColor": 0xe0f2fe,
      "info": {
        "formula": "H₂O",
        "M": 18,
        "density": 1,
        "valence": "O −2",
        "sol": "пар",
        "activity": "ΔHисп ≈ 44 кДж/моль",
        "ions": "молекулы"
      },
      "sliders": [
        {
          "lab": "Масса воды, г",
          "min": 1,
          "max": 50,
          "step": 1,
          "val": 18,
          "unit": "г",
          "key": "ra"
        },
        {
          "lab": "Температура, °C",
          "min": 0,
          "max": 100,
          "step": 1,
          "val": 100,
          "unit": "°C",
          "key": "ra"
        }
      ],
      "needHeat": 90
    }
  ]
});
})();
