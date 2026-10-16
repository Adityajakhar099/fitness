/**
 * Programs and Pricing Data & Configuration for Coach Utsav
 *
 * Configurable exchange rate:
 * Store the AUD-to-INR exchange rate in one clearly named configuration variable.
 * Calculate INR estimates dynamically from AUD prices.
 * If set to null or 0, INR estimates are omitted gracefully while retaining
 * the original AUD prices and invoicing conversion note.
 */

export const AUD_TO_INR_RATE = 55; // 1 AUD ≈ 55 INR (Approximate conversion rate)

/**
 * Dynamically formats an approximate INR equivalent string from an AUD price.
 * @param {number} audPrice - Price in AUD
 * @param {number|null} rate - Conversion rate (defaults to AUD_TO_INR_RATE)
 * @returns {string|null} - Formatted string like "₹3,795 approx." or null if rate is not set
 */
export function getInrEstimate(audPrice, rate = AUD_TO_INR_RATE) {
  if (typeof rate !== 'number' || rate <= 0 || isNaN(rate)) {
    return null;
  }
  const inrAmount = Math.round(audPrice * rate);
  return `₹${inrAmount.toLocaleString('en-IN')} approx.`;
}

export const PROGRAMS_DATA = [
  {
    id: 'trial',
    eyebrow: 'START HERE',
    badge: null,
    name: 'The Trial',
    description: 'One week. See if we work.',
    audPrice: 69,
    priceDisplay: 'AUD 69',
    billingPeriod: 'For 1 week',
    features: [
      'Custom 7-day workout plan',
      'Nutrition framework you can sustain',
      'WhatsApp support for the week',
      'Honest assessment at the end',
      'No long-term commitment',
    ],
    guaranteeStatus: 'Results Guarantee not available (duration too short)',
    guaranteeAvailable: false,
    cta: 'Start The Trial',
    isPopular: false,
    isBlueprint: false,
  },
  {
    id: 'framework',
    eyebrow: null,
    badge: 'MOST POPULAR',
    name: 'The Framework',
    description: 'A month at a time. Build the habit.',
    audPrice: 249,
    priceDisplay: 'AUD 249',
    billingPeriod: 'Per month',
    features: [
      'Custom workout plan, updated monthly',
      'Custom nutrition plan with grocery list',
      'Form check via video, weekly',
      'Weekly written check-ins',
      'WhatsApp support, daily',
      'Results Guarantee available as add-on',
    ],
    guaranteeStatus: 'Results Guarantee available as add-on',
    guaranteeAvailable: true,
    cta: 'Apply for The Framework',
    isPopular: true,
    isBlueprint: false,
  },
  {
    id: 'blueprint',
    eyebrow: null,
    badge: 'SERIOUS TRANSFORMATIONS',
    name: 'The Blueprint',
    description: 'The full system. The whole me.',
    audPrice: 399,
    priceDisplay: 'AUD 399',
    billingPeriod: 'Per month',
    features: [
      'Everything in The Framework',
      'Weekly 30-minute 1-on-1 video call',
      'Supplement protocol, personalised',
      'Lifestyle and recovery protocol',
      'Priority WhatsApp access',
      'Results Guarantee available as add-on',
    ],
    guaranteeStatus: 'Results Guarantee available as add-on',
    guaranteeAvailable: true,
    cta: 'Apply for The Blueprint',
    isPopular: false,
    isBlueprint: true,
  },
];

export const GUARANTEE_REQUIREMENTS = [
  'Follow the workout plan as written',
  'Follow the nutrition plan as written',
  'Submit weekly check-ins on time',
];

export const COMPARISON_FEATURES = [
  {
    feature: 'Custom workout plan',
    trial: '●',
    framework: '●',
    blueprint: '●',
  },
  {
    feature: 'Custom nutrition plan',
    trial: '●',
    framework: '●',
    blueprint: '●',
  },
  {
    feature: 'WhatsApp support',
    trial: 'Limited',
    framework: 'Daily',
    blueprint: 'Priority',
  },
  {
    feature: 'Form check via video',
    trial: '—',
    framework: '●',
    blueprint: '●',
  },
  {
    feature: 'Weekly written check-ins',
    trial: '—',
    framework: '●',
    blueprint: '●',
  },
  {
    feature: 'Weekly 30-min 1-on-1 video call',
    trial: '—',
    framework: '—',
    blueprint: '●',
  },
  {
    feature: 'Supplement protocol',
    trial: '—',
    framework: '—',
    blueprint: '●',
  },
  {
    feature: 'Lifestyle and recovery protocol',
    trial: '—',
    framework: '—',
    blueprint: '●',
  },
  {
    feature: 'Results Guarantee (add-on)',
    trial: 'N/A',
    framework: 'Available',
    blueprint: 'Available',
  },
  {
    feature: 'Minimum commitment',
    trial: '1 week',
    framework: '1 month',
    blueprint: '1 month',
  },
];

