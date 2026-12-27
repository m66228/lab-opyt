/* Химия 9 — Количественные характеристики растворов. Массовая доля. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "приготовление",
      "eq": "w = m(в-ва) / m(раствора) · 100 %",
      "kind": "solution",
      "type": "w",
      "color": 0x3b82f6,
      "solColor": 0x93c5fd,
      "info": {
        "formula": "w",
        "M": 0,
        "density": 1,
        "valence": "—",
        "sol": "доля вещества",
        "activity": "—",
        "ions": "—"
      },
      "sliders": [
        {
          "lab": "Масса вещества, г",
          "min": 1,
          "max": 80,
          "step": 0.5,
          "val": 20,
          "unit": "г",
          "key": "ra"
        },
        {
          "lab": "Масса раствора, г",
          "min": 50,
          "max": 400,
          "step": 1,
          "val": 200,
          "unit": "г",
          "key": "ra"
        }
      ]
    },
    {
      "name": "разбавление",
      "eq": "w₁·m₁ = w₂·m₂  (m₂ = m₁ + m(H₂O))",
      "kind": "solution",
      "type": "w",
      "color": 0x22c55e,
      "solColor": 0x86efac,
      "info": {
        "formula": "разбавление",
        "M": 0,
        "density": 1,
        "valence": "—",
        "sol": "w падает",
        "activity": "—",
        "ions": "—"
      },
      "sliders": [
        {
          "lab": "m исходного р-ра, г",
          "min": 50,
          "max": 300,
          "step": 5,
          "val": 100,
          "unit": "г",
          "key": "ra"
        },
        {
          "lab": "m добавленной воды, г",
          "min": 0,
          "max": 300,
          "step": 5,
          "val": 100,
          "unit": "г",
          "key": "ra"
        }
      ],
      "calc": function (s, m) {
            var w1 = 20, m1 = s.ra, m2 = m1 + s.rb, w2 = w1 * m1 / m2;
            return { y: w2, yOf: function (x) { return w1 * x / (x + s.rb); }, xMax: 300, xLabel: 'm₁, г', yLabel: 'w₂, %',
              result: 'w₂ = ' + Chem9.fmt(w2, 1) + ' % (из 20 %)', extra: 'm₂ = ' + Chem9.fmt(m2, 0) + ' г', intensity: Chem9.clamp(w2 / 20, 0.15, 1), eq: m.eq, name: m.name, info: m.info };
          }
    }
  ]
});
})();
