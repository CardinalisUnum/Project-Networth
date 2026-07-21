// nw-web-enhancements.jsx
// Full replacement layer: wires search, fixes Pre-Game, Schedule/Snooze,
// favorite toggle, timeline, ⌘K shortcut, and all user paths.

const {
  NWIcon, Avatar, AvatarStack, Drawer, Modal, PriorityBadge, PriorityDot,
  FieldChip, WarmthBar, WarmthLabel, AnchorNote, Tag, Pill, PageHead,
  ImgSlot, Sidebar, useTweaks, TweaksPanel, TweakSection, TweakRadio,
  TweakSelect, TweakSlider, TweakColor, TweakToggle,
} = window;

// ─── helpers ────────────────────────────────────────────────────────────────
function addDays(n) { const d = new Date(); d.setDate(d.getDate() + n); return d; }
function fmtDate(d) { return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
function fmtShort(d) { return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); }
function todayISO() { return new Date().toISOString().split('T')[0]; }

// ─── Schedule Panel ──────────────────────────────────────────────────────────
function SchedulePanel({ contact, onClose, onConfirm }) {
  const [selected, setSelected] = React.useState(null);
  const [customDate, setCustomDate] = React.useState('');
  const [time, setTime] = React.useState('09:00');

  const presets = [
    { id: 'today', label: 'Today',      date: addDays(0) },
    { id: 'tmrw',  label: 'Tomorrow',   date: addDays(1) },
    { id: '1w',    label: 'In a week',  date: addDays(7) },
    { id: '2w',    label: 'In 2 weeks', date: addDays(14) },
    { id: '1m',    label: 'Next month', date: addDays(30) },
  ];

  const label = React.useMemo(() => {
    if (selected === 'custom') return customDate ? fmtShort(new Date(customDate + 'T00:00:00')) : null;
    const p = presets.find((x) => x.id === selected);
    return p ? fmtShort(p.date) : null;
  }, [selected, customDate]);

  const canConfirm = selected && (selected !== 'custom' || customDate);

  return (
    <div className="nw-schedule-panel">
      <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 13 }}>
        <div>
          <div className="nw-eyebrow" style={{ marginBottom: 2 }}>Set a reminder</div>
          <div className="nw-name" style={{ fontSize: 13.5 }}>When to reconnect with {contact.first}?</div>
        </div>
        <div className="nw-iconbtn-web" style={{ width: 30, height: 30, flex: '0 0 auto' }} onClick={onClose}>
          <NWIcon name="x" size={14} />
        </div>
      </div>
      <div className="nw-sched-presets">
        {presets.map((p) => (
          <div key={p.id} className={'nw-sched-chip' + (selected === p.id ? ' on' : '')} onClick={() => setSelected(p.id)}>
            {p.label}<span>{fmtDate(p.date)}</span>
          </div>
        ))}
        <div className={'nw-sched-chip' + (selected === 'custom' ? ' on' : '')} onClick={() => setSelected('custom')}>
          Custom<span>pick any date</span>
        </div>
      </div>
      {selected === 'custom' && (
        <div style={{ marginBottom: 12 }}>
          <input className="nw-sched-input" type="date" value={customDate} min={todayISO()}
            onChange={(e) => setCustomDate(e.target.value)} />
        </div>
      )}
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase',
          color: 'var(--ink-3)', marginBottom: 6 }}>Time</div>
        <input className="nw-sched-input" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
      </div>
      <div className="nw-row" style={{ gap: 10 }}>
        <button className="nw-btn sm ghost" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
        <button className="nw-btn sm" style={{ flex: 1 }} disabled={!canConfirm}
          onClick={() => canConfirm && onConfirm(label, time)}>
          <NWIcon name="check" size={16} stroke="var(--accent-ink)" sw={2.2} />Set Reminder
        </button>
      </div>
    </div>
  );
}

// ─── Snooze Sheet ────────────────────────────────────────────────────────────
function SnoozeSheet({ contact, onClose, onConfirm }) {
  const opts = [
    { id: '1w', label: 'Snooze 1 week',  sub: fmtShort(addDays(7)),  days: 7,  pal: 'butter' },
    { id: '2w', label: 'Snooze 2 weeks', sub: fmtShort(addDays(14)), days: 14, pal: 'peach'  },
    { id: '1m', label: 'Snooze 1 month', sub: fmtShort(addDays(30)), days: 30, pal: 'sky'    },
  ];
  return (
    <div className="nw-snooze-sheet">
      <div className="nw-eyebrow" style={{ marginBottom: 10 }}>Remind me again in…</div>
      {opts.map((o) => (
        <div key={o.id} className="nw-snooze-opt" onClick={() => onConfirm(o.sub, o.days)}>
          <div className="nw-chip" style={{ width: 34, height: 34, background: 'var(--c-' + o.pal + '-bg)' }}>
            <NWIcon name="coffee" size={17} stroke="#fff" sw={1.9} />
          </div>
          <div><div>{o.label}</div><div className="nw-snooze-sub">{o.sub}</div></div>
          <NWIcon name="chevron" size={14} stroke="var(--ink-3)" />
        </div>
      ))}
      <button className="nw-btn sm ghost" style={{ width: '100%', marginTop: 6 }} onClick={onClose}>Cancel</button>
    </div>
  );
}

// ─── Contact Drawer (Schedule + Snooze + Fav toggle) ─────────────────────────
const WLINK_LABEL = { linkedin: 'LinkedIn', github: 'GitHub', mail: 'Email' };

