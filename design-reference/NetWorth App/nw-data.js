// nw-data.js — shared mock data for the NetWorth prototype (on window.NW)
(function () {
  const PAL = ['mint', 'lilac', 'blush', 'butter', 'peach', 'sky'];

  // ---- people ----
  const C = [
    {
      id: 'sarah', name: 'Sarah Chen', first: 'Sarah', initials: 'SC',
      role: 'Senior UX', company: 'Stripe', pal: 'lilac', loc: 'San Francisco',
      anchor: 'Loves surfing — talk React Native perf; promised her a coffee in Nov.',
      warmth: 78, lastDays: 6, fav: true, mutuals: 9, since: '2024',
      priority: 'key', field: 'Design',
      circles: ['Design', 'SF Tech'],
      tags: ['Designer', 'Surfing'],
      nudge: 'Promised coffee in November',
      links: ['linkedin', 'github', 'mail'],
      timeline: [
        ['Oct 15', 'SF Tech Mixer', 'Talked React Native performance', true],
        ['Sep 20', 'TechFest 2025', 'Met at the Stripe booth', false],
        ['Aug 01', 'LinkedIn', 'Connected', false],
      ],
    },
    {
      id: 'marcus', name: 'Marcus Webb', first: 'Marcus', initials: 'MW',
      role: 'Founder', company: 'Latchkey', pal: 'mint', loc: 'Austin',
      anchor: 'Met at booth 14 — can intro to YC partners. Big F1 fan.',
      warmth: 34, lastDays: 21, fav: false, mutuals: 4, since: '2025',
      priority: 'vip', field: 'Startup',
      circles: ['Founders'],
      tags: ['Founder', 'F1'],
      nudge: 'Offered a YC intro — follow up',
      links: ['linkedin', 'mail'],
      timeline: [
        ['Nov 02', 'SF Tech Summit', 'Booth 14, intro offer', true],
        ['Oct 28', 'Email', 'Cold intro from Priya', false],
      ],
    },
    {
      id: 'priya', name: 'Priya Nair', first: 'Priya', initials: 'PN',
      role: 'Data Eng', company: 'Databricks', pal: 'peach', loc: 'Seattle',
      anchor: 'Spark tuning deep-dive; wants to co-host a meetup. Two kids.',
      warmth: 62, lastDays: 11, fav: true, mutuals: 12, since: '2023',
      priority: 'key', field: 'Engineering',
      circles: ['Data Eng Meetup', 'SF Tech'],
      tags: ['Engineer', 'Speaker'],
      nudge: 'Wants to co-host a meetup',
      links: ['linkedin', 'github', 'mail'],
      timeline: [
        ['Oct 30', 'Coffee', 'Spark tuning + meetup idea', true],
        ['Sep 12', 'Data Eng Meetup', 'Lightning talk', false],
      ],
    },
    {
      id: 'david', name: 'David Kim', first: 'David', initials: 'DK',
      role: 'Investor', company: 'a16z', pal: 'sky', loc: 'Menlo Park',
      anchor: 'Seed-stage focus; our kids play the same soccer league.',
      warmth: 18, lastDays: 42, fav: false, mutuals: 7, since: '2024',
      priority: 'vip', field: 'Investment',
      circles: ['Investors'],
      tags: ['Investor', 'Soccer dad'],
      nudge: 'Cooling — 42 days since last chat',
      links: ['linkedin', 'mail'],
      timeline: [
        ['Sep 21', 'Intro call', 'Seed thesis chat', true],
        ['Aug 18', 'Soccer game', 'Kids on same team', false],
      ],
    },
    {
      id: 'lena', name: 'Lena Ortiz', first: 'Lena', initials: 'LO',
      role: 'Product', company: 'Figma', pal: 'blush', loc: 'New York',
      anchor: 'Ex-Adobe colleague; into trail running. Reorg-ed onto AI team.',
      warmth: 48, lastDays: 17, fav: false, mutuals: 15, since: '2022',
      priority: 'standard', field: 'Product',
      circles: ['Design', 'Ex-Adobe'],
      tags: ['PM', 'Running'],
      nudge: 'Just moved to the AI team — congratulate',
      links: ['linkedin', 'mail'],
      timeline: [
        ['Oct 09', 'DM', 'Caught up after her move', true],
        ['Jun 02', 'Adobe alumni', 'Reconnected', false],
      ],
    },
    {
      id: 'tom', name: 'Tom Reyes', first: 'Tom', initials: 'TR',
      role: 'Staff Eng', company: 'Vercel', pal: 'butter', loc: 'Remote',
      anchor: 'Edge runtime nerd; we both collect mechanical keyboards.',
      warmth: 70, lastDays: 8, fav: false, mutuals: 6, since: '2024',
      priority: 'standard', field: 'Engineering',
      circles: ['SF Tech'],
      tags: ['Engineer', 'Keyboards'],
      nudge: 'Sent you a keyboard build link',
      links: ['linkedin', 'github'],
      timeline: [
        ['Oct 24', 'Slack', 'Keyboard build chat', true],
        ['Sep 30', 'Conf hallway', 'Edge runtime talk', false],
      ],
    },
  ];
  const byId = Object.fromEntries(C.map((c) => [c.id, c]));

  // ---- events ----
  const EVENTS = [
    {
      id: 'summit', name: 'SF Tech Summit 2026', short: 'SF Tech Summit',
      date: 'Jun 12–14', when: 'in 12 days', venue: 'Moscone West', going: '2,400',
      youKnow: 18, reviewed: 3, pal: 'mint', status: 'next', cat: 'conference',
      attendees: ['sarah', 'marcus', 'priya', 'david', 'tom'],
    },
    {
      id: 'datameet', name: 'Data Eng Meetup · Nov', short: 'Data Eng Meetup',
      date: 'Nov 21', when: 'in 24 days', venue: 'GitHub HQ', going: '180',
      youKnow: 6, reviewed: 0, pal: 'peach', status: 'soon', cat: 'meetup',
      attendees: ['priya', 'tom', 'sarah'],
    },
    {
      id: 'designjam', name: 'Bay Area Design Jam', short: 'Design Jam',
      date: 'Dec 03', when: 'in 36 days', venue: 'Figma SF', going: '320',
      youKnow: 9, reviewed: 0, pal: 'blush', status: 'soon', cat: 'workshop',
      attendees: ['sarah', 'lena', 'priya'],
    },
    {
      id: 'founders', name: 'Founders Dinner', short: 'Founders Dinner',
      date: 'Oct 09', when: 'last week', venue: 'Tartine', going: '24',
      youKnow: 5, reviewed: 5, pal: 'lilac', status: 'past', cat: 'dinner',
      attendees: ['marcus', 'david'],
    },
    {
      id: 'mixer', name: 'SF Tech Mixer', short: 'Tech Mixer',
      date: 'Dec 12', when: 'in 9 days', venue: 'The Pearl', going: '140',
      youKnow: 11, reviewed: 0, pal: 'sky', status: 'soon', cat: 'networking',
      attendees: ['sarah', 'tom', 'lena', 'priya'],
    },
  ];
  const eventById = Object.fromEntries(EVENTS.map((e) => [e.id, e]));

  // ---- priority tiers (for people of varying degrees) ----
  const PRIORITY = {
    vip:      { id: 'vip',      label: 'VIP',      short: 'VIP', rank: 0, pal: 'blush', desc: 'Top relationships — protect these' },
    key:      { id: 'key',      label: 'Key',      short: 'KEY', rank: 1, pal: 'butter', desc: 'Active & important' },
    standard: { id: 'standard', label: 'Standard', short: 'STD', rank: 2, pal: 'sky', desc: 'Keep warm over time' },
  };
  const priorityOf = (c) => PRIORITY[c.priority] || PRIORITY.standard;

  // ---- fields / industries ----
  const FIELDS = ['Design', 'Engineering', 'Product', 'Investment', 'Startup'];

  // ---- event categories ----
  const EVENT_CATS = {
    conference: { id: 'conference', label: 'Conference', icon: 'events',  pal: 'mint'  },
    meetup:     { id: 'meetup',     label: 'Meetup',     icon: 'users',   pal: 'peach' },
    workshop:   { id: 'workshop',   label: 'Workshop',   icon: 'edit',    pal: 'blush' },
    dinner:     { id: 'dinner',     label: 'Dinner',     icon: 'coffee',  pal: 'lilac' },
    networking: { id: 'networking', label: 'Networking', icon: 'network', pal: 'sky'   },
  };
  const catOf = (e) => EVENT_CATS[e.cat] || EVENT_CATS.networking;

  // ---- today's plan (smart reconnect nudges) ----
  const PLAN = [
    { id: 'p1', kind: 'reconnect', who: 'david', pal: 'sky', title: 'Reconnect with David', sub: '42 days quiet · kids’ soccer', icon: 'spark' },
    { id: 'p2', kind: 'reminder', who: 'sarah', pal: 'lilac', title: 'Coffee with Sarah', sub: 'You promised — this month', icon: 'coffee' },
    { id: 'p3', kind: 'prep', event: 'summit', pal: 'mint', title: 'Prep for SF Tech Summit', sub: '18 you know · 3 reviewed', icon: 'event' },
    { id: 'p4', kind: 'congrats', who: 'lena', pal: 'blush', title: 'Congratulate Lena', sub: 'Moved to the AI team', icon: 'star' },
  ];

  // ---- activity feed (auto-enrich) ----
  const ACTIVITY = [
    { id: 'a1', who: 'lena', type: 'job', text: 'moved to the AI team at Figma', time: '2h', pal: 'blush' },
    { id: 'a2', who: 'marcus', type: 'news', text: 'Latchkey raised a $4M seed', time: '1d', pal: 'mint' },
    { id: 'a3', who: 'priya', type: 'post', text: 'is speaking at Data Eng Meetup', time: '2d', pal: 'peach' },
    { id: 'a4', who: 'tom', type: 'job', text: 'was promoted to Staff Engineer', time: '4d', pal: 'butter' },
  ];

  // ---- circles ----
  const CIRCLES = [
    { id: 'sftech', name: 'SF Tech', count: 84, pal: 'mint', members: ['sarah', 'priya', 'tom'] },
    { id: 'founders', name: 'Founders', count: 21, pal: 'lilac', members: ['marcus'] },
    { id: 'design', name: 'Design', count: 37, pal: 'blush', members: ['sarah', 'lena'] },
    { id: 'investors', name: 'Investors', count: 12, pal: 'sky', members: ['david'] },
  ];

  window.NW = {
    PAL, contacts: C, byId, EVENTS, eventById, PLAN, ACTIVITY, CIRCLES,
    PRIORITY, priorityOf, FIELDS, EVENT_CATS, catOf,
    me: { name: 'Alex Rivera', first: 'Alex', initials: 'AR', pal: 'peach', network: 412, newWeek: 8 },
  };
})();
