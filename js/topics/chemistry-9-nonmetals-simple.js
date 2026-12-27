/* Химия 9 — Простые вещества неметаллы. Аллотропия. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "O₂ / O₃",
      "eq": "3O₂ ⇌(разряд) 2O₃",
      "kind": "gas",
      "type": "mass",
      "inM": 32,
      "inCoeff": 3,
      "outCoeff": 2,
      "outM": 48,
      "color": 0x38bdf8,
      "solColor": 0x7dd3fc,
      "gasColor": 0xa5b4fc,
      "info": {
        "formula": "O₃",
        "M": 48,
        "density": 0.002,
        "valence": "O II",
        "sol": "озон лучше O₂",
        "activity": "сильный окислитель",
        "ions": "O₃"
      },
      "sliders": [
        {
          "lab": "Масса O₂, г",
          "min": 1,
          "max": 32,
          "step": 0.5,
          "val": 9.6,
          "unit": "г"
        },
        {
          "lab": "Энергия разряда, усл.",
          "min": 0,
          "max": 10,
          "step": 1,
          "val": 6,
          "unit": ""
        }
      ],
      "calc": function (s,m){ var n=s.ra/32, y=n*2/3*48*(s.rb/10); return { y:y, yOf:function(x){return x/32*2/3*48*(s.rb/10);}, xMax:32, xLabel:'m(O₂), г', yLabel:'m(O₃), г', result:'m(O₃)='+Chem9.fmt(y,2)+' г', extra:'аллотропы кислорода', intensity:Chem9.clamp(s.rb/10,0.1,1), eq:m.eq, name:m.name, info:m.info }; }
    },
    {
      "name": "P белый / красный",
      "eq": "P₄ (белый) →(t°) Pₙ (красный)",
      "kind": "flame",
      "type": "table",
      "color": 0xfef3c7,
      "solColor": 0xfecaca,
      "info": {
        "formula": "P₄",
        "M": 124,
        "density": 1.82,
        "valence": "III, V",
        "sol": "белый ядовит",
        "activity": "белый самовоспламеняется",
        "ions": "P₄"
      },
      "sliders": [
        {
          "lab": "Температура, °C",
          "min": 20,
          "max": 300,
          "step": 5,
          "val": 40,
          "unit": "°C"
        },
        {
          "lab": "Масса P, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 4,
          "unit": "г"
        }
      ],
      "calc": function (s,m){ var white=s.ra<50; return { y:s.rb, yOf:function(x){return s.rb;}, xMax:300, xLabel:'t, °C', yLabel:'m, г', result: white?'белый P₄, ρ=1,82; t пл. 44 °C':'красный Pₙ, менее активен', extra:'M(P₄)=124 г/моль', intensity: white?0.9:0.4, eq:m.eq, name:m.name, info:m.info }; }
    },
    {
      "name": "C алмаз / графит",
      "eq": "C(алмаз) ⇌ C(графит)",
      "kind": "allotrope",
      "type": "table",
      "color": 0x334155,
      "solColor": 0x94a3b8,
      "info": {
        "formula": "C",
        "M": 12,
        "density": 3.51,
        "valence": "IV",
        "sol": "не растворим",
        "activity": "алмаз — изолятор, графит — проводник",
        "ions": "C"
      },
      "sliders": [
        {
          "lab": "Доля графита, %",
          "min": 0,
          "max": 100,
          "step": 1,
          "val": 50,
          "unit": "%"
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
      "calc": function (s,m){ var hard=10-0.09*s.ra, sig=0.001+0.1*s.ra; return { y:hard, yOf:function(x){return 10-0.09*x;}, xMax:100, xLabel:'графит, %', yLabel:'твёрдость Мооса', result:'H≈'+Chem9.fmt(hard,1)+'; σ отн.='+Chem9.fmt(sig,2), extra:'алмаз ρ=3,51; графит ρ=2,27', intensity:Chem9.clamp(hard/10,0.2,1), eq:m.eq, name:m.name, info:m.info }; }
    }
  ]
});
})();
