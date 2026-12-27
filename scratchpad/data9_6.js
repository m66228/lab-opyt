const { writeTopic } = require('./gen9core.js');
const ROOT = '/b/Downloads/3d-laboratory-website-skeleton';

const SPECS = [
{
 id:'water-hardness', title:'Качественное обнаружение ионов кальция и бария. Жёсткость воды', para:'§42',
 conclusion:'Жёсткость воды обусловлена ионами Ca²⁺ и Mg²⁺.',
 problem:'Запишите реакцию устранения жёсткости.',
 steps:['Ca^2+ + CO3^2- → CaCO3↓.'],
 answer:'Na2CO3 + CaCl2 → CaCO3↓ + 2NaCl.',
 modes:['Ca²⁺','Ba²⁺'],
 sliders:[['Жёсткость, °Ж',0,20,8],['Температура, °C',0,100,25]],
 eq:'Ca²⁺ + CO3²⁻ → CaCO3↓',
 colors:[0x22c55e,0x7c3aed],
},
{
 id:'aluminum', title:'Алюминий', para:'§43',
 conclusion:'Алюминий амфотерен: реагирует и с кислотами, и со щелочами.',
 problem:'Запишите реакцию Al + NaOH.',
 steps:['2Al + 2NaOH + 6H2O → 2Na[Al(OH)4] + 3H2.'],
 answer:'2Al + 2NaOH + 6H2O → 2Na[Al(OH)4] + 3H2↑.',
 modes:['кислота','щёлочь'],
 sliders:[['Активность',1,10,6],['Температура, °C',0,100,25]],
 eq:'Al амфотерен',
 colors:[0xef4444,0x3b82f6],
},
{
 id:'aluminum-compounds', title:'Оксид и гидроксид алюминия. Соли алюминия', para:'§44',
 conclusion:'Al2O3 и Al(OH)3 — амфотерные.',
 problem:'Запишите реакцию Al(OH)3 + HCl.',
 steps:['Al(OH)3 + 3HCl → AlCl3 + 3H2O.'],
 answer:'Al(OH)3 + 3HCl → AlCl3 + 3H2O.',
 modes:['Al2O3','Al(OH)3'],
 sliders:[['Концентрация',1,100,30],['Температура, °C',0,100,25]],
 eq:'Al(OH)3 + 3H+ → Al^3+ + 3H2O',
 colors:[0x94a3b8,0x3b82f6],
},
{
 id:'iron', title:'Железо', para:'§45',
 conclusion:'Железо реагирует с неметаллами и водой; корродирует.',
 problem:'Запишите реакцию Fe + Cl2.',
 steps:['2Fe + 3Cl2 → 2FeCl3.'],
 answer:'2Fe + 3Cl2 → 2FeCl3.',
 modes:['O2','Cl2','S','H2O'],
 sliders:[['Активность',1,10,5],['Температура, °C',0,100,25]],
 eq:'2Fe + 3Cl2 → 2FeCl3',
 colors:[0xef4444,0x22c55e,0xf59e0b,0x3b82f6],
},
{
 id:'iron-compounds', title:'Важнейшие соединения железа', para:'§46',
 conclusion:'Fe²⁺ и Fe³⁺ различаются цветом осадков и реакциями.',
 problem:'Провести качественную реакцию на Fe³⁺.',
 steps:['Fe³⁺ + 3SCN- → Fe(SCN)3 (красный).'],
 answer:'Fe³⁺ + 3SCN⁻ → Fe(SCN)3 (кроваво-красный).',
 modes:['FeO','Fe2O3','Fe(OH)2','Fe(OH)3'],
 sliders:[['Концентрация',1,100,30],['Температура, °C',0,100,25]],
 eq:'Fe³⁺ + 3SCN⁻ → Fe(SCN)3',
 colors:[0x94a3b8,0xef4444,0x22c55e,0xf59e0b],
},
{
 id:'iron-production', title:'Получение железа', para:'§47',
 conclusion:'Железо получают восстановлением оксидов в доменной печи.',
 problem:'Запишите восстановление Fe2O3.',
 steps:['Fe2O3 + 3CO → 2Fe + 3CO2.'],
 answer:'Fe2O3 + 3CO → 2Fe + 3CO2.',
 modes:['доменный процесс'],
 sliders:[['Температура, °C',500,2000,1200],['Состав шихты, %',1,100,60]],
 eq:'Fe2O3 + 3CO → 2Fe + 3CO2',
 colors:[0xef4444,0x94a3b8],
},
];

for (const s of SPECS) writeTopic(ROOT, s);
console.log('batch6 done', SPECS.length);
