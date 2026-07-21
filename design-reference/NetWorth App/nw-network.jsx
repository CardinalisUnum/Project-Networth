// nw-network.jsx — My Network (social ledger) — priority tiers + fields
const { NWIcon, Avatar, AvatarStack, SectionHeader, Tag, Pill, AnchorNote,
  WarmthLabel, PriorityBadge, FieldChip, StatusPad, BottomNav } = window;

function NetSearch({ go }) {
  return (
    <div className="nw-pad nw-row" style={{ gap: 10, marginBottom: 14 }}>
      <div className="nw-row" style={{ flex: 1, gap: 9, height: 46, borderRadius: 15, padding: '0 14px',
        background: 'var(--surface)', border: '1px solid var(--line)', color: 'var(--ink-3)',
        boxShadow: '0 1px 2px rgba(40,32,20,.03)' }}>
        <NWIcon name="search" size={18} stroke="var(--ink-3)" />
        <span style={{ fontSize: 13.5 }}>Search people, notes, companies…</span>
      </div>
      <div className="nw-icbtn" onClick={() => go('scan')} style={{ background: 'var(--accent)', border: 'none', color: 'var(--accent-ink)', width: 46, height: 46, boxShadow: '0 6px 16px color-mix(in srgb,var(--accent) 26%, transparent)' }}>
        <NWIcon name="scan" size={20} stroke="var(--accent-ink)" sw={1.9} />
      </div>
    </div>
  );
}

function CircleCard({ ci, go }) {
  return (
    <div className={'nw-pcard ' + ci.pal + ' nw-press'} onClick={() => go('network')}
      style={{ width: 142, flex: '0 0 auto', padding: 13 }}>
      <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div className="nw-chip" style={{ width: 32, height: 32 }}><NWIcon name="users" size={17} stroke="#fff" sw={1.9} /></div>
        <NWIcon name="chevron" size={15} stroke="var(--ink-3)" />
      </div>
      <div className="nw-name" style={{ fontSize: 14.5, marginBottom: 8 }}>{ci.name}</div>
      <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <AvatarStack ids={ci.members} size={24} max={3} extra={ci.count - ci.members.length} />
        <span className="nw-meta" style={{ fontSize: 11, fontWeight: 600 }}>{ci.count}</span>
      </div>
    </div>
  );
}

function ContactCard({ c, go, hand }) {
  return (
    <div className="nw-card nw-press" onClick={() => go('profile', c.id)}
      style={{ padding: 14, marginBottom: 12 }}>
      <div className="nw-row" style={{ gap: 12, alignItems: 'flex-start' }}>
        <Avatar c={c} size={48} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
            <div style={{ minWidth: 0 }}>
              <div className="nw-name">{c.name}</div>
              <div className="nw-meta" style={{ marginTop: 1 }}>{c.role} · {c.company}</div>
            </div>
            <NWIcon name="heart" size={18} fill={c.fav ? 'var(--hot)' : 'none'} stroke={c.fav ? 'var(--hot)' : 'var(--ink-3)'} sw={c.fav ? 0 : 1.7} />
          </div>
          <div className="nw-row" style={{ gap: 7, marginTop: 9, alignItems: 'center', flexWrap: 'wrap' }}>
            <PriorityBadge priority={c.priority} size="sm" />
            <FieldChip field={c.field} />
            <span style={{ width: 3, height: 3, borderRadius: 2, background: 'var(--ink-3)' }}></span>
            <WarmthLabel value={c.warmth} days={c.lastDays} />
          </div>
        </div>
      </div>
      <AnchorNote text={c.anchor} hand={hand} style={{ marginTop: 12 }} />
    </div>
  );
}

function TierHeader({ p, n }) {
  return (
    <div className="nw-row" style={{ gap: 8, alignItems: 'center', margin: '4px 2px 11px' }}>
      {p.id === 'vip' && <NWIcon name="crown" size={15} stroke={'var(--c-' + p.pal + '-bg)'} sw={2} />}
      <span className="nw-h2" style={{ fontSize: 14, color: 'var(--c-' + p.pal + '-bg)' }}>{p.label}</span>
      <span className="nw-meta" style={{ fontSize: 11.5 }}>· {p.desc}</span>
      <span style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 700, color: 'var(--ink-3)' }}>{n}</span>
    </div>
  );
}

