/* Химия 9 — Азот. Аммиак. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "N₂",
      "eq": "N₂ + 3H₂ ⇌(t°, p, Fe) 2NH₃",
      "kind": "gas",
      "type": "lim2",
      "aIsVol": true,
      "aM": 28,
      "aCoeff": 1,
      "bIsVol": true,
      "bCoeff": 3,
      "outIsVol": true,
      "outCoeff": 2,
      "aName": "N₂",
      "bName": "H₂",
      "needHeat": 400,
      "color": 0x3b82f6,
      "solColor": 0x93c5fd,
      "gasColor": 0xe0f2fe,
      "info": {
        "formula": "N₂",
        "M": 28,
        "density": 0.00125,
        "valence": "N 0",
        "sol": "инертен",
        "activity": "тройная связь",
        "ions": "N₂"
      },
      "sliders": [
        {
          "lab": "Объём N₂, л",
          "min": 1,
          "max": 30,
          "step": 0.5,
          "val": 5.6,
          "unit": "л"
        },
        {
          "lab": "Объём H₂, л",
          "min": 1,
          "max": 40,
          "step": 0.5,
          "val": 16.8,
          "unit": "л"
        }
      ],
      "calc": function (s,m){ var nN=s.ra/22.4, nH=s.rb/22.4, n=Math.min(nN, nH/3)*2, hf=s.rb?1:1; var v=n*22.4; return { y:v, yOf:function(x){ var nn=x/22.4; return Math.min(nn, nH/3)*2*22.4; }, xMax:30, xLabel:'V(N₂), л', yLabel:'V(NH₃), л', result:'V(NH₃)='+Chem9.fmt(v,2)+' л (равновесие, Fe, t°, p)', extra:'n(N₂)='+Chem9.fmt(nN,3), intensity:Chem9.clamp(n,0.1,1), eq:m.eq, name:m.name, info:m.info }; }
    },
    {
      "name": "NH₃",
      "eq": "NH₃ + H₂O ⇌ NH₄⁺ + OH⁻",
      "kind": "solution",
      "type": "pH",
      "base": true,
      "color": 0x22c55e,
      "solColor": 0xbbf7d0,
      "info": {
        "formula": "NH₃",
        "M": 17,
        "density": 0.00077,
        "valence": "N −3",
        "sol": "очень хорошо в воде",
        "activity": "слабое основание",
        "ions": "NH₄⁺ + OH⁻"
      },
      "sliders": [
        {
          "lab": "C(NH₃), ммоль/л",
          "min": 1,
          "max": 100,
          "step": 1,
          "val": 20,
          "unit": ""
        },
        {
          "lab": "Температура, °C",
          "min": 0,
          "max": 50,
          "step": 1,
          "val": 20,
          "unit": "°C"
        }
      ]
    }
  ]
});
})();
