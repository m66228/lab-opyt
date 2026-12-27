/* Химия 9 — Важнейшие соединения железа. Реальная интерактивная тема (не шаблон). */
(function () {
  'use strict';
  if (!window.Chem9) return;
  Chem9.run({
  "modes": [
    {
      "name": "FeO",
      "eq": "FeO + 2HCl → FeCl₂ + H₂O",
      "kind": "solution",
      "type": "lim2",
      "aM": 72,
      "aCoeff": 1,
      "bM": 36.5,
      "bCoeff": 2,
      "outM": 127,
      "outCoeff": 1,
      "aName": "FeO",
      "bName": "HCl",
      "color": 0x94a3b8,
      "solColor": 0xd1d5db,
      "info": {
        "formula": "FeO",
        "M": 72,
        "density": 5.7,
        "valence": "Fe +2",
        "sol": "основный оксид",
        "activity": "зеленоватый раствор Fe²⁺",
        "ions": "Fe²⁺",
        "solCol": "бледно-зелёный"
      },
      "sliders": [
        {
          "lab": "Масса FeO, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 7.2,
          "unit": "г"
        },
        {
          "lab": "Масса HCl, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 7.3,
          "unit": "г"
        }
      ]
    },
    {
      "name": "Fe₂O₃",
      "eq": "Fe₂O₃ + 6HCl → 2FeCl₃ + 3H₂O",
      "kind": "solution",
      "type": "lim2",
      "aM": 160,
      "aCoeff": 1,
      "bM": 36.5,
      "bCoeff": 6,
      "outM": 162.5,
      "outCoeff": 2,
      "aName": "Fe₂O₃",
      "bName": "HCl",
      "color": 0xef4444,
      "solColor": 0xfbbf24,
      "info": {
        "formula": "Fe₂O₃",
        "M": 160,
        "density": 5.24,
        "valence": "Fe +3",
        "sol": "гематит",
        "activity": "буро-жёлтый Fe³⁺",
        "ions": "Fe³⁺",
        "solCol": "жёлто-бурый"
      },
      "sliders": [
        {
          "lab": "Масса Fe₂O₃, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 8,
          "unit": "г"
        },
        {
          "lab": "Масса HCl, г",
          "min": 1,
          "max": 30,
          "step": 0.5,
          "val": 10.95,
          "unit": "г"
        }
      ]
    },
    {
      "name": "Fe(OH)₂",
      "eq": "Fe²⁺ + 2OH⁻ → Fe(OH)₂↓ (зелёный)",
      "kind": "ppt",
      "type": "lim2",
      "aM": 198,
      "aCoeff": 1,
      "bM": 40,
      "bCoeff": 2,
      "outM": 90,
      "outCoeff": 1,
      "aName": "FeSO₄",
      "bName": "NaOH",
      "color": 0x22c55e,
      "solColor": 0x86efac,
      "pptColor": 0x4ade80,
      "info": {
        "formula": "Fe(OH)₂",
        "M": 90,
        "density": 3.4,
        "valence": "Fe +2",
        "sol": "нерастворим",
        "activity": "зелёный осадок буреет на воздухе",
        "ions": "Fe²⁺ + OH⁻",
        "ppt": "зелёный Fe(OH)₂"
      },
      "sliders": [
        {
          "lab": "Масса FeSO₄, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 7.6,
          "unit": "г"
        },
        {
          "lab": "Масса NaOH, г",
          "min": 1,
          "max": 12,
          "step": 0.5,
          "val": 4,
          "unit": "г"
        }
      ]
    },
    {
      "name": "Fe(OH)₃ / SCN⁻",
      "eq": "Fe³⁺ + 3SCN⁻ → Fe(SCN)₃ (кроваво-красный)",
      "kind": "solution",
      "type": "lim2",
      "aM": 270,
      "aCoeff": 1,
      "bM": 97,
      "bCoeff": 3,
      "outM": 230,
      "outCoeff": 1,
      "aName": "FeCl₃",
      "bName": "KSCN",
      "color": 0xb91c1c,
      "solColor": 0xdc2626,
      "info": {
        "formula": "Fe(SCN)₃",
        "M": 230,
        "density": 1,
        "valence": "Fe +3",
        "sol": "качественная на Fe³⁺",
        "activity": "кроваво-красный",
        "ions": "Fe³⁺ + SCN⁻",
        "solCol": "кроваво-красный"
      },
      "sliders": [
        {
          "lab": "Масса FeCl₃, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 8.1,
          "unit": "г"
        },
        {
          "lab": "Масса KSCN, г",
          "min": 1,
          "max": 20,
          "step": 0.5,
          "val": 9.7,
          "unit": "г"
        }
      ]
    }
  ]
});
})();
