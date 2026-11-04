import fs from 'fs';
import path from 'path';

export const INITIAL_PROGRAMS = [
  {
    id: 'trial',
    name: 'The Trial',
    eyebrow: 'START HERE',
    badge: null,
    description: 'One week. See if we work.',
    detailed_description: 'An intensive 7-day coaching trial designed to audit your baseline nutrition, test our communication rhythm, and build initial training momentum with zero long-term commitment.',
    base_price: 69,
    base_currency: 'AUD',
    billing_period: 'For 1 week',
    billing_type: 'one_time',
    features: JSON.stringify([
      'Custom 7-day workout plan',
      'Nutrition framework you can sustain',
      'WhatsApp support for the week',
      'Honest assessment at the end',
      'No long-term commitment',
    ]),
    guarantee_available: 0,
    guarantee_status: 'Results Guarantee not available (duration too short)',
    cta_text: 'Start The Trial',
    cta_action: 'checkout',
    is_popular: 0,
    is_blueprint: 0,
    display_order: 1,
    is_published: 1,
    is_archived: 0,
  },
  {
    id: 'framework',
    name: 'The Framework',
    eyebrow: null,
    badge: 'MOST POPULAR',
    description: 'A month at a time. Build the habit.',
    detailed_description: 'The foundation of long-term physique transformation. Periodized training, fully personalized nutritional protocols, weekly video form reviews, and daily accountability directly with Utsav.',
    base_price: 249,
    base_currency: 'AUD',
    billing_period: 'Per month',
    billing_type: 'recurring',
    features: JSON.stringify([
      'Custom workout plan, updated monthly',
      'Custom nutrition plan with grocery list',
      'Form check via video, weekly',
      'Weekly written check-ins',
      'WhatsApp support, daily',
      'Results Guarantee available as add-on',
    ]),
    guarantee_available: 1,
    guarantee_status: 'Results Guarantee available as add-on',
    cta_text: 'Apply for The Framework',
    cta_action: 'checkout',
    is_popular: 1,
    is_blueprint: 0,
    display_order: 2,
    is_published: 1,
    is_archived: 0,
  },
  {
    id: 'blueprint',
    name: 'The Blueprint',
    eyebrow: null,
    badge: 'SERIOUS TRANSFORMATIONS',
    description: 'The full system. The whole me.',
    detailed_description: 'Elite 1-on-1 coaching for ambitious individuals. Includes weekly private video consultations, custom supplementation protocols, recovery lifestyle optimization, and priority WhatsApp access.',
    base_price: 399,
    base_currency: 'AUD',
    billing_period: 'Per month',
    billing_type: 'recurring',
    features: JSON.stringify([
      'Everything in The Framework',
      'Weekly 30-minute 1-on-1 video call',
      'Supplement protocol, personalised',
      'Lifestyle and recovery protocol',
      'Priority WhatsApp access',
      'Results Guarantee available as add-on',
    ]),
    guarantee_available: 1,
    guarantee_status: 'Results Guarantee available as add-on',
    cta_text: 'Apply for The Blueprint',
    cta_action: 'checkout',
    is_popular: 0,
    is_blueprint: 1,
    display_order: 3,
    is_published: 1,
    is_archived: 0,
  },
];

export const BASELINE_RATES = {
  AUD: 1.0,
  INR: 55.4,
  USD: 0.65,
  GBP: 0.51,
  EUR: 0.61,
  CAD: 0.89,
  SGD: 0.87,
};

export const SUPPORTED_CURRENCIES = ['AUD', 'INR', 'USD', 'GBP', 'EUR', 'CAD', 'SGD'];