const FILTERS = ['All', 'VIP', 'Key', 'Favs', 'Cooling'];

function Network({ go, t }) {
  const NW = window.NW;
  const [filter, setFilter] = React.useState('All');
  const [field, setField] = React.useState(null);
  const hand = t && t.anchorStyle === 'hand';

  let list = NW.contacts.slice();
  if (filter === 'Favs') list = list.filter((c) => c.fav);
  else if (filter === 'Cooling') list = list.filter((c) => c.warmth < 50);
  else if (filter === 'VIP') list = list.filter((c) => c.priority === 'vip');
  else if (filter === 'Key') list = list.filter((c) => c.priority === 'key');
  if (field) list = list.filter((c) => c.field === field);

  // group by priority when no specific tier filter is active
  const grouped = filter === 'All' || filter === 'Favs';
  const tiers = ['vip', 'key', 'standard'];

  return (
    <div className="nw-screen">
      <div className="nw-body nw-fadein">
        <StatusPad />
        <div className="nw-pad nw-row" style={{ justifyContent: 'space-between', alignItems: 'flex-end', paddingTop: 6, paddingBottom: 14 }}>
          <div>
            <div className="nw-eyebrow" style={{ marginBottom: 4 }}>412 people · 4 VIP</div>
            <div className="nw-title" style={{ fontSize: 26 }}>My Network</div>
          </div>
          <div className="nw-icbtn" onClick={() => go('network')}><NWIcon name="filter" size={19} /></div>
        </div>
        <NetSearch go={go} />

        {/* circles */}
        <div className="nw-pad"><SectionHeader title="Circles" action="Manage" onAction={() => {}} /></div>
        <div className="nw-scrollx nw-pad" style={{ paddingBottom: 4, marginBottom: 18 }}>
          {NW.CIRCLES.map((ci) => <CircleCard key={ci.id} ci={ci} go={go} />)}
          <div className="nw-row nw-press" style={{ width: 92, flex: '0 0 auto', borderRadius: 'var(--radius)',
            border: '1.5px dashed var(--line)', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 6, color: 'var(--ink-3)' }}>
            <NWIcon name="plus" size={20} stroke="var(--ink-3)" sw={2} />
            <span style={{ fontSize: 11, fontWeight: 600 }}>New</span>
          </div>
          <div style={{ flex: '0 0 4px' }}></div>
        </div>

        {/* priority filters */}
        <div className="nw-scrollx nw-pad" style={{ paddingBottom: 2, marginBottom: 10 }}>
          {FILTERS.map((f) => (
            <Pill key={f} active={filter === f} icon={f === 'Favs' ? 'heart' : f === 'Cooling' ? 'flame' : f === 'VIP' ? 'crown' : null}
              onClick={() => setFilter(f)}>{f}</Pill>
          ))}
          <div style={{ flex: '0 0 4px' }}></div>
        </div>

        {/* field filters */}
        <div className="nw-scrollx nw-pad" style={{ paddingBottom: 2, marginBottom: 16 }}>
          <Pill active={!field} onClick={() => setField(null)}>All fields</Pill>
          {NW.FIELDS.map((f) => (
            <Pill key={f} active={field === f} onClick={() => setField(field === f ? null : f)}>{f}</Pill>
          ))}
          <div style={{ flex: '0 0 4px' }}></div>
        </div>

        {/* list */}
        <div className="nw-pad" style={{ paddingBottom: 20 }}>
          {grouped ? (
            tiers.map((tk) => {
              const sub = list.filter((c) => (c.priority || 'standard') === tk);
              if (!sub.length) return null;
              return (
                <div key={tk} style={{ marginBottom: 10 }}>
                  <TierHeader p={NW.PRIORITY[tk]} n={sub.length} />
                  {sub.map((c) => <ContactCard key={c.id} c={c} go={go} hand={hand} />)}
                </div>
              );
            })
          ) : (
            list.map((c) => <ContactCard key={c.id} c={c} go={go} hand={hand} />)
          )}
          {!list.length && <div className="nw-sub" style={{ textAlign: 'center', padding: '30px 0' }}>No one matches those filters.</div>}
        </div>
      </div>
      <BottomNav active="network" onNav={go} />
    </div>
  );
}
window.Network = Network;
