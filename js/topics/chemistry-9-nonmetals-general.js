/* Химия 9 — Общая характеристика неметаллов. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "O",
      "eq": "O: 1s² 2s² 2p⁴  (VIA, период 2)",
      "kind": "ions",
      "type": "table",
      "color": 0xef4444,
      "solColor": 0xfca5a5,
      "info": {
        "formula": "O",
        "M": 16,
        "density": 0.0014,
        "valence": "II",
        "sol": "O₂ плохо в воде",
        "activity": "χ = 3,5",
        "ions": "O²⁻"
      },
      "sliders": [
        {
          "lab": "χ ×10",
          "min": 20,
          "max": 40,
          "step": 1,
          "val": 35,
          "unit": ""
        },
        {
          "lab": "Радиус, пм",
          "min": 40,
          "max": 120,
          "step": 1,
          "val": 60,
          "unit": "пм"
        }
      ],
      "calc": function (s,m){ var chi=s.ra/10; return { y: chi, yOf:function(x){return x/10;}, xMax:40, xLabel:'χ×10', yLabel:'χ', result:'χ='+Chem9.fmt(chi,1)+'; r='+s.rb+' пм', extra:'неметалл VIA', intensity:chi/4, eq:m.eq, name:m.name, info:m.info }; }
    },
    {
      "name": "S",
      "eq": "S: …3s² 3p⁴  (VIA, период 3)",
      "kind": "ions",
      "type": "table",
      "color": 0xf59e0b,
      "solColor": 0xfde68a,
      "info": {
        "formula": "S",
        "M": 32,
        "density": 2.07,
        "valence": "II, IV, VI",
        "sol": "не растворима в воде",
        "activity": "χ = 2,5",
        "ions": "S²⁻ / SO₃²⁻ / SO₄²⁻"
      },
      "sliders": [
        {
          "lab": "χ ×10",
          "min": 20,
          "max": 40,
          "step": 1,
          "val": 25,
          "unit": ""
        },
        {
          "lab": "Радиус, пм",
          "min": 80,
          "max": 140,
          "step": 1,
          "val": 104,
          "unit": "пм"
        }
      ],
      "calc": function (s,m){ var chi=s.ra/10; return { y: chi, yOf:function(x){return x/10;}, xMax:40, xLabel:'χ×10', yLabel:'χ', result:'χ='+Chem9.fmt(chi,1)+'; r='+s.rb+' пм', extra:'S менее активна, чем O', intensity:0.45, eq:m.eq, name:m.name, info:m.info }; }
    },
    {
      "name": "Cl",
      "eq": "Cl: …3s² 3p⁵  (VIIA)",
      "kind": "ions",
      "type": "table",
      "color": 0x22c55e,
      "solColor": 0x86efac,
      "info": {
        "formula": "Cl",
        "M": 35.5,
        "density": 0.0032,
        "valence": "I, VII",
        "sol": "Cl₂ умеренно",
        "activity": "χ = 3,0",
        "ions": "Cl⁻"
      },
      "sliders": [
        {
          "lab": "χ ×10",
          "min": 20,
          "max": 40,
          "step": 1,
          "val": 30,
          "unit": ""
        },
        {
          "lab": "Радиус, пм",
          "min": 70,
          "max": 130,
          "step": 1,
          "val": 99,
          "unit": "пм"
        }
      ],
      "calc": function (s,m){ var chi=s.ra/10; return { y: chi, yOf:function(x){return x/10;}, xMax:40, xLabel:'χ×10', yLabel:'χ', result:'χ='+Chem9.fmt(chi,1)+'; r='+s.rb+' пм', extra:'галоген', intensity:0.7, eq:m.eq, name:m.name, info:m.info }; }
    }
  ]
});
})();
