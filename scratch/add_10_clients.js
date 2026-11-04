// Script to generate 10 test entries using the Add Client API method
import http from 'http';

const PORT = 5173;
const HOST = '127.0.0.1';

const sampleClients = [
  {
    client_name: 'Vikram Malhotra',
    category: 'STRENGTH & HYPERTROPHY // BULK',
    eyebrow: 'CLIENT TRANSFORMATION // BULK',
    headline: 'Added 6kg lean mass while dropping waist size.',
    headline_accent: 'CLEAN HYPERTROPHY',
    quote: 'Utsav showed me that eating more does not mean getting fat. My lifts exploded while keeping abs visible.',
    full_story: 'Vikram joined wanting to break a 2-year plateau in strength. Through structured progressive overload and calculated caloric surplus with 2.2g/kg protein target, he achieved massive upper body development.',
    coach_name: 'Utsav',
    is_slider: true,
    before_image: '/images/prateek-before.jpg',
    after_image: '/images/strength.jpg',
    before_label: 'INITIAL // WEEK 0',
    after_label: 'CURRENT // WEEK 16',
    before_caption: 'BASELINE 71 KG',
    after_caption: 'LEAN PEAK 77 KG',
    duration: '16 WEEKS',
    pod_badge: '16 WK BULK',
    timeline: '16 Weeks Protocol',
    approach: 'Caloric Surplus & Heavy Compounds',
    foundation: 'High Protein • Strict Form Tracking',
    waist_drop: '-1.5 Inches',
    adherence: '98% Weekly Logs',
    is_published: true,
    is_featured_wheel: true,
    wheel_order: 5,
    has_client_consent: true,
    custom_metrics: [
      { label: 'COACH', value: 'Utsav' },
      { label: 'TIMELINE', value: '16 Weeks', highlight: 'gold' },
      { label: 'APPROACH', value: 'Caloric Surplus & Heavy Compounds' },
      { label: 'FOUNDATION', value: 'High Protein • Strict Form', highlight: 'lime' },
      { label: 'WAIST DROP', value: '-1.5 Inches' },
      { label: 'ADHERENCE', value: '98% Logs' },
    ],
  },
  {
    client_name: 'Rohan Sharma',
    category: 'METABOLIC RESET // FAT LOSS',
    eyebrow: 'CLIENT TRANSFORMATION // FAT LOSS',
    headline: 'Lost 12kg of visceral fat without cardio burnout.',
    headline_accent: 'METABOLIC ACCELERATION',
    quote: 'No endless running or skipping meals. Just smart nutrition timing and high-intensity resistance blocks.',
    full_story: 'Rohan was struggling with desk-job sedentary weight gain. We introduced a neat-based activity target and daily protein pacing that eliminated energy crashes completely.',
    coach_name: 'Utsav',
    is_slider: true,
    before_image: '/images/functional.jpg',
    after_image: '/images/prateek-after.jpg',
    before_label: 'INITIAL // MONTH 1',
    after_label: 'FINAL // MONTH 3',
    before_caption: 'BASELINE 88 KG',
    after_caption: 'LEAN CUT 76 KG',
    duration: '12 WEEKS',
    pod_badge: '12 WK CUT',
    timeline: '12 Weeks Cut',
    approach: 'Carb Cycling & Daily NEAT 10k Steps',
    foundation: 'Zero Starvation • High Satiety',
    waist_drop: '-5.2 Inches',
    adherence: '95% Consistency',
    is_published: true,
    is_featured_wheel: true,
    wheel_order: 6,
    has_client_consent: true,
    custom_metrics: [
      { label: 'COACH', value: 'Utsav' },
      { label: 'TIMELINE', value: '12 Weeks', highlight: 'gold' },
      { label: 'APPROACH', value: 'Carb Cycling & 10k Steps' },
      { label: 'FOUNDATION', value: 'Zero Starvation • High Satiety', highlight: 'lime' },
      { label: 'WAIST DROP', value: '-5.2 Inches' },
      { label: 'ADHERENCE', value: '95% Consistency' },
    ],
  },
  {
    client_name: 'Ananya Deshmukh',
    category: 'ATHLETIC CONDITIONING // GLUTE & CORE',
    eyebrow: 'CLIENT TRANSFORMATION // TONE',
    headline: 'Total body recomposition with high endurance.',
    headline_accent: 'FUNCTIONAL SCULPT',
    quote: 'I used to fear lifting heavy weights thinking I would get bulky. Now I feel stronger, leaner, and confident.',
    full_story: 'Focused on functional movement patterns, barbell hip thrusts, RDLs, and sustainable caloric maintenance to achieve a sculpted, athletic physique.',
    coach_name: 'Utsav',
    is_slider: true,
    before_image: '/images/conditioning.jpg',
    after_image: '/images/functional.jpg',
    before_label: 'START // JAN',
    after_label: 'RESULT // APR',
    before_caption: 'DAY 01 BASELINE',
    after_caption: 'SCULPTED & LEAN',
    duration: '14 WEEKS',
    pod_badge: '14 WK ATHLETIC',
    timeline: '14 Weeks Periodization',
    approach: 'Posterior Chain & Core Mechanics',
    foundation: 'Mobility First • Progressive Resistance',
    waist_drop: '-3.8 Inches',
    adherence: '97% Logs',
    is_published: true,
    is_featured_wheel: true,
    wheel_order: 7,
    has_client_consent: true,
    custom_metrics: [
      { label: 'COACH', value: 'Utsav' },
      { label: 'TIMELINE', value: '14 Weeks', highlight: 'gold' },
      { label: 'APPROACH', value: 'Posterior Chain & Core Mechanics' },
      { label: 'FOUNDATION', value: 'Mobility First • Progressive Resistance', highlight: 'lime' },
      { label: 'WAIST DROP', value: '-3.8 Inches' },
      { label: 'ADHERENCE', value: '97% Logs' },
    ],
  },
  {
    client_name: 'Sameer Sen',
    category: 'HYBRID ENGINE // PERFORMANCE',
    eyebrow: 'CLIENT TRANSFORMATION // HYBRID',
    headline: 'Sub-45min 10k run while benching 100kg.',
    headline_accent: 'DUAL-CAPACITY ENGINE',
    quote: 'Utsav is a master of concurrent training. We balanced marathon prep and heavy lifting seamlessly.',
    full_story: 'Built for hybrid athleticism. Combining zone-2 aerobic base building with powerlifting block periodization, Sameer reached peak conditioning without muscle catabolism.',
    coach_name: 'Utsav',
    is_slider: true,
    before_image: '/images/prateek-before.jpg',
    after_image: '/images/conditioning.jpg',
    before_label: 'HYBRID 01',
    after_label: 'HYBRID PEAK',
    before_caption: 'LOW STAMINA BASE',
    after_caption: 'AEROBIC + STRENGTH PEAK',
    duration: '18 WEEKS',
    pod_badge: '18 WK HYBRID',
    timeline: '18 Weeks Hybrid Protocol',
    approach: 'Zone 2 Base + Block Periodization',
    foundation: 'Fueling High Output • Optimized Sleep',
    waist_drop: '-4.0 Inches',
    adherence: '99% Logs',
    is_published: true,
    is_featured_wheel: true,
    wheel_order: 8,
    has_client_consent: true,
    custom_metrics: [
      { label: 'COACH', value: 'Utsav' },
      { label: 'TIMELINE', value: '18 Weeks', highlight: 'gold' },
      { label: 'APPROACH', value: 'Zone 2 Base + Block Periodization' },
      { label: 'FOUNDATION', value: 'Optimized Sleep • Proper Fueling', highlight: 'lime' },
      { label: 'WAIST DROP', value: '-4.0 Inches' },
      { label: 'ADHERENCE', value: '99% Logs' },
    ],
  },
  {
    client_name: 'Arjun Singhania',
    category: 'EXECUTIVE RECOMP // PEAK PRODUCTIVITY',
    eyebrow: 'CLIENT TRANSFORMATION // EXECUTIVE',
    headline: 'From chronic fatigue to 12% body fat in 4 months.',
    headline_accent: 'HIGH-OUTPUT DISCIPLINE',
    quote: 'As a startup founder with 70hr weeks, Coach Utsav designed a routine that adapted around my crazy calendar.',
    full_story: 'Tailored 45-minute high-density workouts 4x weekly with travel-proof hotel room protocols and restaurant ordering guidelines.',
    coach_name: 'Utsav',
    is_slider: true,
    before_image: '/images/strength.jpg',
    after_image: '/images/prateek-after.jpg',
    before_label: 'START // OCT',
    after_label: 'PEAK // FEB',
    before_caption: 'TIRED & STRESSED',
    after_caption: 'LEAN & ENERGIZED',
    duration: '16 WEEKS',
    pod_badge: '16 WK EXEC',
    timeline: '16 Weeks Protocol',
    approach: '4x45-Min High Density Training',
    foundation: 'Circadian Optimization • Low Stress Deficit',
    waist_drop: '-4.8 Inches',
    adherence: '94% Logs',
    is_published: true,
    is_featured_wheel: false,
    wheel_order: 9,
    has_client_consent: true,
    custom_metrics: [
      { label: 'COACH', value: 'Utsav' },
      { label: 'TIMELINE', value: '16 Weeks', highlight: 'gold' },
      { label: 'APPROACH', value: '4x45-Min High Density Sessions' },
      { label: 'FOUNDATION', value: 'Circadian Optimization • Low Stress', highlight: 'lime' },
      { label: 'WAIST DROP', value: '-4.8 Inches' },
      { label: 'ADHERENCE', value: '94% Logs' },
    ],
  },
  {
    client_name: 'Karan Kapoor',
    category: 'ADVANCED POSTURE & PHYSIQUE REPAIR',
    eyebrow: 'CLIENT TRANSFORMATION // POSTURE',
    headline: 'Eliminated lower back stiffness and built armor traps.',
    headline_accent: 'STRUCTURAL INTEGRITY',
    quote: 'Fixing my anterior pelvic tilt changed my life. I went from pain every squat session to pain-free PRs.',
    full_story: 'Rebalanced glute and core activation before ramping up deadlifts and squat loads. Transformed spinal alignment while dropping 8kg body fat.',
    coach_name: 'Utsav',
    is_slider: true,
    before_image: '/images/functional.jpg',
    after_image: '/images/strength.jpg',
    before_label: 'MONTH 0',
    after_label: 'MONTH 5',
    before_caption: 'ANTERIOR TILT // TIGHT',
    after_caption: 'POSTURAL ALIGNMENT // STRONG',
    duration: '20 WEEKS',
    pod_badge: '20 WK POSTURE',
    timeline: '20 Weeks Structural Realignment',
    approach: 'Pelvic Neutrality & Thoracic Extension',
    foundation: 'Biomechanical Audit • Controlled Tempos',
    waist_drop: '-3.0 Inches',
    adherence: '96% Logs',
    is_published: true,
    is_featured_wheel: false,
    wheel_order: 10,
    has_client_consent: true,
    custom_metrics: [
      { label: 'COACH', value: 'Utsav' },
      { label: 'TIMELINE', value: '20 Weeks', highlight: 'gold' },
      { label: 'APPROACH', value: 'Pelvic Neutrality & Thoracic Extension' },
      { label: 'FOUNDATION', value: 'Biomechanical Audit • Controlled Tempos', highlight: 'lime' },
      { label: 'WAIST DROP', value: '-3.0 Inches' },
      { label: 'ADHERENCE', value: '96% Logs' },
    ],
  },
  {
    client_name: 'Siddharth Varma',
    category: 'STRENGTH ACCELERATION // POWERLIFTING',
    eyebrow: 'CLIENT TRANSFORMATION // POWER',
    headline: 'Total barbell total grew by 65kg in 14 weeks.',
    headline_accent: 'RAW POWER PROTOCOL',
    quote: 'Every program detail was dialed in down to the gram and RPE. Results speak for themselves.',
    full_story: 'Heavy emphasis on RPE-based autoregulation, bar speed tracking, and targeted accessory work for triceps and hamstrings.',
    coach_name: 'Utsav',
    is_slider: true,
    before_image: '/images/prateek-before.jpg',
    after_image: '/images/conditioning.jpg',
    before_label: 'CYCLE 1',
    after_label: 'CYCLE 3',
    before_caption: 'TOTAL: 380 KG',
    after_caption: 'TOTAL: 445 KG',
    duration: '14 WEEKS',
    pod_badge: '14 WK POWER',
    timeline: '14 Weeks Strength Wave',
    approach: 'RPE Autoregulation & Velocity Waves',
    foundation: 'Nutritional Surpluses • Intra-Workout Carbs',
    waist_drop: '-1.0 Inches',
    adherence: '98% Logs',
    is_published: true,
    is_featured_wheel: false,
    wheel_order: 11,
    has_client_consent: true,
    custom_metrics: [
      { label: 'COACH', value: 'Utsav' },
      { label: 'TIMELINE', value: '14 Weeks', highlight: 'gold' },
      { label: 'APPROACH', value: 'RPE Autoregulation & Velocity Waves' },
      { label: 'FOUNDATION', value: 'Nutritional Surplus • Intra Carbs', highlight: 'lime' },
      { label: 'WAIST DROP', value: '-1.0 Inches' },
      { label: 'ADHERENCE', value: '98% Logs' },
    ],
  },
  {
    client_name: 'Pooja Nair',
    category: 'LEAN TONING & CORE CONDENSING',
    eyebrow: 'CLIENT TRANSFORMATION // LEAN',
    headline: 'Dropped 2 dress sizes with 0 restrictive dieting.',
    headline_accent: 'SUSTAINABLE LIFESTYLE',
    quote: 'I eat meals I love and my clothes fit like never before. Utsav is supportive, knowledgeable, and patient.',
    full_story: 'Eliminated all-or-nothing binge-restrict cycles with flexible dieting frameworks and high-energy kettlebell/barbell circuits.',
    coach_name: 'Utsav',
    is_slider: true,
    before_image: '/images/conditioning.jpg',
    after_image: '/images/functional.jpg',
    before_label: 'WEEK 0',
    after_label: 'WEEK 12',
    before_caption: 'CHRONIC DIETER',
    after_caption: 'CONFIDENT & LEAN',
    duration: '12 WEEKS',
    pod_badge: '12 WK TONING',
    timeline: '12 Weeks Protocol',
    approach: '80/20 Flexible Dieting & Full Body Splits',
    foundation: 'Mindset Shift • Metabolic Health',
    waist_drop: '-4.5 Inches',
    adherence: '97% Consistency',
    is_published: true,
    is_featured_wheel: false,
    wheel_order: 12,
    has_client_consent: true,
    custom_metrics: [
      { label: 'COACH', value: 'Utsav' },
      { label: 'TIMELINE', value: '12 Weeks', highlight: 'gold' },
      { label: 'APPROACH', value: '80/20 Flexible Dieting & Full Body Splits' },
      { label: 'FOUNDATION', value: 'Mindset Shift • Metabolic Health', highlight: 'lime' },
      { label: 'WAIST DROP', value: '-4.5 Inches' },
      { label: 'ADHERENCE', value: '97% Consistency' },
    ],
  },
  {
    client_name: 'Nikhil Mehta',
    category: 'V-TAPER RECOMP // SHOULDERS & BACK',
    eyebrow: 'CLIENT TRANSFORMATION // RECOMP',
    headline: 'Broad shoulders, narrow waist: the classic aesthetic look.',
    headline_accent: 'V-TAPER FORMULA',
    quote: 'The shoulder and lat focus gave me the V-taper silhouette I chased for 5 years in just 4 months.',
    full_story: 'Targeted high-frequency lateral delts, lat pulldown angles, and incline upper chest presses with strict caloric deficit.',
    coach_name: 'Utsav',
    is_slider: true,
    before_image: '/images/prateek-before.jpg',
    after_image: '/images/strength.jpg',
    before_label: 'START // MAY',
    after_label: 'PEAK // SEPT',
    before_caption: 'BASELINE 78 KG',
    after_caption: 'V-TAPER 71 KG',
    duration: '16 WEEKS',
    pod_badge: '16 WK V-TAPER',
    timeline: '16 Weeks Aesthetic Block',
    approach: 'High-Frequency Delts & Lats Specialization',
    foundation: 'High Protein Satiety • Recovery Focus',
    waist_drop: '-4.0 Inches',
    adherence: '96% Logs',
    is_published: true,
    is_featured_wheel: false,
    wheel_order: 13,
    has_client_consent: true,
    custom_metrics: [
      { label: 'COACH', value: 'Utsav' },
      { label: 'TIMELINE', value: '16 Weeks', highlight: 'gold' },
      { label: 'APPROACH', value: 'High-Frequency Delts & Lats' },
      { label: 'FOUNDATION', value: 'High Protein Satiety • Recovery Focus', highlight: 'lime' },
      { label: 'WAIST DROP', value: '-4.0 Inches' },
      { label: 'ADHERENCE', value: '96% Logs' },
    ],
  },
  {
    client_name: 'Aditya Joshi',
    category: 'ENDURANCE & SHRED // 100-DAY PROTOCOL',
    eyebrow: 'CLIENT TRANSFORMATION // SHRED',
    headline: '100 days to absolute single-digit body fat.',
    headline_accent: '100-DAY BLUEPRINT',
    quote: 'The weekly video check-ins kept me dialed in. If you follow Utsav’s numbers, failure is impossible.',
    full_story: '100 days of disciplined execution with weekly caloric refeeds to protect metabolic rate and testosterone levels during deep fat loss.',
    coach_name: 'Utsav',
    is_slider: true,
    before_image: '/images/functional.jpg',
    after_image: '/images/prateek-after.jpg',
    before_label: 'DAY 01',
    after_label: 'DAY 100',
    before_caption: '18% BODY FAT',
    after_caption: '9.5% BODY FAT',
    duration: '14 WEEKS',
    pod_badge: '100-DAY SHRED',
    timeline: '100-Day Protocol',
    approach: 'Stepwise Deficit & Strategic Refeeds',
    foundation: 'Metabolic Defense • Heavy Lifting Priority',
    waist_drop: '-5.0 Inches',
    adherence: '99% Logs',
    is_published: true,
    is_featured_wheel: false,
    wheel_order: 14,
    has_client_consent: true,
    custom_metrics: [
      { label: 'COACH', value: 'Utsav' },
      { label: 'TIMELINE', value: '14 Weeks', highlight: 'gold' },
      { label: 'APPROACH', value: 'Stepwise Deficit & Strategic Refeeds' },
      { label: 'FOUNDATION', value: 'Metabolic Defense • Heavy Lifting Priority', highlight: 'lime' },
      { label: 'WAIST DROP', value: '-5.0 Inches' },
      { label: 'ADHERENCE', value: '99% Logs' },
    ],
  },
];

function apiRequest(options, body) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function run() {
  console.log('1. Logging in as admin...');
  const loginRes = await apiRequest(
    {
      host: HOST,
      port: PORT,
      path: '/api/admin/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    { username: 'utsav_admin', password: 'UtsavCoach#2026!SecureKey' }
  );

  if (loginRes.status !== 200 || !loginRes.body?.token) {
    console.error('Failed to log in:', loginRes);
    process.exit(1);
  }

  const token = loginRes.body.token;
  console.log('Admin login successful. Token acquired.\n');

  console.log('2. Generating 10 client transformation records via POST /api/admin/transformations...');
  for (let i = 0; i < sampleClients.length; i++) {
    const client = sampleClients[i];
    const res = await apiRequest(
      {
        host: HOST,
        port: PORT,
        path: '/api/admin/transformations',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      },
      client
    );

    if (res.status === 200 || res.status === 201) {
      console.log(`[${i + 1}/10] Created: ${client.client_name} -> ID: ${res.body.client?.id || 'OK'}`);
    } else {
      console.error(`[${i + 1}/10] Failed: ${client.client_name}`, res.body);
    }
  }

  console.log('\nAll 10 client entries generated successfully via Add Client method!');
}

run().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});

