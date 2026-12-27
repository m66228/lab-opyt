/* Химия 9 — Простые вещества металлы. Сплавы. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "бронза Cu–Sn",
      "eq": "бронза: Cu + Sn (обычно 80–90 % Cu)",
      "kind": "allotrope",
      "type": "table",
      "color": 0xb45309,
      "solColor": 0xfdba74,
      "info": {
        "formula": "Cu+Sn",
        "M": 63.5,
        "density": 8.7,
        "valence": "Cu II",
        "sol": "сплав",
        "activity": "твёрже меди",
        "ions": "Cu, Sn"
      },
      "sliders": [
        {
          "lab": "Доля Cu, %",
          "min": 70,
          "max": 95,
          "step": 1,
          "val": 88,
          "unit": "%"
        },
        {
          "lab": "Доля Sn, %",
          "min": 5,
          "max": 30,
          "step": 1,
          "val": 12,
          "unit": "%"
        }
      ],
      "calc": function (s,m){ var rho=8.96*s.ra/100+7.31*s.rb/100; return { y:rho, yOf:function(x){return 8.96*x/100+7.31*s.rb/100;}, xMax:95, xLabel:'Cu, %', yLabel:'ρ, г/см³', result:'ρ≈'+Chem9.fmt(rho,2)+' г/см³', extra:'w(Cu)='+s.ra+' %', intensity:0.7, eq:m.eq, name:m.name, info:m.info }; }
    },
    {
      "name": "латунь Cu–Zn",
      "eq": "латунь: Cu + Zn",
      "kind": "allotrope",
      "type": "table",
      "color": 0xca8a04,
      "solColor": 0xfde047,
      "info": {
        "formula": "Cu+Zn",
        "M": 63.5,
        "density": 8.4,
        "valence": "Cu II",
        "sol": "сплав",
        "activity": "хорошо обрабатывается",
        "ions": "Cu, Zn"
      },
      "sliders": [
        {
          "lab": "Доля Cu, %",
          "min": 60,
          "max": 90,
          "step": 1,
          "val": 70,
          "unit": "%"
        },
        {
          "lab": "Доля Zn, %",
          "min": 10,
          "max": 40,
          "step": 1,
          "val": 30,
          "unit": "%"
        }
      ],
      "calc": function (s,m){ var rho=8.96*s.ra/100+7.14*s.rb/100; return { y:rho, yOf:function(x){return 8.96*x/100+7.14*s.rb/100;}, xMax:90, xLabel:'Cu, %', yLabel:'ρ, г/см³', result:'ρ≈'+Chem9.fmt(rho,2)+' г/см³', extra:'w(Zn)='+s.rb+' %', intensity:0.65, eq:m.eq, name:m.name, info:m.info }; }
    },
    {
      "name": "сталь Fe–C",
      "eq": "сталь: Fe + 0,02–2,14 % C",
      "kind": "allotrope",
      "type": "table",
      "color": 0x64748b,
      "solColor": 0x94a3b8,
      "info": {
        "formula": "Fe+C",
        "M": 56,
        "density": 7.8,
        "valence": "Fe II/III",
        "sol": "сплав",
        "activity": "углерод повышает твёрдость",
        "ions": "Fe, C"
      },
      "sliders": [
        {
          "lab": "Доля C, %",
          "min": 0.1,
          "max": 2,
          "step": 0.1,
          "val": 0.8,
          "unit": "%"
        },
        {
          "lab": "Температура закалки, °C",
          "min": 400,
          "max": 900,
          "step": 10,
          "val": 800,
          "unit": "°C"
        }
      ],
      "calc": function (s,m){ var hard=3+4*s.ra; return { y:hard, yOf:function(x){return 3+4*x;}, xMax:2, xLabel:'C, %', yLabel:'твёрдость отн.', result:'H отн.≈'+Chem9.fmt(hard,1)+' (растёт с % C)', extra:'закалка '+s.rb+' °C', intensity:Chem9.clamp(hard/12,0.2,1), eq:m.eq, name:m.name, info:m.info }; }
    }
  ]
});
})();
