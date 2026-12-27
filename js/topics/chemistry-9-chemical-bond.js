/* Химия 9 — Химическая связь. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "ионная (NaCl)",
      "eq": "Na − e⁻ → Na⁺;  Cl + e⁻ → Cl⁻",
      "kind": "electrons",
      "type": "table",
      "yVal": 2.1,
      "yLabel": "Δχ",
      "result": "Δχ(Cl−Na) ≈ 2,1 → ионная",
      "extra": "M(NaCl)=58,5 г/моль",
      "color": 0xef4444,
      "solColor": 0xfca5a5,
      "info": {
        "formula": "NaCl",
        "M": 58.5,
        "density": 2.16,
        "valence": "I",
        "sol": "растворим",
        "activity": "ионная решётка",
        "ions": "Na⁺ + Cl⁻"
      },
      "sliders": [
        {
          "lab": "χ(Na)",
          "min": 5,
          "max": 15,
          "step": 1,
          "val": 9,
          "unit": "×0,1",
          "key": "ra"
        },
        {
          "lab": "χ(Cl)",
          "min": 20,
          "max": 40,
          "step": 1,
          "val": 30,
          "unit": "×0,1",
          "key": "ra"
        }
      ],
      "calc": function (s, m) {
            var ena = s.ra / 10, enc = s.rb / 10, d = Math.abs(enc - ena);
            var kind = d >= 1.7 ? 'ионная' : d >= 0.5 ? 'ковалентная полярная' : 'ковалентная';
            return { y: d, yOf: function (x) { return Math.abs(enc - x / 10); }, xMax: 15, xLabel: 'χ(Na)×10', yLabel: 'Δχ',
              result: 'Δχ = ' + Chem9.fmt(d, 2) + ' → ' + kind, extra: 'χ(Na)=' + Chem9.fmt(ena, 1) + ', χ(Cl)=' + Chem9.fmt(enc, 1),
              intensity: Chem9.clamp(d / 3, 0.15, 1), eq: m.eq, name: m.name, info: m.info };
          }
    },
    {
      "name": "ковалентная полярная (H₂O)",
      "eq": "Hδ⁺−Oδ⁻−Hδ⁺  (χO=3,5; χH=2,1)",
      "kind": "ions",
      "type": "table",
      "yVal": 1.4,
      "color": 0x3b82f6,
      "solColor": 0x93c5fd,
      "info": {
        "formula": "H₂O",
        "M": 18,
        "density": 1,
        "valence": "O II",
        "sol": "растворитель",
        "activity": "полярная молекула",
        "ions": "Hδ⁺ / Oδ⁻"
      },
      "sliders": [
        {
          "lab": "χ(H)×10",
          "min": 15,
          "max": 30,
          "step": 1,
          "val": 21,
          "unit": "",
          "key": "ra"
        },
        {
          "lab": "χ(O)×10",
          "min": 30,
          "max": 40,
          "step": 1,
          "val": 35,
          "unit": "",
          "key": "ra"
        }
      ],
      "calc": function (s, m) {
            var d = Math.abs(s.rb - s.ra) / 10;
            return { y: d, yOf: function (x) { return Math.abs(s.rb - x) / 10; }, xMax: 30, xLabel: 'χ(H)×10', yLabel: 'Δχ',
              result: 'Δχ = ' + Chem9.fmt(d, 2) + ' → полярная ковалентная', extra: 'угол 104,5°', intensity: 0.5, eq: m.eq, name: m.name, info: m.info };
          }
    },
    {
      "name": "металлическая (Cu)",
      "eq": "Cu → Cuⁿ⁺ + n e⁻ (электронный газ)",
      "kind": "electrons",
      "type": "table",
      "yVal": 59.6,
      "yLabel": "σ, МСм/м",
      "color": 0xf59e0b,
      "solColor": 0xfde68a,
      "info": {
        "formula": "Cu",
        "M": 63.5,
        "density": 8.96,
        "valence": "I, II",
        "sol": "металл",
        "activity": "хороший проводник",
        "ions": "ионы Cuⁿ⁺ + e⁻"
      },
      "sliders": [
        {
          "lab": "Температура, °C",
          "min": 0,
          "max": 400,
          "step": 5,
          "val": 20,
          "unit": "°C",
          "key": "ra"
        },
        {
          "lab": "Примеси, %",
          "min": 0,
          "max": 10,
          "step": 0.5,
          "val": 0.5,
          "unit": "%",
          "key": "ra"
        }
      ],
      "calc": function (s, m) {
            var sig = 59.6 * (1 - 0.002 * s.ra) * (1 - 0.08 * s.rb);
            return { y: sig, yOf: function (x) { return 59.6 * (1 - 0.002 * x) * (1 - 0.08 * s.rb); }, xMax: 400, xLabel: 't, °C', yLabel: 'σ, МСм/м',
              result: 'σ ≈ ' + Chem9.fmt(sig, 1) + ' МСм/м', extra: 'нагрев и примеси снижают проводимость', intensity: Chem9.clamp(sig / 60, 0.2, 1), eq: m.eq, name: m.name, info: m.info };
          }
    }
  ]
});
})();