export function initDatabase(db) {
  // 1. Programs Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS programs (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      eyebrow TEXT,
      badge TEXT,
      description TEXT,
      detailed_description TEXT,
      base_price REAL NOT NULL,
      base_currency TEXT NOT NULL DEFAULT 'AUD',
      billing_period TEXT NOT NULL,
      billing_type TEXT NOT NULL DEFAULT 'one_time',
      features TEXT NOT NULL,
      guarantee_available INTEGER NOT NULL DEFAULT 0,
      guarantee_status TEXT,
      cta_text TEXT NOT NULL DEFAULT 'Get Started',
      cta_action TEXT NOT NULL DEFAULT 'checkout',
      is_popular INTEGER NOT NULL DEFAULT 0,
      is_blueprint INTEGER NOT NULL DEFAULT 0,
      display_order INTEGER NOT NULL DEFAULT 1,
      is_published INTEGER NOT NULL DEFAULT 1,
      is_archived INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // 2. Currency Settings Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS currency_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      default_currency TEXT NOT NULL DEFAULT 'AUD',
      supported_currencies TEXT NOT NULL,
      supported_checkout_currencies TEXT NOT NULL,
      rates_cache TEXT NOT NULL,
      markup_percent REAL NOT NULL DEFAULT 0.0,
      refresh_interval_hours INTEGER NOT NULL DEFAULT 12,
      last_rates_update TEXT NOT NULL,
      provider_status TEXT NOT NULL DEFAULT 'active'
    );
  `);

  // 3. Orders & Transactions Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      program_id TEXT NOT NULL,
      program_name TEXT NOT NULL,
      client_name TEXT NOT NULL,
      client_email TEXT NOT NULL,
      client_phone TEXT NOT NULL,
      base_price REAL NOT NULL,
      base_currency TEXT NOT NULL,
      charged_amount REAL NOT NULL,
      charged_currency TEXT NOT NULL,
      exchange_rate REAL NOT NULL,
      billing_period TEXT NOT NULL,
      gateway_name TEXT NOT NULL DEFAULT 'Test Mode',
      gateway_order_id TEXT,
      gateway_payment_id TEXT,
      payment_status TEXT NOT NULL DEFAULT 'pending',
      whatsapp_notified INTEGER NOT NULL DEFAULT 0,
      whatsapp_notification_log TEXT,
      created_at TEXT NOT NULL,
      paid_at TEXT,
      FOREIGN KEY (program_id) REFERENCES programs(id)
    );
  `);

  // Seed default programs if none exist
  const existingPrograms = db.prepare('SELECT COUNT(*) as count FROM programs WHERE is_archived = 0').get();
  if (existingPrograms.count === 0) {
    const now = new Date().toISOString();
    const insertStmt = db.prepare(`
      INSERT INTO programs (
        id, name, eyebrow, badge, description, detailed_description,
        base_price, base_currency, billing_period, billing_type,
        features, guarantee_available, guarantee_status, cta_text,
        cta_action, is_popular, is_blueprint, display_order,
        is_published, is_archived, created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?
      )
    `);

    for (const prog of INITIAL_PROGRAMS) {
      insertStmt.run(
        prog.id,
        prog.name,
        prog.eyebrow,
        prog.badge,
        prog.description,
        prog.detailed_description,
        prog.base_price,
        prog.base_currency,
        prog.billing_period,
        prog.billing_type,
        prog.features,
        prog.guarantee_available,
        prog.guarantee_status,
        prog.cta_text,
        prog.cta_action,
        prog.is_popular,
        prog.is_blueprint,
        prog.display_order,
        prog.is_published,
        prog.is_archived,
        now,
        now
      );
    }
    console.log('[DB Init] Initialized 3 default programs into SQLite.');
  }

  // Seed default currency settings if none exist
  const existingSettings = db.prepare('SELECT COUNT(*) as count FROM currency_settings WHERE id = 1').get();
  if (existingSettings.count === 0) {
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO currency_settings (
        id, default_currency, supported_currencies, supported_checkout_currencies,
        rates_cache, markup_percent, refresh_interval_hours, last_rates_update, provider_status
      ) VALUES (
        1, 'AUD', ?, ?, ?, 0.0, 12, ?, 'active'
      )
    `).run(
      JSON.stringify(SUPPORTED_CURRENCIES),
      JSON.stringify(SUPPORTED_CURRENCIES),
      JSON.stringify(BASELINE_RATES),
      now
    );
    console.log('[DB Init] Initialized default multi-currency settings into SQLite.');
  }

  // 4. Journey Cards Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS journey_cards (
      id TEXT PRIMARY KEY,
      number TEXT NOT NULL,
      phase TEXT NOT NULL,
      title TEXT NOT NULL,
      quote TEXT NOT NULL,
      story TEXT NOT NULL,
      image TEXT NOT NULL,
      display_order INTEGER NOT NULL DEFAULT 1,
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // Seed default journey cards if none exist
  const existingJourneyCards = db.prepare('SELECT COUNT(*) as count FROM journey_cards').get();
  if (existingJourneyCards.count === 0) {
    const now = new Date().toISOString();
    const insertStmt = db.prepare(`
      INSERT INTO journey_cards (
        id, number, phase, title, quote, story, image,
        display_order, is_published, created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?
      )
    `);

    for (const card of INITIAL_JOURNEY_CARDS) {
      insertStmt.run(
        card.id,
        card.number || card.card_number,
        card.phase,
        card.title,
        card.quote,
        card.story,
        card.image,
        card.display_order,
        card.is_published,
        now,
        now
      );
    }
    console.log('[DB Init] Initialized 10 default coach journey cards into SQLite.');
  }
}

export const INITIAL_JOURNEY_CARDS = [
  {
    id: 'card-01',
    card_number: '01',
    phase: 'ORIGIN',
    title: 'THE BEGINNING',
    quote: 'Every champion once stood outside a quiet room full of cold iron.',
    story:
      'The journey never starts with applause or certainty. It begins in an empty room, standing before the rack, realizing that lasting transformation begins the moment you decide to step through the door.',
    image: '/images/journey/card-01.jpg',
    display_order: 1,
    is_published: 1,
  },
  {
    id: 'card-02',
    card_number: '02',
    phase: 'RESOLVE',
    title: 'THE DECISION',
    quote: 'Commitment is honoring what you promised, long after the emotion fades.',
    story:
      'Wrapping the wrists, cinching the belt, and silencing the internal negotiations. The decision isn’t made once—it is renewed every single day you choose effort over comfort.',
    image: '/images/journey/card-02.jpg',
    display_order: 2,
    is_published: 1,
  },
  {
    id: 'card-03',
    card_number: '03',
    phase: 'INITIATION',
    title: 'THE FIRST REP',
    quote: 'The bar never lies. It weighs exactly what it weighs.',
    story:
      'Hands on the cold steel knurling. Chalk hanging suspended in the beam of light. That first clean lift that establishes the standard: honest effort, zero shortcuts.',
    image: '/images/journey/card-03.jpg',
    display_order: 3,
    is_published: 1,
  },
  {
    id: 'card-04',
    card_number: '04',
    phase: 'STANDARD',
    title: 'DISCIPLINE OVER MOTIVATION',
    quote: 'Motivation is a transient spark; discipline is the trained fire.',
    story:
      'When fatigue whispers to cut the set short, discipline commands you to finish. In the solitude of the gym, character is forged repetition by repetition.',
    image: '/images/journey/card-04.jpg',
    display_order: 4,
    is_published: 1,
  },
  {
    id: 'card-05',
    card_number: '05',
    phase: 'FOUNDATION',
    title: 'BUILDING CONSISTENCY',
    quote: 'Small, unglamorous disciplines repeated daily yield extraordinary change.',
    story:
      'Recording every load, tracking recovery, timing rest intervals with clockwork precision. Great physiques aren’t made in a weekend; they are assembled day by patient day.',
    image: '/images/journey/card-05.jpg',
    display_order: 5,
    is_published: 1,
  },
  {
    id: 'card-06',
    card_number: '06',
    phase: 'MASTERY',
    title: 'LEARNING THE CRAFT',
    quote: 'Strength without mastery of technique is only borrowed power.',
    story:
      'Understanding leverage, torque, tension, and biomechanics. Respecting the barbell as an instrument of precision rather than merely heavy iron.',
    image: '/images/journey/card-06.jpg',
    display_order: 6,
    is_published: 1,
  },
  {
    id: 'card-07',
    card_number: '07',
    phase: 'CRUCIBLE',
    title: 'THROUGH THE SETBACKS',
    quote: 'The weight teaches you humility before it grants you authority.',
    story:
      'Tough days in the shadows, plateaus, and moments where progress seems stalled. The true test of an athlete is catching your breath and stepping back up tomorrow.',
    image: '/images/journey/card-07.jpg',
    display_order: 7,
    is_published: 1,
  },
  {
    id: 'card-08',
    card_number: '08',
    phase: 'EVOLUTION',
    title: 'REFINING THE PROCESS',
    quote: 'Strip away the noise until only what produces results remains.',
    story:
      'Optimizing nutrition, tailoring recovery protocols, and designing structured systems. When science and relentless execution meet, progress becomes predictable.',
    image: '/images/journey/card-08.jpg',
    display_order: 8,
    is_published: 1,
  },
  {
    id: 'card-09',
    card_number: '09',
    phase: 'ELEVATION',
    title: 'STRONGER EVERY DAY',
    quote: 'True power is built in quiet grit and proven under maximum pressure.',
    story:
      'Under the heavy bar with the chains rattling. Looking back at where you started and realizing that your limits were merely self-imposed milestones.',
    image: '/images/journey/card-09.jpg',
    display_order: 9,
    is_published: 1,
  },
  {
    id: 'card-10',
    card_number: '10',
    phase: 'HORIZON',
    title: 'THE JOURNEY CONTINUES',
    quote: 'There is no final finish line. The standard only elevates.',
    story:
      'Every peak reached reveals a higher summit. The journey of discipline does not end with a single victory; it becomes a lifelong way of living and coaching.',
    image: '/images/journey/card-10.jpg',
    display_order: 10,
    is_published: 1,
  },
];
