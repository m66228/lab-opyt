/* Химия 9 — Углерод. Аллотропия. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "алмаз",
      "eq": "C(алмаз): тетраэдр, σ-связи, изолятор",
      "kind": "allotrope",
      "type": "table",
      "color": 0xe2e8f0,
      "solColor": 0xf8fafc,
      "info": {
        "formula": "C",
        "M": 12,
        "density": 3.51,
        "valence": "IV",
        "sol": "не растворим",
        "activity": "твёрдость 10",
        "ions": "C"
      },
      "sliders": [
        {
          "lab": "Твёрдость Мооса",
          "min": 8,
          "max": 10,
          "step": 0.1,
          "val": 10,
          "unit": ""
        },
        {
          "lab": "Температура, °C",
          "min": 20,
          "max": 1000,
          "step": 10,
          "val": 25,
          "unit": "°C"
        }
      ],
      "calc": function (s,m){ return { y:s.ra, yOf:function(x){return x;}, xMax:10, xLabel:'H', yLabel:'твёрдость', result:'ρ=3,51 г/см³; не проводит ток', extra:'каждая связь sp³', intensity:0.9, eq:m.eq, name:m.name, info:m.info }; }
    },
    {
      "name": "графит",
      "eq": "C(графит): слои, sp², проводит ток",
      "kind": "allotrope",
      "type": "table",
      "color": 0x334155,
      "solColor": 0x64748b,
      "info": {
        "formula": "C",
        "M": 12,
        "density": 2.27,
        "valence": "IV",
        "sol": "не растворим",
        "activity": "скользкий, проводник",
        "ions": "C + e⁻ в слоях"
      },
      "sliders": [
        {
          "lab": "Твёрдость Мооса",
          "min": 1,
          "max": 3,
          "step": 0.1,
          "val": 1.5,
          "unit": ""
        },
        {
          "lab": "Проводимость отн.",
          "min": 1,
          "max": 10,
          "step": 1,
          "val": 8,
          "unit": ""
        }
      ],
      "calc": function (s,m){ return { y:s.rb, yOf:function(x){return s.rb;}, xMax:3, xLabel:'H', yLabel:'σ отн.', result:'ρ=2,27; σ отн.='+s.rb, extra:'слои связаны ван-дер-ваальсом', intensity:0.5, eq:m.eq, name:m.name, info:m.info }; }
    },
    {
      "name": "карбин",
      "eq": "C(карбин): цепочки −C≡C−",
      "kind": "allotrope",
      "type": "table",
      "color": 0x22c55e,
      "solColor": 0x86efac,
      "info": {
        "formula": "C",
        "M": 12,
        "density": 3.2,
        "valence": "IV",
        "sol": "редко",
        "activity": "sp-гибридизация",
        "ions": "C"
      },
      "sliders": [
        {
          "lab": "Длина цепи, усл.",
          "min": 2,
          "max": 20,
          "step": 1,
          "val": 8,
          "unit": ""
        },
        {
          "lab": "Температура, °C",
          "min": 20,
          "max": 400,
          "step": 10,
          "val": 25,
          "unit": "°C"
        }
      ],
      "calc": function (s,m){ return { y:s.ra, yOf:function(x){return x;}, xMax:20, xLabel:'n', yLabel:'длина', result:'цепочечный углерод, sp', extra:'M=12 г/моль', intensity:0.4, eq:m.eq, name:m.name, info:m.info }; }
    }
  ]
});
})();