export const FAQ_DATA = [
  {
    id: 'faq-1',
    question: 'How does online coaching actually work day to day?',
    answer:
      'You receive your custom workout plan and nutrition framework tailored to your schedule and kitchen. Daily or weekly communication happens directly via WhatsApp—including form checks via video and structured written check-ins depending on your plan. On The Blueprint, we also meet weekly for a 30-minute 1-on-1 video call to review progress and calibrate your protocols.',
  },
  {
    id: 'faq-2',
    question: 'What if I cannot train six days a week?',
    answer:
      'You do not need to train six days a week. Every program is built around your schedule, commitments, and lifestyle. Your workout plan will be designed around the number of training days you can realistically maintain week in and week out.',
  },
  {
    id: 'faq-3',
    question: 'Do I need a gym, or can I train at home?',
    answer:
      'No specific gym membership is required. Your workout plan is custom-built around your equipment access—whether you train in a fully equipped commercial gym, a minimalist home setup, or with bodyweight and resistance bands. If you have questions about your specific equipment, feel free to inquire before starting.',
  },
  {
    id: 'faq-4',
    question: 'How fast can I expect to see results?',
    answer:
      'Progress timelines vary from person to person depending on your starting baseline, adherence to the workout and nutrition protocols, recovery, and personal goals. We focus on consistent habit-building and progressive physical change rather than unrealistic quick fixes. Measurable transformation details can be discussed during your initial onboarding.',
  },
  {
    id: 'faq-5',
    question: 'Will the plan work if I am vegetarian or eggetarian?',
    answer:
      'Yes. Your nutrition plan is completely built around your kitchen, personal preferences, and dietary choices—whether you eat meat, eggs, or follow a vegetarian diet. You receive a structured grocery list and meal frameworks tailored to hit your required macronutrient and energy targets.',
  },
  {
    id: 'faq-6',
    question: 'What if I have an injury or a medical condition?',
    answer:
      'Every plan takes your injuries and physical limitations into account to ensure safe, effective movement. However, coaching is not medical treatment or rehabilitation. If you have an active medical condition or acute injury, please consult your healthcare physician first and inquire with Utsav prior to enrolling so we can evaluate if coaching is suitable for your situation.',
  },
  {
    id: 'faq-7',
    question: 'How is my plan actually personalised?',
    answer:
      'Personalisation goes far beyond a generic template. Every plan is built around your specific body, your injuries, your schedule, and your kitchen. We assess your training history, lifestyle demands, and dietary habits so your workouts and nutrition fit seamlessly into your day-to-day life.',
  },
  {
    id: 'faq-8',
    question: 'Can I switch between plans?',
    answer:
      'Many clients start with The Trial to experience the coaching dynamic and subsequently upgrade to The Framework or The Blueprint. Switching arrangements or upgrades depend on current client roster capacity and coaching schedule. Please inquire with Utsav directly to discuss transition options between plans.',
  },
  {
    id: 'faq-9',
    question: 'What do you actually mean by "results"?',
    answer:
      'Results mean tangible, real-world progression tailored to your individual goals—whether that is building lean muscle, dropping body fat, mastering exercise execution, or building habits that you can maintain long-term. Specific transformation benchmarks and targets are evaluated during your onboarding based on your starting point.',
  },
  {
    id: 'faq-10',
    question: "How is your Results Guarantee different from other coaches'?",
    answer:
      'Most coaches use guarantees merely as marketing slogans. The Results Guarantee is an optional add-on available on The Framework and The Blueprint for clients who are fully committed. You pay a small premium upfront. If you follow the plan for the full four months—completing your workouts, following your nutrition, submitting check-ins on time, and sticking to the recovery protocol—and do not see a measurable transformation, you receive every rupee of your coaching fee back.',
  },
];
