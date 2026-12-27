/* Химия 9 — Кислород. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "получение O₂",
      "eq": "2KMnO₄ →(t°) K₂MnO₄ + MnO₂ + O₂↑",
      "kind": "gas",
      "type": "gas",
      "inM": 158,
      "inCoeff": 2,
      "outCoeff": 1,
      "needHeat": 200,
      "color": 0x7e22ce,
      "solColor": 0xa855f7,
      "pptColor": 0x78350f,
      "gasColor": 0x7dd3fc,
      "info": {
        "formula": "KMnO₄",
        "M": 158,
        "density": 2.7,
        "valence": "Mn +7",
        "sol": "хорошо, фиолетовый",
        "activity": "окислитель",
        "ions": "K⁺ + MnO₄⁻",
        "ppt": "MnO₂ бурый",
        "solCol": "фиолетовый"
      },
      "sliders": [
        {
          "lab": "Масса KMnO₄, г",
          "min": 1,
          "max": 50,
          "step": 0.5,
          "val": 15.8,
          "unit": "г"
        },
        {
          "lab": "Температура, °C",
          "min": 20,
          "max": 300,
          "step": 5,
          "val": 240,
          "unit": "°C"
        }
      ]
    },
    {
      "name": "горение C",
      "eq": "C + O₂ →(t°) CO₂",
      "kind": "flame",
      "type": "lim2",
      "aM": 12,
      "aCoeff": 1,
      "bIsVol": true,
      "bM": 32,
      "bCoeff": 1,
      "outM": 44,
      "outCoeff": 1,
      "outIsVol": true,
      "aName": "C",
      "bName": "O₂",
      "needHeat": 400,
      "color": 0x334155,
      "solColor": 0x64748b,
      "gasColor": 0xe2e8f0,
      "info": {
        "formula": "CO₂",
        "M": 44,
        "density": 0.002,
        "valence": "C +4",
        "sol": "газ",
        "activity": "кислотный оксид",
        "ions": "CO₂"
      },
      "sliders": [
        {
          "lab": "Масса C, г",
          "min": 0.5,
          "max": 12,
          "step": 0.5,
          "val": 3,
          "unit": "г"
        },
        {
          "lab": "Объём O₂, л",
          "min": 1,
          "max": 30,
          "step": 0.5,
          "val": 5.6,
          "unit": "л"
        }
      ]
    },
    {
      "name": "горение S",
      "eq": "S + O₂ →(t°) SO₂",
      "kind": "flame",
      "type": "lim2",
      "aM": 32,
      "aCoeff": 1,
      "bIsVol": true,
      "bCoeff": 1,
      "outIsVol": true,
      "outCoeff": 1,
      "aName": "S",
      "bName": "O₂",
      "needHeat": 250,
      "color": 0xf59e0b,
      "solColor": 0xfde68a,
      "gasColor": 0xfef08a,
      "info": {
        "formula": "SO₂",
        "M": 64,
        "density": 0.0029,
        "valence": "S +4",
        "sol": "газ с запахом",
        "activity": "кислотный оксид",
        "ions": "SO₂"
      },
      "sliders": [
        {
          "lab": "Масса S, г",
          "min": 1,
          "max": 32,
          "step": 0.5,
          "val": 8,
          "unit": "г"
        },
        {
          "lab": "Объём O₂, л",
          "min": 1,
          "max": 30,
          "step": 0.5,
          "val": 5.6,
          "unit": "л"
        }
      ]
    },
    {
      "name": "горение Fe",
      "eq": "4Fe + 3O₂ →(t°) 2Fe₂O₃",
      "kind": "flame",
      "type": "lim2",
      "aM": 56,
      "aCoeff": 4,
      "bIsVol": true,
      "bCoeff": 3,
      "outM": 160,
      "outCoeff": 2,
      "aName": "Fe",
      "bName": "O₂",
      "needHeat": 500,
      "color": 0xb45309,
      "solColor": 0xf97316,
      "pptColor": 0x7f1d1d,
      "info": {
        "formula": "Fe₂O₃",
        "M": 160,
        "density": 5.24,
        "valence": "Fe +3",
        "sol": "оксид нерастворим",
        "activity": "окалина",
        "ions": "Fe³⁺, O²⁻",
        "ppt": "бурый Fe₂O₃"
      },
      "sliders": [
        {
          "lab": "Масса Fe, г",
          "min": 1,
          "max": 56,
          "step": 0.5,
          "val": 11.2,
          "unit": "г"
        },
        {
          "lab": "Объём O₂, л",
          "min": 1,
          "max": 30,
          "step": 0.5,
          "val": 6.72,
          "unit": "л"
        }
      ]
    }
  ]
});
})();
