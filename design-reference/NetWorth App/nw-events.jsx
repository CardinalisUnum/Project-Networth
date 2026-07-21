// nw-events.jsx — Events list (with categories)
const { NWIcon, Avatar, AvatarStack, Tag, Pill, CatChip, StatusPad, BottomNav, ImgSlot } = window;

function EventCard({ e, go }) {
  const NW = window.NW;
  const upcoming = e.status !== 'past';
  const pct = Math.round((e.reviewed / e.youKnow) * 100) || 0;
  const k = NW.catOf(e);
  return (
    <div className={'nw-pcard ' + e.pal} style={{ overflow: 'hidden', marginBottom: 14 }}>
      <div style={{ position: 'relative' }}>
        <ImgSlot id={'evt-' + e.id} h={104} radius={0} placeholder={e.short + ' banner'} />
        <div className="nw-row" style={{ position: 'absolute', top: 11, left: 11, gap: 6 }}>
          {e.status === 'next' ? <Tag kind="hot">NEXT UP</Tag>
            : e.status === 'past' ? <span className="nw-tag" style={{ background: 'rgba(0,0,0,.5)', color: '#fff' }}>PAST</span>
              : <span className="nw-tag" style={{ background: 'var(--surface)', color: 'var(--ink-2)', border: '1px solid var(--line)' }}>{e.when}</span>}
        </div>
        <div style={{ position: 'absolute', top: 11, right: 11 }}>
          <span className="nw-tag" style={{ background: 'var(--c-' + k.pal + '-bg)', color: '#fff' }}>
            <NWIcon name={k.icon} size={11} stroke="#fff" sw={2} />{k.label}
          </span>
        </div>
      </div>
      <div style={{ padding: 15 }}>
        <div className="nw-title" style={{ fontSize: 18, marginBottom: 4 }}>{e.name}</div>
        <div className="nw-sub" style={{ marginBottom: 13 }}>{e.date} · {e.venue} · {e.going} going</div>
        <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="nw-row" style={{ gap: 9, alignItems: 'center' }}>
            <AvatarStack ids={e.attendees} size={28} max={4} extra={e.youKnow - 4} />
            <span className="nw-meta" style={{ fontWeight: 600 }}>{e.youKnow} you know</span>
          </div>
          {upcoming
            ? <button className="nw-btn sm" style={{ width: 'auto', padding: '0 16px' }} onClick={() => go('pregame', e.id)}>
                <NWIcon name="spark" size={16} stroke="var(--accent-ink)" sw={1.9} />Pre-Game
              </button>
            : <span className="nw-row" style={{ gap: 5, color: 'var(--c-mint-bg)', fontSize: 12.5, fontWeight: 700 }}>
                <NWIcon name="checkcircle" size={16} stroke="var(--c-mint-bg)" />Reviewed
              </span>}
        </div>
        {upcoming && e.reviewed > 0 && (
          <div className="nw-row" style={{ gap: 9, marginTop: 13, alignItems: 'center' }}>
            <div className="nw-track" style={{ flex: 1 }}><i style={{ width: pct + '%', background: 'var(--accent)' }}></i></div>
            <span className="nw-meta" style={{ fontSize: 11, fontWeight: 600 }}>{e.reviewed}/{e.youKnow} prepped</span>
          </div>
        )}
      </div>
    </div>
  );
}

function Events({ go, t }) {
  const NW = window.NW;
  const [tab, setTab] = React.useState('Upcoming');
  const [cat, setCat] = React.useState(null);
  let list = NW.EVENTS.filter((e) => tab === 'Upcoming' ? e.status !== 'past' : e.status === 'past');
  if (cat) list = list.filter((e) => e.cat === cat);
  const cats = Object.values(NW.EVENT_CATS);
  return (
    <div className="nw-screen">
      <div className="nw-body nw-fadein">
        <StatusPad />
        <div className="nw-pad nw-row" style={{ justifyContent: 'space-between', alignItems: 'flex-end', paddingTop: 6, paddingBottom: 16 }}>
          <div>
            <div className="nw-eyebrow" style={{ marginBottom: 4 }}>4 coming up</div>
            <div className="nw-title" style={{ fontSize: 26 }}>Events</div>
          </div>
          <div className="nw-icbtn"><NWIcon name="plus" size={20} sw={2} /></div>
        </div>

        {/* segmented */}
        <div className="nw-pad" style={{ marginBottom: 14 }}>
          <div className="nw-row" style={{ background: 'var(--surface-2)', border: '1px solid var(--line-2)', borderRadius: 13, padding: 4, gap: 4 }}>
            {['Upcoming', 'Past'].map((tb) => (
              <div key={tb} className="nw-press" onClick={() => setTab(tb)}
                style={{ flex: 1, textAlign: 'center', padding: '9px 0', borderRadius: 10, fontSize: 13.5, fontWeight: 650,
                  background: tab === tb ? 'var(--surface)' : 'transparent', color: tab === tb ? 'var(--ink)' : 'var(--ink-2)',
                  boxShadow: tab === tb ? '0 1px 3px rgba(40,32,20,.08)' : 'none' }}>{tb}</div>
            ))}
          </div>
        </div>

        {/* category filter */}
        <div className="nw-scrollx nw-pad" style={{ paddingBottom: 2, marginBottom: 16 }}>
          <Pill active={!cat} onClick={() => setCat(null)}>All types</Pill>
          {cats.map((k) => (
            <Pill key={k.id} active={cat === k.id} icon={k.icon} onClick={() => setCat(cat === k.id ? null : k.id)}>{k.label}</Pill>
          ))}
          <div style={{ flex: '0 0 4px' }}></div>
        </div>

        <div className="nw-pad" style={{ paddingBottom: 20 }}>
          {list.map((e) => <EventCard key={e.id} e={e} go={go} />)}
          {!list.length && <div className="nw-sub" style={{ textAlign: 'center', padding: '30px 0' }}>No {cat ? NW.EVENT_CATS[cat].label.toLowerCase() : ''} events here.</div>}
        </div>
      </div>
      <BottomNav active="events" onNav={go} />
    </div>
  );
}
window.Events = Events;
