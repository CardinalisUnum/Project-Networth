// nw-web-network.jsx — desktop network (priority groups + filters + table/grid)
const { NWIcon, Avatar, AvatarStack, PageHead, Pill, PriorityBadge, PriorityDot, FieldChip, WarmthBar, WarmthLabel, AnchorNote } = window;

function CrowHead() {
  return (
    <div className="nw-crowhead">
      <span>Name</span><span className="col-field">Field · Company</span><span>Priority</span>
      <span className="col-warm">Relationship</span><span></span>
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
      <div className="col-field"><FieldChip field={c.field} /><div className="nw-meta" style={{ fontSize: 11, marginTop: 4 }}>{c.company}</div></div>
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

const NFILTERS = ['All', 'VIP', 'Key', 'Standard', 'Favs', 'Cooling'];

function WebNetwork({ go, openContact, initial, t }) {
  const NW = window.NW;
  const [filter, setFilter] = React.useState(
    initial && initial.priority ? ({ vip: 'VIP', key: 'Key', standard: 'Standard' }[initial.priority]) : 'All');
  const [field, setField] = React.useState(null);
  const [view, setView] = React.useState('list');
  const hand = t && t.anchorStyle === 'hand';

  let list = NW.contacts.slice();
  if (filter === 'Favs') list = list.filter((c) => c.fav);
  else if (filter === 'Cooling') list = list.filter((c) => c.warmth < 50);
  else if (filter === 'VIP') list = list.filter((c) => c.priority === 'vip');
  else if (filter === 'Key') list = list.filter((c) => c.priority === 'key');
  else if (filter === 'Standard') list = list.filter((c) => c.priority === 'standard');
  if (field) list = list.filter((c) => c.field === field);

  const grouped = filter === 'All';
  const tiers = ['vip', 'key', 'standard'];

  return (
    <div className="nw-wrap nw-fadein">
      <PageHead eyebrow="412 people · 4 VIP · 8 added this week" title="My Network">
        <div className="nw-seg">
          <div className={view === 'list' ? 'on' : ''} onClick={() => setView('list')}><NWIcon name="list" size={16} />List</div>
          <div className={view === 'grid' ? 'on' : ''} onClick={() => setView('grid')}><NWIcon name="grid" size={16} />Cards</div>
        </div>
      </PageHead>

      {/* filters */}
      <div className="nw-row" style={{ gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        {NFILTERS.map((f) => (
          <Pill key={f} active={filter === f} icon={f === 'Favs' ? 'heart' : f === 'Cooling' ? 'flame' : f === 'VIP' ? 'crown' : null} onClick={() => setFilter(f)}>{f}</Pill>
        ))}
        <span style={{ width: 1, height: 22, background: 'var(--line)', margin: '0 4px', alignSelf: 'center' }}></span>
        <Pill active={!field} onClick={() => setField(null)}>All fields</Pill>
        {NW.FIELDS.map((f) => <Pill key={f} active={field === f} onClick={() => setField(field === f ? null : f)}>{f}</Pill>)}
      </div>

      {/* list/grid */}
      {grouped ? (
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
              {view === 'list' ? (
                <div className="nw-card" style={{ padding: '14px 8px' }}>
                  <CrowHead />
                  {sub.map((c) => <ContactRow key={c.id} c={c} openContact={openContact} />)}
                </div>
              ) : (
                <div className="nw-grid nw-g3">{sub.map((c) => <ContactGridCard key={c.id} c={c} openContact={openContact} hand={hand} />)}</div>
              )}
            </div>
          );
        })
      ) : (
        view === 'list' ? (
          <div className="nw-card" style={{ padding: '14px 8px' }}>
            <CrowHead />
            {list.map((c) => <ContactRow key={c.id} c={c} openContact={openContact} />)}
          </div>
        ) : (
          <div className="nw-grid nw-g3">{list.map((c) => <ContactGridCard key={c.id} c={c} openContact={openContact} hand={hand} />)}</div>
        )
      )}
      {!list.length && <div className="nw-sub" style={{ textAlign: 'center', padding: '40px 0' }}>No one matches those filters.</div>}
    </div>
  );
}
window.WebNetwork = WebNetwork;
