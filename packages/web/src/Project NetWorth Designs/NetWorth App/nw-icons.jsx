// nw-icons.jsx — clean 1.7px line-icon set for NetWorth. Exports NWIcon to window.
function NWIcon({ name, size = 20, stroke = 'currentColor', sw = 1.7, fill = 'none', style }) {
  const c = { fill, stroke, strokeWidth: sw, strokeLinecap: 'round', strokeLinejoin: 'round' };
  const P = {
    home: <><path d="M3 9.8L11 3.2l8 6.6" {...c} /><path d="M5.4 8.6V18.4h11.2V8.6" {...c} /></>,
    network: <><circle cx="7" cy="8" r="2.7" {...c} /><circle cx="15" cy="8" r="2.7" {...c} /><path d="M2.6 18c0-2.6 2-4.2 4.4-4.2M19.4 18c0-2.6-2-4.2-4.4-4.2" {...c} /></>,
    events: <><rect x="3.4" y="4.6" width="15.2" height="14" rx="3" {...c} /><path d="M3.4 9h15.2M7.6 3.2v3M14.4 3.2v3" {...c} /></>,
    profile: <><circle cx="11" cy="7.4" r="3.2" {...c} /><path d="M4.6 18.6c0-3.4 3-5.2 6.4-5.2s6.4 1.8 6.4 5.2" {...c} /></>,
    bell: <><path d="M6 9.2a5 5 0 0110 0c0 3.8 1.5 5.2 1.5 5.2H4.5S6 13 6 9.2z" {...c} /><path d="M9.2 17.4a1.9 1.9 0 003.6 0" {...c} /></>,
    search: <><circle cx="9.4" cy="9.4" r="5.4" {...c} /><path d="M13.8 13.8l4 4" {...c} /></>,
    scan: <><path d="M4 8V5.6A1.6 1.6 0 015.6 4H8M14 4h2.4A1.6 1.6 0 0118 5.6V8M18 14v2.4a1.6 1.6 0 01-1.6 1.6H14M8 18H5.6A1.6 1.6 0 014 16.4V14" {...c} /><path d="M4.5 11h13" {...c} /></>,
    heart: <path d="M11 17.4s-6-3.8-6-8a3.3 3.3 0 016-2.1A3.3 3.3 0 0117 9.4c0 4.2-6 8-6 8z" {...c} />,
    chevron: <path d="M8.5 4l6 6.6-6 6.6" {...c} />,
    back: <path d="M13 4l-6 6.6 6 6.6" {...c} />,
    more: <><circle cx="5" cy="11" r="1.4" fill={stroke} stroke="none" /><circle cx="11" cy="11" r="1.4" fill={stroke} stroke="none" /><circle cx="17" cy="11" r="1.4" fill={stroke} stroke="none" /></>,
    plus: <path d="M11 4.5v13M4.5 11h13" {...c} />,
    spark: <><path d="M11 3.2l1.7 4.6 4.6 1.7-4.6 1.7L11 15.8 9.3 11.2 4.7 9.5l4.6-1.7z" {...c} /><path d="M17 3.5v3M18.5 5h-3" {...c} /></>,
    coffee: <><path d="M5 8.5h10v4.5a4 4 0 01-4 4H9a4 4 0 01-4-4z" {...c} /><path d="M15 9.5h1.6a1.9 1.9 0 010 3.8H15" {...c} /><path d="M8 3.6c-.6.7-.6 1.5 0 2.2M11 3.6c-.6.7-.6 1.5 0 2.2" {...c} /></>,
    star: <path d="M11 3.6l2.1 4.7 5.1.5-3.9 3.4 1.2 5L11 14.7 6.4 17.2l1.2-5L3.7 8.8l5.1-.5z" {...c} />,
    check: <path d="M5 11l4 4 8-9" {...c} />,
    checkcircle: <><circle cx="11" cy="11" r="8" {...c} /><path d="M7.5 11l2.4 2.4L15 8.3" {...c} /></>,
    x: <path d="M6 6l10 10M16 6L6 16" {...c} />,
    linkedin: <><rect x="3.5" y="3.5" width="15" height="15" rx="3.5" {...c} /><path d="M7 9.5v6M7 6.7v.01M11 15.5v-3.4c0-1.9 2.8-2 2.8.1v3.3" {...c} /></>,
    github: <path d="M8 18v-2.2c0-.7.3-1.1.6-1.4-2-.2-3.6-1-3.6-3.6 0-.8.3-1.4.7-1.9-.1-.2-.3-1 .1-2 0 0 .6-.2 2 .8a7 7 0 013.2 0c1.4-1 2-.8 2-.8.4 1 .2 1.8.1 2 .4.5.7 1.1.7 1.9 0 2.6-1.6 3.3-3.6 3.6.3.3.6.8.6 1.6V18" {...c} />,
    mail: <><rect x="3" y="5" width="16" height="12" rx="3" {...c} /><path d="M4 6.8l7 4.6 7-4.6" {...c} /></>,
    arrow: <path d="M4.5 11h13M12 5.5l5.5 5.5L12 16.5" {...c} />,
    users: <><circle cx="8" cy="8" r="2.6" {...c} /><path d="M3 17.5c0-2.7 2.2-4.2 5-4.2s5 1.5 5 4.2" {...c} /><path d="M14 6.2a2.6 2.6 0 010 5M15.4 13.6c2 .5 3.1 1.8 3.1 3.9" {...c} /></>,
    lock: <><rect x="5" y="9.5" width="12" height="8.5" rx="2.4" {...c} /><path d="M7.5 9.5V7.4a3.5 3.5 0 017 0v2.1" {...c} /></>,
    pin: <><path d="M11 18.5s5.2-4.6 5.2-8.4A5.2 5.2 0 105.8 10c0 3.8 5.2 8.5 5.2 8.5z" {...c} /><circle cx="11" cy="9.8" r="1.9" {...c} /></>,
    brief: <><rect x="3.5" y="7" width="15" height="10.5" rx="2.6" {...c} /><path d="M8 7V5.6A1.6 1.6 0 019.6 4h2.8A1.6 1.6 0 0114 5.6V7" {...c} /><path d="M3.5 11.5h15" {...c} /></>,
    trend: <><path d="M4 14.5l4-4 3 2.5 5-6" {...c} /><path d="M15 6.8h2.2V9" {...c} /></>,
    news: <><rect x="3.5" y="4.5" width="13" height="13" rx="2.4" {...c} /><path d="M16.5 8h1.5a1 1 0 011 1v6.5a2 2 0 01-2 2" {...c} /><path d="M6.5 8h6M6.5 11h6M6.5 14h3.5" {...c} /></>,
    edit: <><path d="M13.5 5.5l3 3M4 17.5l.1-3.1 9.2-9.2a1.5 1.5 0 012.1 0l1 1a1.5 1.5 0 010 2.1l-9.2 9.2z" {...c} /></>,
    filter: <path d="M4 6h14M6.5 11h9M9 16h4" {...c} />,
    share: <><circle cx="6" cy="11" r="2.3" {...c} /><circle cx="15.5" cy="6" r="2.3" {...c} /><circle cx="15.5" cy="16" r="2.3" {...c} /><path d="M8 9.9l5.5-2.8M8 12.1l5.5 2.8" {...c} /></>,
    intro: <><circle cx="11" cy="6.5" r="2.6" {...c} /><path d="M5 17c0-2.4 2.7-3.8 6-3.8s6 1.4 6 3.8" {...c} /><path d="M3 10.5l1.6-1.6M3 10.5l1.6 1.6M3 10.5h3M19 10.5l-1.6-1.6M19 10.5l-1.6 1.6M19 10.5h-3" {...c} /></>,
    flame: <path d="M11 3.5s4 3.2 4 7.2a4 4 0 11-8 0c0-1.3.6-2.3 1.2-3 .1 1.1.8 1.7 1.5 1.7.9 0 1.3-.9.6-2.2-.8-1.6.7-3.7.7-3.7z" {...c} />,
    sun: <><circle cx="11" cy="11" r="3.6" {...c} /><path d="M11 3.5v2M11 16.5v2M3.5 11h2M16.5 11h2M5.7 5.7l1.4 1.4M14.9 14.9l1.4 1.4M16.3 5.7l-1.4 1.4M7.1 14.9l-1.4 1.4" {...c} /></>,
    crown: <><path d="M3.5 7.5l2.8 2.4L11 5l4.7 4.9 2.8-2.4-1.3 8.1H4.8z" {...c} /><path d="M4.8 18h12.4" {...c} /></>,
    qr: <><rect x="3.5" y="3.5" width="6" height="6" rx="1.2" {...c} /><rect x="12.5" y="3.5" width="6" height="6" rx="1.2" {...c} /><rect x="3.5" y="12.5" width="6" height="6" rx="1.2" {...c} /><path d="M12.5 12.5h2.5v2.5M18.5 12.5v6M15 18.5h-2.5M18.5 15.5h-2" {...c} /></>,
    card: <><rect x="2.8" y="5.5" width="16.4" height="11" rx="2.4" {...c} /><circle cx="7.2" cy="10" r="1.7" {...c} /><path d="M11.5 9h4.5M11.5 12h4.5M5 13.5h6" {...c} /></>,
    camera: <><path d="M3.5 8.2A1.7 1.7 0 015.2 6.5h1.3l1-1.6h5l1 1.6h1.3a1.7 1.7 0 011.7 1.7v7.1a1.7 1.7 0 01-1.7 1.7H5.2a1.7 1.7 0 01-1.7-1.7z" {...c} /><circle cx="11" cy="11.4" r="3" {...c} /></>,
    building: <><rect x="5" y="3.5" width="12" height="15" rx="1.6" {...c} /><path d="M8 7h2M12 7h2M8 10h2M12 10h2M8 13h2M12 13h2M9.5 18.5v-2.5h3v2.5" {...c} /></>,
    flash: <path d="M11.5 2.5L5 11.5h5l-1.5 8 6.5-9h-5z" {...c} />,
    grid: <><rect x="3.5" y="3.5" width="6" height="6" rx="1.4" {...c} /><rect x="12.5" y="3.5" width="6" height="6" rx="1.4" {...c} /><rect x="3.5" y="12.5" width="6" height="6" rx="1.4" {...c} /><rect x="12.5" y="12.5" width="6" height="6" rx="1.4" {...c} /></>,
    list: <><path d="M7 5.5h11M7 11h11M7 16.5h11" {...c} /><circle cx="3.6" cy="5.5" r="1.1" fill={stroke} stroke="none" /><circle cx="3.6" cy="11" r="1.1" fill={stroke} stroke="none" /><circle cx="3.6" cy="16.5" r="1.1" fill={stroke} stroke="none" /></>,
    clock: <><circle cx="11" cy="11" r="8" {...c} /><path d="M11 6.5V11l3 2" {...c} /></>,
    dollar: <><path d="M11 3.5v15M14.2 6.5c-.7-1-1.9-1.5-3.2-1.5-1.9 0-3.4 1.1-3.4 2.8 0 3.8 7 2 7 5.8 0 1.7-1.5 2.9-3.6 2.9-1.5 0-2.8-.6-3.5-1.7" {...c} /></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" style={{ display: 'block', flex: '0 0 auto', ...style }}>
      {P[name] || null}
    </svg>
  );
}
window.NWIcon = NWIcon;