function ContactDrawer({ id, onClose, openContact, t }) {
  const NW = window.NW;
  const c = NW.byId[id];
  if (!c) return null;
  const hand = t && t.anchorStyle === 'hand';
  const introVia = NW.contacts.find((o) => o.id !== c.id && o.circles.some((x) => c.circles.includes(x)));

  const [panel, setPanel] = React.useState(null);
  const [confirmed, setConfirmed] = React.useState(null);
  const [fav, setFav] = React.useState(c.fav);
  const [toast, setToast] = React.useState(null);

  function showToast(msg) { setToast(msg); setTimeout(() => setToast(null), 2800); }
  function onScheduleConfirm(dateLabel, time) {
    setPanel(null); setConfirmed({ type: 'schedule', label: dateLabel + ' at ' + time });
    showToast('Reminder set — ' + dateLabel + ' at ' + time);
  }
  function onSnoozeConfirm(dateLabel) {
    setPanel(null); setConfirmed({ type: 'snooze', label: 'Until ' + dateLabel });
    showToast('Snoozed until ' + dateLabel);
  }

  return (
    <Drawer onClose={onClose}>
      <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'center',
        padding: '16px 18px', borderBottom: '1px solid var(--line)' }}>
        <span className="nw-eyebrow">Contact</span>
        <div className="nw-row" style={{ gap: 8 }}>
          <div className="nw-iconbtn-web" style={{ width: 36, height: 36 }} onClick={() => setFav((f) => !f)}
            title={fav ? 'Remove from favourites' : 'Add to favourites'}>
            <NWIcon name="heart" size={17}
              fill={fav ? 'var(--hot)' : 'none'}
              stroke={fav ? 'var(--hot)' : 'var(--ink)'} sw={fav ? 0 : 1.7} />
          </div>
          <div className="nw-iconbtn-web" style={{ width: 36, height: 36 }} onClick={onClose}>
            <NWIcon name="x" size={18} />
          </div>
        </div>
      </div>

      <div className="dbody">
        <div className="nw-col" style={{ alignItems: 'center', textAlign: 'center', marginBottom: 18 }}>
          <Avatar c={c} size={88} fontScale={0.36} />
          <div className="nw-title" style={{ fontSize: 22, marginTop: 12 }}>{c.name}</div>
          <div className="nw-sub" style={{ fontWeight: 600, marginTop: 2 }}>{c.role} · {c.company}</div>
          <div className="nw-row" style={{ gap: 7, marginTop: 11, flexWrap: 'wrap', justifyContent: 'center' }}>
            <PriorityBadge priority={c.priority} /><FieldChip field={c.field} />
            <span className="nw-field"><NWIcon name="pin" size={11} stroke="var(--ink-3)" sw={1.8} />{c.loc}</span>
          </div>
        </div>

        <div className="nw-row" style={{ gap: 10, marginBottom: 16 }}>
          {c.links.map((l) => (
            <div key={l} className="nw-card nw-hov"
              style={{ flex: 1, height: 58, display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center', gap: 4, borderRadius: 'var(--radius-sm)' }}>
              <NWIcon name={l} size={19} />
              <span style={{ fontSize: 11, fontWeight: 650, color: 'var(--ink-2)' }}>{WLINK_LABEL[l]}</span>
            </div>
          ))}
        </div>

        <AnchorNote text={c.anchor} hand={hand} label="Memory Jogger" size="lg" style={{ marginBottom: 16 }} />

        <div className="nw-card" style={{ padding: 15, marginBottom: 16 }}>
          <div className="nw-row" style={{ justifyContent: 'space-between', marginBottom: 9 }}>
            <span className="nw-h2" style={{ fontSize: 14 }}>Relationship warmth</span>
            <WarmthLabel value={c.warmth} days={c.lastDays} />
          </div>
          <WarmthBar value={c.warmth} />
        </div>

        <div className="nw-pcard peach" style={{ padding: 15, marginBottom: 16 }}>
          <div className="nw-row" style={{ gap: 11, alignItems: 'center' }}>
            <div className="nw-chip" style={{ width: 38, height: 38, background: 'var(--c-peach-bg)' }}>
              <NWIcon name="coffee" size={20} stroke="#fff" sw={1.9} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="nw-eyebrow" style={{ marginBottom: 3 }}>Smart reminder</div>
              <div className="nw-name" style={{ fontSize: 14 }}>{c.nudge}</div>
            </div>
          </div>
          {confirmed && (
            <div className="nw-reminder-badge">
              <NWIcon name="checkcircle" size={16} stroke="var(--c-mint-bg)" />
              {confirmed.type === 'schedule' ? 'Reminder: ' : ''}{confirmed.label}
            </div>
          )}
          {!panel && !confirmed && (
            <div className="nw-row" style={{ gap: 10, marginTop: 13 }}>
              <button className="nw-btn sm" style={{ flex: 1 }} onClick={() => setPanel('schedule')}>
                <NWIcon name="spark" size={15} stroke="var(--accent-ink)" sw={1.9} />Schedule
              </button>
              <button className="nw-btn sm ghost" style={{ flex: 1 }} onClick={() => setPanel('snooze')}>
                <NWIcon name="coffee" size={15} stroke="var(--accent)" sw={1.9} />Snooze
              </button>
            </div>
          )}
          {confirmed && (
            <button className="nw-btn sm ghost" style={{ width: '100%', marginTop: 10 }}
              onClick={() => { setConfirmed(null); setPanel('schedule'); }}>
              Change reminder
            </button>
          )}
          {panel === 'schedule' && <SchedulePanel contact={c} onClose={() => setPanel(null)} onConfirm={onScheduleConfirm} />}
          {panel === 'snooze' && <SnoozeSheet contact={c} onClose={() => setPanel(null)} onConfirm={onSnoozeConfirm} />}
        </div>

        <div className="nw-card" style={{ padding: 15, marginBottom: 16 }}>
          <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span className="nw-h2" style={{ fontSize: 14 }}>Mutual connections</span>
            <span className="nw-seeall">{c.mutuals}</span>
          </div>
          <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <AvatarStack ids={NW.contacts.filter((o) => o.id !== c.id).map((o) => o.id)} size={32} max={5} extra={c.mutuals - 5} />
            <div className="nw-row" style={{ gap: 5, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              {c.circles.map((x) => <span key={x} className="nw-tag soft">{x}</span>)}
            </div>
          </div>
          {introVia && (
            <button className="nw-btn sm ghost" style={{ marginTop: 14, justifyContent: 'space-between', padding: '0 14px' }}>
              <span className="nw-row" style={{ gap: 9, alignItems: 'center' }}>
                <Avatar c={introVia} size={26} />
                <span style={{ fontSize: 13 }}>Warm intro via {introVia.first}</span>
              </span>
              <NWIcon name="intro" size={19} stroke="var(--accent)" sw={1.8} />
            </button>
          )}
        </div>

        <div className="nw-card" style={{ padding: 16 }}>
          <div className="nw-h2" style={{ fontSize: 14, marginBottom: 14 }}>Your history</div>
          <div className="nw-tl">
            {c.timeline.map((h, i) => (
              <div key={i} style={{ position: 'relative', paddingBottom: i < c.timeline.length - 1 ? 16 : 0 }}>
                <span className={'nw-tlnode' + (h[3] ? ' on' : '')}></span>
                <div className="nw-row" style={{ gap: 7, alignItems: 'baseline' }}>
                  <span className="nw-name" style={{ fontSize: 13.5 }}>{h[1]}</span>
                  <span className="nw-meta" style={{ fontSize: 11 }}>{h[0]}</span>
                </div>
                <div className="nw-meta" style={{ fontSize: 12, marginTop: 1 }}>{h[2]}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {toast && (
        <div className="nw-toast" style={{ bottom: 20 }}>
          <NWIcon name="checkcircle" size={17} stroke="#fff" />{toast}
        </div>
      )}
    </Drawer>
  );
}

// ─── Enhanced TopBar with real search + ⌘K ───────────────────────────────────
function TopBar({ title, onAdd, searchQuery, onSearch, route }) {
  const [focused, setFocused] = React.useState(false);
  const inputRef = React.useRef(null);

  React.useEffect(() => {
    function handler(e) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current && inputRef.current.focus();
      }
    }
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  function clear() { onSearch(''); if (inputRef.current) { inputRef.current.focus(); } }

  return (
    <div className="nw-topbar">
      <div className={'nw-topsearch' + (focused ? ' focused' : '')}
        onClick={() => inputRef.current && inputRef.current.focus()}>
        <NWIcon name="search" size={18} stroke={focused ? 'var(--accent)' : 'var(--ink-3)'} />
        <input ref={inputRef}
          placeholder="Search people, companies, anchor notes…"
          value={searchQuery}
          onChange={(e) => onSearch(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(e) => { if (e.key === 'Escape') { clear(); e.currentTarget.blur(); } }}
        />
        {searchQuery
          ? <div className="nw-search-clear" onClick={clear}><NWIcon name="x" size={12} stroke="var(--surface)" /></div>
          : <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--ink-3)', border: '1px solid var(--line)', borderRadius: 6, padding: '2px 6px', whiteSpace: 'nowrap' }}>⌘K</span>}
      </div>
      <div style={{ flex: 1 }} />
      <div className="nw-iconbtn-web" onClick={onAdd} title="Scan a card"><NWIcon name="scan" size={19} /></div>
      <div className="nw-iconbtn-web" style={{ position: 'relative' }}>
        <NWIcon name="bell" size={19} />
        <span style={{ position: 'absolute', top: 9, right: 10, width: 7, height: 7, borderRadius: 4,
          background: 'var(--hot)', border: '1.5px solid var(--surface)' }}></span>
      </div>
    </div>
  );
}

// ─── Enhanced WebNetwork with search filtering ────────────────────────────────
const NFILTERS = ['All', 'VIP', 'Key', 'Standard', 'Favs', 'Cooling'];

function CrowHead() {
  return (
    <div className="nw-crowhead">
      <span>Name</span><span className="col-field">Field · Company</span>
      <span>Priority</span><span className="col-warm">Relationship</span><span></span>
    </div>
  );
}

function ContactRow({ c, openContact }) {
  return (
    <div className="nw-crow" onClick={() => openContact(c.id)}>
      <div className="nw-row" style={{ gap: 12, minWidth: 0 }}>
        <Avatar c={c} size={42} />
        <div style={{ minWidth: 0 }}>
          <div className="nw-name">{c.name}</div>
          <div className="nw-meta" style={{ marginTop: 1 }}>{c.role}</div>
        </div>
        {c.fav && <NWIcon name="heart" size={15} fill="var(--hot)" stroke="var(--hot)" sw={0} />}
      </div>
      <div className="col-field">
        <FieldChip field={c.field} />
        <div className="nw-meta" style={{ fontSize: 11, marginTop: 4 }}>{c.company}</div>
      </div>
      <div><PriorityBadge priority={c.priority} size="sm" /></div>
      <div className="col-warm" style={{ paddingRight: 8 }}>
        <div className="nw-row" style={{ justifyContent: 'space-between', marginBottom: 5 }}>
          <WarmthLabel value={c.warmth} days={c.lastDays} />
          <span className="nw-meta" style={{ fontSize: 11 }}>{c.mutuals} mutual</span>
        </div>
        <WarmthBar value={c.warmth} />
      </div>
      <NWIcon name="chevron" size={16} stroke="var(--ink-3)" />
    </div>
  );
}

function ContactGridCard({ c, openContact, hand }) {
  return (
    <div className="nw-card nw-hov" onClick={() => openContact(c.id)} style={{ padding: 16 }}>
      <div className="nw-row" style={{ gap: 12, alignItems: 'flex-start' }}>
        <Avatar c={c} size={46} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="nw-name">{c.name}</div>
          <div className="nw-meta" style={{ marginTop: 1 }}>{c.role} · {c.company}</div>
        </div>
        <NWIcon name="heart" size={17} fill={c.fav ? 'var(--hot)' : 'none'} stroke={c.fav ? 'var(--hot)' : 'var(--ink-3)'} sw={c.fav ? 0 : 1.7} />
      </div>
      <div className="nw-row" style={{ gap: 7, marginTop: 11, flexWrap: 'wrap' }}>
        <PriorityBadge priority={c.priority} size="sm" /><FieldChip field={c.field} />
      </div>
      <AnchorNote text={c.anchor} hand={hand} style={{ marginTop: 12 }} />
    </div>
  );
}

function WebNetwork({ go, openContact, initial, t, searchQuery }) {
  const NW = window.NW;
  const [filter, setFilter] = React.useState(
    initial && initial.priority ? ({ vip: 'VIP', key: 'Key', standard: 'Standard' }[initial.priority]) : 'All');
  const [field, setField] = React.useState(null);
  const [view, setView] = React.useState('list');
  const hand = t && t.anchorStyle === 'hand';
  const q = (searchQuery || '').toLowerCase().trim();

  let list = NW.contacts.slice();
  if (filter === 'Favs')     list = list.filter((c) => c.fav);
  else if (filter === 'Cooling') list = list.filter((c) => c.warmth < 50);
  else if (filter === 'VIP')    list = list.filter((c) => c.priority === 'vip');
  else if (filter === 'Key')    list = list.filter((c) => c.priority === 'key');
  else if (filter === 'Standard') list = list.filter((c) => c.priority === 'standard');
  if (field) list = list.filter((c) => c.field === field);

  if (q) {
    list = list.filter((c) =>
      c.name.toLowerCase().includes(q) ||
      (c.company || '').toLowerCase().includes(q) ||
      (c.role || '').toLowerCase().includes(q) ||
      (c.anchor || '').toLowerCase().includes(q) ||
      (c.field || '').toLowerCase().includes(q) ||
      (c.loc || '').toLowerCase().includes(q)
    );
  }

  const grouped = filter === 'All' && !q;
  const tiers = ['vip', 'key', 'standard'];

  return (
    <div className="nw-wrap nw-fadein">
      <PageHead eyebrow="412 people · 4 VIP · 8 added this week" title="My Network">
        <div className="nw-seg">
          <div className={view === 'list' ? 'on' : ''} onClick={() => setView('list')}><NWIcon name="list" size={16} />List</div>
          <div className={view === 'grid' ? 'on' : ''} onClick={() => setView('grid')}><NWIcon name="grid" size={16} />Cards</div>
        </div>
      </PageHead>

      {q && (
        <div className="nw-search-header">
          <NWIcon name="search" size={16} stroke="var(--accent)" />
          <span>{list.length > 0 ? list.length + ' result' + (list.length !== 1 ? 's' : '') : 'No results'}</span>
          <span className="nw-search-count">for "{searchQuery}"</span>
        </div>
      )}

      <div className="nw-row" style={{ gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        {NFILTERS.map((f) => (
          <Pill key={f} active={filter === f}
            icon={f === 'Favs' ? 'heart' : f === 'Cooling' ? 'flame' : f === 'VIP' ? 'crown' : null}
            onClick={() => setFilter(f)}>{f}</Pill>
        ))}
        <span style={{ width: 1, height: 22, background: 'var(--line)', margin: '0 4px', alignSelf: 'center' }} />
        <Pill active={!field} onClick={() => setField(null)}>All fields</Pill>
        {NW.FIELDS.map((f) => <Pill key={f} active={field === f} onClick={() => setField(field === f ? null : f)}>{f}</Pill>)}
      </div>

      {list.length === 0 && q && (
        <div className="nw-empty-search">
          <div className="icon">🔍</div>
          <div className="title">No one matches "{searchQuery}"</div>
          <div className="sub">Try a different name, company, or field.</div>
        </div>
      )}

      {list.length === 0 && !q && (
        <div className="nw-sub" style={{ textAlign: 'center', padding: '40px 0' }}>No one matches those filters.</div>
      )}

      {list.length > 0 && (grouped ? (
        tiers.map((tk) => {
          const sub = list.filter((c) => (c.priority || 'standard') === tk);
          if (!sub.length) return null;
          const p = NW.PRIORITY[tk];
          return (
            <div key={tk} style={{ marginBottom: 8 }}>
              <div className="nw-tierband">
                {tk === 'vip' && <NWIcon name="crown" size={16} stroke={'var(--c-' + p.pal + '-bg)'} sw={2} />}
                <PriorityDot priority={tk} size={tk === 'vip' ? 0 : 9} />
                <h2 className="nw-h2" style={{ fontSize: 15, color: 'var(--c-' + p.pal + '-bg)' }}>{p.label}</h2>
                <span className="nw-meta" style={{ fontSize: 12 }}>· {p.desc}</span>
                <span style={{ marginLeft: 'auto', fontSize: 12, fontWeight: 700, color: 'var(--ink-3)' }}>{sub.length}</span>
              </div>
              {view === 'list'
                ? <div className="nw-card" style={{ padding: '14px 8px' }}><CrowHead />{sub.map((c) => <ContactRow key={c.id} c={c} openContact={openContact} />)}</div>
                : <div className="nw-grid nw-g3">{sub.map((c) => <ContactGridCard key={c.id} c={c} openContact={openContact} hand={hand} />)}</div>}
            </div>
          );
        })
      ) : (
        view === 'list'
          ? <div className="nw-card" style={{ padding: '14px 8px' }}><CrowHead />{list.map((c) => <ContactRow key={c.id} c={c} openContact={openContact} />)}</div>
          : <div className="nw-grid nw-g3">{list.map((c) => <ContactGridCard key={c.id} c={c} openContact={openContact} hand={hand} />)}</div>
      ))}
    </div>
  );
}

// ─── Enhanced WebEvents with search ──────────────────────────────────────────
function WebEvents({ openPregame, searchQuery }) {
  const NW = window.NW;
  const [tab, setTab] = React.useState('Upcoming');
  const [cat, setCat] = React.useState(null);
  const q = (searchQuery || '').toLowerCase().trim();

  let list = NW.EVENTS.filter((e) => tab === 'Upcoming' ? e.status !== 'past' : e.status === 'past');
  if (cat) list = list.filter((e) => e.cat === cat);
  if (q) list = list.filter((e) =>
    e.name.toLowerCase().includes(q) ||
    (e.venue || '').toLowerCase().includes(q) ||
    (e.short || '').toLowerCase().includes(q)
  );
  const cats = Object.values(NW.EVENT_CATS);

  return (
    <div className="nw-wrap nw-fadein">
      <PageHead eyebrow="4 coming up · 18 contacts attending" title="Events">
        <button className="nw-btn auto ghost" onClick={() => window.dispatchEvent(new CustomEvent('nw-add-event'))}>
          <NWIcon name="plus" size={17} stroke="var(--ink)" sw={2} />Add event
        </button>
      </PageHead>

      {q && (
        <div className="nw-search-header">
          <NWIcon name="search" size={16} stroke="var(--accent)" />
          <span>{list.length} event{list.length !== 1 ? 's' : ''}</span>
          <span className="nw-search-count">matching "{searchQuery}"</span>
        </div>
      )}

      <div className="nw-row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div className="nw-seg">
          {['Upcoming', 'Past'].map((tb) => <div key={tb} className={tab === tb ? 'on' : ''} onClick={() => setTab(tb)}>{tb}</div>)}
        </div>
        <div className="nw-row" style={{ gap: 8, flexWrap: 'wrap' }}>
          <Pill active={!cat} onClick={() => setCat(null)}>All types</Pill>
          {cats.map((k) => <Pill key={k.id} active={cat === k.id} icon={k.icon} onClick={() => setCat(cat === k.id ? null : k.id)}>{k.label}</Pill>)}
        </div>
      </div>

      {list.length === 0
        ? <div className="nw-sub" style={{ textAlign: 'center', padding: '40px 0' }}>No events here.</div>
        : <div className="nw-grid nw-g2">
            {list.map((e) => {
              const k = NW.catOf(e);
              const upcoming = e.status !== 'past';
              const pct = Math.round((e.reviewed / e.youKnow) * 100) || 0;
              return (
                <div key={e.id} className={'nw-pcard ' + e.pal} style={{ overflow: 'hidden' }}>
                  <div style={{ position: 'relative' }}>
                    <ImgSlot id={'wevt-' + e.id} h={130} radius={0} placeholder={e.short + ' banner'} />
                    <div className="nw-row" style={{ position: 'absolute', top: 12, left: 12, gap: 6 }}>
                      {e.status === 'next' ? <span className="nw-tag hot">NEXT UP</span>
                        : e.status === 'past' ? <span className="nw-tag" style={{ background: 'rgba(0,0,0,.5)', color: '#fff' }}>PAST</span>
                          : <span className="nw-tag" style={{ background: 'var(--surface)', color: 'var(--ink-2)', border: '1px solid var(--line)' }}>{e.when}</span>}
                    </div>
                    <span className="nw-tag" style={{ position: 'absolute', top: 12, right: 12,
                      background: 'var(--c-' + k.pal + '-bg)', color: '#fff' }}>
                      <NWIcon name={k.icon} size={11} stroke="#fff" sw={2} />{k.label}
                    </span>
                  </div>
                  <div style={{ padding: 18 }}>
                    <div className="nw-title" style={{ fontSize: 19, marginBottom: 5 }}>{e.name}</div>
                    <div className="nw-sub" style={{ marginBottom: 15 }}>{e.date} · {e.venue} · {e.going} going</div>
                    <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                      <div className="nw-row" style={{ gap: 10, alignItems: 'center' }}>
                        <AvatarStack ids={e.attendees} size={30} max={4} extra={e.youKnow - 4} />
                        <span className="nw-meta" style={{ fontWeight: 600 }}>{e.youKnow} you know</span>
                      </div>
                      {upcoming
                        ? <button className="nw-btn sm auto" onClick={() => openPregame(e.id)}>
                            <NWIcon name="spark" size={16} stroke="var(--accent-ink)" sw={1.9} />Pre-Game
                          </button>
                        : <span className="nw-row" style={{ gap: 5, color: 'var(--c-mint-bg)', fontSize: 13, fontWeight: 700 }}>
                            <NWIcon name="checkcircle" size={16} stroke="var(--c-mint-bg)" />Reviewed
                          </span>}
                    </div>
                    {upcoming && e.reviewed > 0 && (
                      <div className="nw-row" style={{ gap: 10, marginTop: 14, alignItems: 'center' }}>
                        <div className="nw-track" style={{ flex: 1 }}><i style={{ width: pct + '%', background: 'var(--accent)' }}></i></div>
                        <span className="nw-meta" style={{ fontSize: 11, fontWeight: 600 }}>{e.reviewed}/{e.youKnow} prepped</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>}
    </div>
  );
}

// ─── Enhanced WebDashboard with openPregame + search navigate ─────────────────
const WPLAN_ICON = { spark: 'spark', coffee: 'coffee', event: 'events', star: 'star' };
const WACT_ICON  = { job: 'trend', news: 'news', post: 'spark' };

function WebDashboard({ go, openContact, openScan, openPregame }) {
  const NW = window.NW;
  const cooling = [...NW.contacts].sort((a, b) => a.warmth - b.warmth).slice(0, 4);
  const next = NW.eventById.summit;

  return (
    <div className="nw-wrap nw-fadein">
      <PageHead eyebrow="Thursday, June 3" title={'Good morning, ' + NW.me.first}>
        <button className="nw-btn auto" onClick={openScan}>
          <NWIcon name="scan" size={17} stroke="var(--accent-ink)" sw={1.9} />Add contact
        </button>
      </PageHead>

      <div className="nw-grid nw-g4" style={{ marginBottom: 22 }}>
        <div className="nw-pcard mint nw-stat nw-hov" onClick={() => go('network')}>
          <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="v">412</span>
            <div className="nw-chip" style={{ width: 38, height: 38, background: 'var(--c-mint-bg)' }}>
              <NWIcon name="network" size={20} stroke="#fff" sw={1.9} />
            </div>
          </div>
          <span className="l">People in network</span>
        </div>
        <div className="nw-pcard peach nw-stat nw-hov" onClick={() => go('network', { filter: 'new' })}>
          <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="v">+8</span>
            <div className="nw-chip" style={{ width: 38, height: 38, background: 'var(--c-peach-bg)' }}>
              <NWIcon name="trend" size={20} stroke="#fff" sw={1.9} />
            </div>
          </div>
          <span className="l">New this week</span>
        </div>
        <div className="nw-pcard blush nw-stat nw-hov" onClick={() => go('network', { priority: 'vip' })}>
          <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="v">4</span>
            <div className="nw-chip" style={{ width: 38, height: 38, background: 'var(--c-blush-bg)' }}>
              <NWIcon name="crown" size={20} stroke="#fff" sw={1.9} />
            </div>
          </div>
          <span className="l">VIPs to protect</span>
        </div>
        <div className="nw-pcard butter nw-stat nw-hov" onClick={() => go('network', { filter: 'cooling' })}>
          <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="v">3</span>
            <div className="nw-chip" style={{ width: 38, height: 38, background: 'var(--c-butter-bg)' }}>
              <NWIcon name="flame" size={20} stroke="#fff" sw={1.9} />
            </div>
          </div>
          <span className="l">Going cold</span>
        </div>
      </div>

      <div className="nw-dashgrid">
        <div className="nw-col" style={{ gap: 20 }}>
          <section>
            <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 13 }}>
              <h2 className="nw-h2" style={{ fontSize: 17 }}>Today's Plan</h2>
              <span className="nw-seeall" onClick={() => go('network')}>
                4 suggestions<NWIcon name="chevron" size={12} sw={2.2} />
              </span>
            </div>
            <div className="nw-grid nw-g2">
              {NW.PLAN.map((p) => {
                const onClick = () => p.kind === 'prep' ? go('events') : openContact(p.who);
                return (
                  <div key={p.id} className={'nw-pcard ' + p.pal + ' nw-hov'} onClick={onClick}
                    style={{ padding: 15, display: 'flex', flexDirection: 'column', gap: 12, minHeight: 130 }}>
                    <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div className="nw-chip" style={{ width: 36, height: 36, background: 'var(--c-' + p.pal + '-bg)' }}>
                        <NWIcon name={WPLAN_ICON[p.icon]} size={19} stroke="#fff" sw={1.9} />
                      </div>
                      {p.who && <Avatar c={NW.byId[p.who]} size={30} ring />}
                    </div>
                    <div style={{ marginTop: 'auto' }}>
                      <div className="nw-name" style={{ fontSize: 14.5, marginBottom: 3 }}>{p.title}</div>
                      <div className="nw-meta" style={{ fontSize: 12 }}>{p.sub}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section>
            <h2 className="nw-h2" style={{ fontSize: 17, marginBottom: 13 }}>Next event</h2>
            <div className={'nw-pcard ' + next.pal} style={{ padding: 20 }}>
              <div className="nw-row" style={{ gap: 8, marginBottom: 10, alignItems: 'center' }}>
                <span className="nw-tag hot">NEXT UP</span>
                <span className="nw-tag" style={{ background: 'var(--c-mint-bg)', color: '#fff' }}>
                  <NWIcon name="events" size={11} stroke="#fff" sw={2} />Conference
                </span>
                <span className="nw-meta" style={{ fontWeight: 600 }}>{next.when}</span>
              </div>
              <div className="nw-title" style={{ fontSize: 22, marginBottom: 5 }}>{next.name}</div>
              <div className="nw-sub" style={{ marginBottom: 16 }}>{next.date} · {next.venue} · {next.going} going</div>
              <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="nw-row" style={{ gap: 11, alignItems: 'center' }}>
                  <AvatarStack ids={next.attendees} size={34} max={5} extra={next.youKnow - 5} />
                  <span className="nw-meta" style={{ fontWeight: 600 }}>{next.youKnow} you know · {next.reviewed} prepped</span>
                </div>
                <button className="nw-btn sm auto" onClick={() => openPregame(next.id)}>
                  <NWIcon name="spark" size={16} stroke="var(--accent-ink)" sw={1.9} />Pre-Game
                </button>
              </div>
            </div>
          </section>
        </div>

        <div className="nw-col" style={{ gap: 20 }}>
          <section className="nw-card" style={{ padding: '16px 18px' }}>
            <div className="nw-row" style={{ gap: 7, alignItems: 'center', marginBottom: 6 }}>
              <NWIcon name="flame" size={17} stroke="var(--ink-2)" />
              <h2 className="nw-h2" style={{ fontSize: 16 }}>Cooling off</h2>
              <span className="nw-seeall" style={{ marginLeft: 'auto' }} onClick={() => go('network')}>
                See all<NWIcon name="chevron" size={11} sw={2.2} />
              </span>
            </div>
            {cooling.map((c, i) => (
              <div key={c.id} className="nw-row nw-hov" onClick={() => openContact(c.id)}
                style={{ gap: 11, padding: '11px 0', borderBottom: i === cooling.length - 1 ? 'none' : '1px solid var(--line-2)', borderRadius: 8 }}>
                <Avatar c={c} size={38} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 5 }}>
                    <span className="nw-name" style={{ fontSize: 13.5 }}>{c.name}</span>
                    <span className="nw-meta" style={{ fontSize: 11, fontWeight: 700, color: c.warmth < 30 ? 'var(--hot)' : 'var(--c-butter-bg)' }}>
                      {c.warmth < 30 ? 'Cold' : 'Cooling'} · {c.lastDays}d
                    </span>
                  </div>
                  <WarmthBar value={c.warmth} />
                </div>
              </div>
            ))}
          </section>

          <section className="nw-card" style={{ padding: '16px 18px' }}>
            <div className="nw-row" style={{ gap: 7, alignItems: 'center', marginBottom: 14 }}>
              <NWIcon name="news" size={17} stroke="var(--ink-2)" />
              <h2 className="nw-h2" style={{ fontSize: 16 }}>In their world</h2>
              <span className="nw-seeall" style={{ marginLeft: 'auto' }} onClick={() => go('activity')}>
                See all<NWIcon name="chevron" size={11} sw={2.2} />
              </span>
            </div>
            {NW.ACTIVITY.map((a, i) => {
              const c = NW.byId[a.who];
              return (
                <div key={i} className="nw-row nw-hov" onClick={() => openContact(a.who)}
                  style={{ gap: 12, padding: '12px 0', borderBottom: i === NW.ACTIVITY.length - 1 ? 'none' : '1px solid var(--line-2)', borderRadius: 8 }}>
                  <div style={{ position: 'relative' }}>
                    <Avatar c={c} size={40} />
                    <div className="nw-chip" style={{ position: 'absolute', right: -3, bottom: -3, width: 19, height: 19, borderRadius: 10,
                      background: 'var(--c-' + a.pal + '-bg)', boxShadow: '0 0 0 2px var(--surface)' }}>
                      <NWIcon name={WACT_ICON[a.type]} size={11} stroke="#fff" sw={2} />
                    </div>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="nw-sub" style={{ color: 'var(--ink)' }}><b>{c.first}</b> {a.text}</div>
                    <div className="nw-meta" style={{ fontSize: 11, marginTop: 1 }}>{a.time} ago</div>
                  </div>
                </div>
              );
            })}
          </section>
        </div>
      </div>
    </div>
  );
}

// ─── Circles page ─────────────────────────────────────────────────────────────
function CirclesPage({ go, openContact }) {
  const NW = window.NW;
  return (
    <div className="nw-wrap nw-fadein">
      <PageHead eyebrow="Group your people" title="Circles">
        <button className="nw-btn auto ghost"><NWIcon name="plus" size={17} stroke="var(--ink)" sw={2} />New circle</button>
      </PageHead>
      <div className="nw-grid nw-g3">
        {NW.CIRCLES.map((ci) => (
          <div key={ci.id} className={'nw-pcard ' + ci.pal + ' nw-hov'}
            style={{ padding: 18 }} onClick={() => go('network', { circle: ci.id })}>
            <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <div className="nw-chip" style={{ width: 40, height: 40, background: 'var(--c-' + ci.pal + '-bg)' }}>
                <NWIcon name="users" size={20} stroke="#fff" sw={1.9} />
              </div>
              <span className="nw-meta" style={{ fontWeight: 700 }}>{ci.count} people</span>
            </div>
            <div className="nw-title" style={{ fontSize: 19, marginBottom: 12 }}>{ci.name}</div>
            <AvatarStack ids={ci.members} size={32} max={5} extra={ci.count - ci.members.length} />
          </div>
        ))}
        <div className="nw-card nw-hov" style={{ padding: 18, border: '1.5px dashed var(--line)', display: 'flex',
          flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, color: 'var(--ink-3)',
          minHeight: 150, boxShadow: 'none', background: 'transparent' }}>
          <NWIcon name="plus" size={24} stroke="var(--ink-3)" sw={2} />
          <span style={{ fontSize: 13, fontWeight: 650 }}>New circle</span>
        </div>
      </div>
    </div>
  );
}

// ─── Activity page ────────────────────────────────────────────────────────────
function ActivityPage({ openContact }) {
  const NW = window.NW;
  const ICON = { job: 'trend', news: 'news', post: 'spark' };
  return (
    <div className="nw-wrap nw-fadein">
      <PageHead eyebrow="Auto-enriched from the web" title="Activity" />
      <div className="nw-card" style={{ padding: '8px 20px', maxWidth: 720 }}>
        {NW.ACTIVITY.concat(NW.ACTIVITY).map((a, i, arr) => {
          const c = NW.byId[a.who];
          return (
            <div key={i} className="nw-row nw-hov" onClick={() => openContact(a.who)}
              style={{ gap: 13, padding: '14px 0', borderBottom: i === arr.length - 1 ? 'none' : '1px solid var(--line-2)', borderRadius: 8 }}>
              <div style={{ position: 'relative' }}>
                <Avatar c={c} size={42} />
                <div className="nw-chip" style={{ position: 'absolute', right: -3, bottom: -3, width: 19, height: 19,
                  borderRadius: 10, background: 'var(--c-' + a.pal + '-bg)', boxShadow: '0 0 0 2px var(--surface)' }}>
                  <NWIcon name={ICON[a.type]} size={11} stroke="#fff" sw={2} />
                </div>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="nw-sub" style={{ color: 'var(--ink)', fontSize: 14 }}><b>{c.name}</b> {a.text}</div>
                <div className="nw-meta" style={{ fontSize: 11.5, marginTop: 2 }}>{a.time} ago</div>
              </div>
              <button className="nw-btn sm auto ghost" onClick={(e) => { e.stopPropagation(); openContact(a.who); }}>View</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Enhanced WebApp — root ───────────────────────────────────────────────────
const WEB_TWEAK_DEFAULTS = { direction: 'a', accent: '#1E6E64', pastel: 'vivid',
  anchorStyle: 'card', radius: 22, density: 'regular', font: 'auto', dark: false };
const WACCENTS = ['#1E6E64', '#EF6147', '#5B6CD9', '#9A5BC0', '#C79126'];
const WPMUL = { vivid: 1, soft: 0.68, muted: 0.42 };
const PAGE_TITLE = { dashboard: 'Dashboard', network: 'Network', events: 'Events', circles: 'Circles', activity: 'Activity' };

function WebApp() {
  const [t, setTweak] = useTweaks(WEB_TWEAK_DEFAULTS);
  const [route, setRoute] = React.useState(() => {
    try { return localStorage.getItem('nw-web-route') || 'dashboard'; } catch (e) { return 'dashboard'; }
  });
  const [netInitial, setNetInitial] = React.useState(null);
  const [drawer, setDrawer] = React.useState(null);
  const [scan, setScan] = React.useState(false);
  const [pregame, setPregame] = React.useState(null);
  const [toast, setToast] = React.useState(null);
  const [searchQuery, setSearchQuery] = React.useState('');

  const go = React.useCallback((r, opts) => {
    setRoute(r);
    if (r === 'network') setNetInitial(opts || null);
    try { localStorage.setItem('nw-web-route', r); } catch (e) {}
    requestAnimationFrame(() => document.querySelector('.nw-content')?.scrollTo(0, 0));
  }, []);

  const openContact = (id) => setDrawer(id);
  const openScan = () => setScan(true);
  const openPregame = (id) => setPregame(id);

  function showToast(msg) { setToast(msg); setTimeout(() => setToast(null), 2700); }
  function onSaved() { setScan(false); showToast('Jordan Maxwell added to your network'); }

  // "Add event" button toast
  React.useEffect(() => {
    const h = () => showToast('Add event coming soon — stay tuned!');
    window.addEventListener('nw-add-event', h);
    return () => window.removeEventListener('nw-add-event', h);
  }, []);

  function handleSearch(q) {
    setSearchQuery(q);
    if (q && route !== 'network' && route !== 'events') go('network');
  }

  const rootStyle = {
    '--accent': t.accent, '--accent-ink': '#ffffff',
    '--p-mul': WPMUL[t.pastel] != null ? WPMUL[t.pastel] : 1,
    '--radius': t.radius + 'px', '--radius-sm': Math.round(t.radius * 0.66) + 'px',
    '--radius-xs': Math.round(t.radius * 0.5) + 'px',
  };

  let page;
  if (route === 'dashboard') page = <WebDashboard go={go} openContact={openContact} openScan={openScan} openPregame={openPregame} />;
  else if (route === 'network') page = <WebNetwork go={go} openContact={openContact} initial={netInitial} t={t} searchQuery={searchQuery} />;
  else if (route === 'events')  page = <WebEvents openPregame={openPregame} searchQuery={searchQuery} />;
  else if (route === 'circles') page = <CirclesPage go={go} openContact={openContact} />;
  else if (route === 'activity') page = <ActivityPage openContact={openContact} />;
  else page = <WebDashboard go={go} openContact={openContact} openScan={openScan} openPregame={openPregame} />;

  return (
    <div className="nw-root nw-web" data-direction={t.direction} data-dark={t.dark ? 'true' : 'false'}
      {...(t.font && t.font !== 'auto' ? { 'data-font': t.font } : {})} style={rootStyle}>
      <Sidebar route={route} go={go} onAdd={openScan} />
      <div className="nw-main">
        <TopBar title={PAGE_TITLE[route]} onAdd={openScan}
          searchQuery={searchQuery} onSearch={handleSearch} route={route} />
        <div className="nw-content">{page}</div>
      </div>

      {drawer && <ContactDrawer id={drawer} onClose={() => setDrawer(null)} openContact={openContact} t={t} />}
      {scan && <window.ScanModal onClose={() => setScan(false)} onSaved={onSaved} t={t} />}
      {pregame && <window.WebPregame eventId={pregame} onClose={() => setPregame(null)} t={t} />}

      {toast && (
        <div className="nw-toast">
          <NWIcon name="checkcircle" size={18} stroke="#fff" />{toast}
        </div>
      )}

      <TweaksPanel title="Tweaks">
        <TweakSection label="Direction" />
        <TweakSelect label="Look" value={t.direction}
          options={[{ value: 'a', label: 'Soft Cards' }, { value: 'b', label: 'Clean Lines' }, { value: 'c', label: 'Warm Editorial' }]}
          onChange={(v) => setTweak('direction', v)} />
        <TweakSection label="Color" />
        <TweakColor label="Accent" value={t.accent} options={WACCENTS} onChange={(v) => setTweak('accent', v)} />
        <TweakRadio label="Pastels" value={t.pastel} options={['vivid', 'soft', 'muted']} onChange={(v) => setTweak('pastel', v)} />
        <TweakToggle label="Dark mode" value={t.dark} onChange={(v) => setTweak('dark', v)} />
        <TweakSection label="Memory Jogger" />
        <TweakRadio label="Anchor" value={t.anchorStyle}
          options={[{ value: 'card', label: 'Clean' }, { value: 'hand', label: 'Handwritten' }]}
          onChange={(v) => setTweak('anchorStyle', v)} />
        <TweakSection label="Shape & rhythm" />
        <TweakSlider label="Corners" value={t.radius} min={12} max={28} step={1} unit="px" onChange={(v) => setTweak('radius', v)} />
        <TweakSection label="Type" />
        <TweakSelect label="Fonts" value={t.font}
          options={[{ value: 'auto', label: 'Match direction' }, { value: 'grotesque', label: 'Bricolage + Jakarta' },
            { value: 'geometric', label: 'Space Grotesk' }, { value: 'editorial', label: 'DM Serif + DM Sans' }]}
          onChange={(v) => setTweak('font', v)} />
        <TweakSection label="Jump to" />
        <TweakSelect label="Page" value={route}
          options={[{ value: 'dashboard', label: 'Dashboard' }, { value: 'network', label: 'Network' },
            { value: 'events', label: 'Events' }, { value: 'circles', label: 'Circles' }, { value: 'activity', label: 'Activity' }]}
          onChange={(v) => go(v)} />
      </TweaksPanel>
    </div>
  );
}

// Replace the app (React 18 – safe to call createRoot again on same node)
ReactDOM.createRoot(document.getElementById('root')).render(<WebApp />);
