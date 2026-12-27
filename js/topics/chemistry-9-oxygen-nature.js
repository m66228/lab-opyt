/* Химия 9 — Кислород в природе. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "фотосинтез",
      "eq": "6CO₂ + 6H₂O →(свет, хлорофилл) C₆H₁₂O₆ + 6O₂",
      "kind": "gas",
      "type": "gas",
      "inM": 44,
      "inCoeff": 6,
      "outCoeff": 6,
      "color": 0x22c55e,
      "solColor": 0x86efac,
      "gasColor": 0x7dd3fc,
      "info": {
        "formula": "O₂",
        "M": 32,
        "density": 0.0014,
        "valence": "O 0",
        "sol": "воздух 21 %",
        "activity": "продукт фотосинтеза",
        "ions": "O₂"
      },
      "sliders": [
        {
          "lab": "Масса CO₂, г",
          "min": 1,
          "max": 88,
          "step": 1,
          "val": 26.4,
          "unit": "г"
        },
        {
          "lab": "Освещённость, усл.",
          "min": 0,
          "max": 10,
          "step": 1,
          "val": 8,
          "unit": ""
        }
      ],
      "calc": function (s,m){ var n=s.ra/44, v=n*22.4*(s.rb/10); return { y:v, yOf:function(x){return x/44*22.4*(s.rb/10);}, xMax:88, xLabel:'m(CO₂), г', yLabel:'V(O₂), л', result:'V(O₂)='+Chem9.fmt(v,2)+' л', extra:s.rb<2?'темно: реакция почти не идёт':'свет, хлорофилл', intensity:Chem9.clamp(s.rb/10,0.05,1), eq:m.eq, name:m.name, info:m.info }; }
    },
    {
      "name": "озоновый слой",
      "eq": "O₂ + hν → 2O;  O + O₂ → O₃",
      "kind": "gas",
      "type": "table",
      "color": 0x3b82f6,
      "solColor": 0x818cf8,
      "gasColor": 0xa5b4fc,
      "info": {
        "formula": "O₃",
        "M": 48,
        "density": 0.002,
        "valence": "O II",
        "sol": "стратосфера 15–30 км",
        "activity": "поглощает УФ",
        "ions": "O₃"
      },
      "sliders": [
        {
          "lab": "Высота, км",
          "min": 5,
          "max": 50,
          "step": 1,
          "val": 22,
          "unit": "км"
        },
        {
          "lab": "УФ-индекс",
          "min": 1,
          "max": 12,
          "step": 1,
          "val": 6,
          "unit": ""
        }
      ],
      "calc": function (s,m){ var peak=Math.exp(-Math.pow((s.ra-22)/8,2)); return { y:peak*10, yOf:function(x){return Math.exp(-Math.pow((x-22)/8,2))*10;}, xMax:50, xLabel:'h, км', yLabel:'[O₃] отн.', result:'максимум O₃ около 20–25 км', extra:'УФ-индекс '+s.rb, intensity:Chem9.clamp(peak,0.1,1), eq:m.eq, name:m.name, info:m.info }; }
    }
  ]
});
})();
