/* Химия 9 — Растворы как смеси веществ. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "твёрдое (KNO₃)",
      "eq": "KNO₃(тв) ⇌ K⁺ + NO₃⁻",
      "kind": "solution",
      "type": "sol",
      "S0": 13,
      "kT": 2,
      "color": 0x94a3b8,
      "solColor": 0xe0f2fe,
      "pptColor": 0xf8fafc,
      "info": {
        "formula": "KNO₃",
        "M": 101,
        "density": 2.11,
        "valence": "N +5",
        "sol": "растёт с T",
        "activity": "хорошо растворим при нагреве",
        "ions": "K⁺ + NO₃⁻"
      },
      "sliders": [
        {
          "lab": "Масса соли, г / 100 г H₂O",
          "min": 1,
          "max": 150,
          "step": 1,
          "val": 40,
          "unit": "г",
          "key": "ra"
        },
        {
          "lab": "Температура, °C",
          "min": 0,
          "max": 100,
          "step": 1,
          "val": 25,
          "unit": "°C",
          "key": "ra"
        }
      ]
    },
    {
      "name": "жидкое (этанол)",
      "eq": "C₂H₅OH смешивается с H₂O в любых отношениях",
      "kind": "solution",
      "type": "w",
      "color": 0x3b82f6,
      "solColor": 0x93c5fd,
      "info": {
        "formula": "C₂H₅OH",
        "M": 46,
        "density": 0.79,
        "valence": "C II/IV",
        "sol": "неограниченно",
        "activity": "полярный растворитель",
        "ions": "молекулы (неэлектролит)"
      },
      "sliders": [
        {
          "lab": "Масса спирта, г",
          "min": 1,
          "max": 100,
          "step": 1,
          "val": 20,
          "unit": "г",
          "key": "ra"
        },
        {
          "lab": "Масса раствора, г",
          "min": 20,
          "max": 200,
          "step": 1,
          "val": 100,
          "unit": "г",
          "key": "ra"
        }
      ]
    },
    {
      "name": "газообразное (O₂)",
      "eq": "растворимость газа падает при нагревании",
      "kind": "gas",
      "type": "sol",
      "S0": 70,
      "kT": -0.45,
      "color": 0x22c55e,
      "solColor": 0x67e8f9,
      "gasColor": 0x7dd3fc,
      "info": {
        "formula": "O₂",
        "M": 32,
        "density": 0.0014,
        "valence": "II",
        "sol": "плохо в воде",
        "activity": "падает с T",
        "ions": "O₂ (молекулы)"
      },
      "sliders": [
        {
          "lab": "Давление, кПа",
          "min": 20,
          "max": 200,
          "step": 5,
          "val": 101,
          "unit": "кПа",
          "key": "ra"
        },
        {
          "lab": "Температура, °C",
          "min": 0,
          "max": 80,
          "step": 1,
          "val": 20,
          "unit": "°C",
          "key": "ra"
        }
      ],
      "calc": function (s, m) {
            var S = Math.max(5, (m.S0 + m.kT * s.rb) * s.ra / 101);
            return { y: S, yOf: function (x) { return Math.max(5, (m.S0 + m.kT * s.rb) * x / 101); }, xMax: 200, xLabel: 'p, кПа', yLabel: 'S, мг/л',
              result: 'S(O₂) ≈ ' + Chem9.fmt(S, 1) + ' мг/л', extra: 'закон Генри: S ~ p; с нагревом S падает', intensity: Chem9.clamp(S / 80, 0.1, 1), eq: m.eq, name: m.name, info: m.info };
          }
    }
  ]
});
})();
