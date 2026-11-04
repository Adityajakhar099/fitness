/**
 * Journey of the Coach — Content Configuration
 * Fully editable data structures for 3D Folding Text and 3D Card Carousel
 */

export const FOLDING_TEXT_ROWS = [
  {
    id: 'row-1',
    direction: 'left',
    speedMultiplier: 1.0,
    segments: [
      { text: 'DISCIPLINE.', highlight: false },
      { text: 'SHOW UP.', highlight: true },
      { text: 'DO THE WORK.', highlight: false },
    ],
  },
  {
    id: 'row-2',
    direction: 'right',
    speedMultiplier: 1.15,
    segments: [
      { text: 'CONSISTENCY.', highlight: false },
      { text: 'SMALL STEPS.', highlight: false },
      { text: 'EVERY DAY.', highlight: true },
    ],
  },
  {
    id: 'row-3',
    direction: 'left',
    speedMultiplier: 0.9,
    segments: [
      { text: 'RESILIENCE.', highlight: false },
      { text: 'ADAPT.', highlight: false },
      { text: 'KEEP MOVING.', highlight: true },
    ],
  },
  {
    id: 'row-4',
    direction: 'right',
    speedMultiplier: 1.25,
    segments: [
      { text: 'PROGRESS.', highlight: false },
      { text: 'BUILD.', highlight: false },
      { text: 'BECOME STRONGER.', highlight: true },
    ],
  },
];

export const JOURNEY_CARDS = [
  {
    id: 'card-01',
    number: '01',
    phase: 'ORIGIN',
    title: 'THE BEGINNING',
    quote: 'Every champion once stood outside a quiet room full of cold iron.',
    story:
      'The journey never starts with applause or certainty. It begins in an empty room, standing before the rack, realizing that lasting transformation begins the moment you decide to step through the door.',
    image: '/images/journey/card-01.jpg',
  },
  {
    id: 'card-02',
    number: '02',
    phase: 'RESOLVE',
    title: 'THE DECISION',
    quote: 'Commitment is honoring what you promised, long after the emotion fades.',
    story:
      'Wrapping the wrists, cinching the belt, and silencing the internal negotiations. The decision isn’t made once—it is renewed every single day you choose effort over comfort.',
    image: '/images/journey/card-02.jpg',
  },
  {
    id: 'card-03',
    number: '03',
    phase: 'INITIATION',
    title: 'THE FIRST REP',
    quote: 'The bar never lies. It weighs exactly what it weighs.',
    story:
      'Hands on the cold steel knurling. Chalk hanging suspended in the beam of light. That first clean lift that establishes the standard: honest effort, zero shortcuts.',
    image: '/images/journey/card-03.jpg',
  },
  {
    id: 'card-04',
    number: '04',
    phase: 'STANDARD',
    title: 'DISCIPLINE OVER MOTIVATION',
    quote: 'Motivation is a transient spark; discipline is the trained fire.',
    story:
      'When fatigue whispers to cut the set short, discipline commands you to finish. In the solitude of the gym, character is forged repetition by repetition.',
    image: '/images/journey/card-04.jpg',
  },
  {
    id: 'card-05',
    number: '05',
    phase: 'FOUNDATION',
    title: 'BUILDING CONSISTENCY',
    quote: 'Small, unglamorous disciplines repeated daily yield extraordinary change.',
    story:
      'Recording every load, tracking recovery, timing rest intervals with clockwork precision. Great physiques aren’t made in a weekend; they are assembled day by patient day.',
    image: '/images/journey/card-05.jpg',
  },
  {
    id: 'card-06',
    number: '06',
    phase: 'MASTERY',
    title: 'LEARNING THE CRAFT',
    quote: 'Strength without mastery of technique is only borrowed power.',
    story:
      'Understanding leverage, torque, tension, and biomechanics. Respecting the barbell as an instrument of precision rather than merely heavy iron.',
    image: '/images/journey/card-06.jpg',
  },
  {
    id: 'card-07',
    number: '07',
    phase: 'CRUCIBLE',
    title: 'THROUGH THE SETBACKS',
    quote: 'The weight teaches you humility before it grants you authority.',
    story:
      'Tough days in the shadows, plateaus, and moments where progress seems stalled. The true test of an athlete is catching your breath and stepping back up tomorrow.',
    image: '/images/journey/card-07.jpg',
  },
  {
    id: 'card-08',
    number: '08',
    phase: 'EVOLUTION',
    title: 'REFINING THE PROCESS',
    quote: 'Strip away the noise until only what produces results remains.',
    story:
      'Optimizing nutrition, tailoring recovery protocols, and designing structured systems. When science and relentless execution meet, progress becomes predictable.',
    image: '/images/journey/card-08.jpg',
  },
  {
    id: 'card-09',
    number: '09',
    phase: 'ELEVATION',
    title: 'STRONGER EVERY DAY',
    quote: 'True power is built in quiet grit and proven under maximum pressure.',
    story:
      'Under the heavy bar with the chains rattling. Looking back at where you started and realizing that your limits were merely self-imposed milestones.',
    image: '/images/journey/card-09.jpg',
  },
  {
    id: 'card-10',
    number: '10',
    phase: 'HORIZON',
    title: 'THE JOURNEY CONTINUES',
    quote: 'There is no final finish line. The standard only elevates.',
    story:
      'Every peak reached reveals a higher summit. The journey of discipline does not end with a single victory; it becomes a lifelong way of living and coaching.',
    image: '/images/journey/card-10.jpg',
  },
];
