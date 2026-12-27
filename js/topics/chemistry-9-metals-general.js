/* Химия 9 — Общая характеристика металлов. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "металл Fe",
      "eq": "Fe → Fe²⁺ + 2e⁻",
      "kind": "electrons",
      "type": "table",
      "color": 0x94a3b8,
      "solColor": 0xcbd5e1,
      "info": {
        "formula": "Fe",
        "M": 56,
        "density": 7.87,
        "valence": "II, III",
        "sol": "металл",
        "activity": "проводник, пластичен",
        "ions": "Fe²⁺ + e⁻"
      },
      "sliders": [
        {
          "lab": "Проводимость отн.",
          "min": 1,
          "max": 10,
          "step": 1,
          "val": 9,
          "unit": ""
        },
        {
          "lab": "Пластичность отн.",
          "min": 1,
          "max": 10,
          "step": 1,
          "val": 8,
          "unit": ""
        }
      ],
      "calc": function (s,m){ return { y:s.ra, yOf:function(x){return x;}, xMax:10, xLabel:'σ', yLabel:'σ отн.', result:'ρ=7,87 г/см³; металл', extra:'пластичность '+s.rb, intensity:Chem9.clamp(s.ra/10,0.2,1), eq:m.eq, name:m.name, info:m.info }; }
    },
    {
      "name": "неметалл O₂",
      "eq": "O₂ + 4e⁻ → 2O²⁻",
      "kind": "ions",
      "type": "table",
      "color": 0x3b82f6,
      "solColor": 0x93c5fd,
      "info": {
        "formula": "O₂",
        "M": 32,
        "density": 0.0014,
        "valence": "II",
        "sol": "газ",
        "activity": "окислитель, χ=3,5",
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
          "max": 80,
          "step": 1,
          "val": 60,
          "unit": "пм"
        }
      ],
      "calc": function (s,m){ return { y:s.ra/10, yOf:function(x){return x/10;}, xMax:40, xLabel:'χ×10', yLabel:'χ', result:'неметалл, χ='+Chem9.fmt(s.ra/10,1), extra:'r='+s.rb+' пм', intensity:0.6, eq:m.eq, name:m.name, info:m.info }; }
    }
  ]
});
})();
