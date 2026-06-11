// nw-web-events.jsx — desktop events (categories) + pregame modal
const { NWIcon, Avatar, AvatarStack, PageHead, Pill, Tag, AnchorNote, ImgSlot } = window;

function WebEventCard({ e, openPregame }) {
  const NW = window.NW;
  const k = NW.catOf(e);
  const upcoming = e.status !== 'past';
  const pct = Math.round((e.reviewed / e.youKnow) * 100) || 0;
  return (
    <div className={'nw-pcard ' + e.pal} style={{ overflow: 'hidden' }}>
      <div style={{ position: 'relative' }}>
        <ImgSlot id={'wevt-' + e.id} h={130} radius={0} placeholder={e.short + ' banner'} />
        <div className="nw-row" style={{ position: 'absolute', top: 12, left: 12, gap: 6 }}>
          {e.status === 'next' ? <span className="nw-tag hot">NEXT UP</span>
            : e.status === 'past' ? <span className="nw-tag" style={{ background: 'rgba(0,0,0,.5)', color: '#fff' }}>PAST</span>
              : <span className="nw-tag" style={{ background: 'var(--surface)', color: 'var(--ink-2)', border: '1px solid var(--line)' }}>{e.when}</span>}
        </div>
        <span className="nw-tag" style={{ position: 'absolute', top: 12, right: 12, background: 'var(--c-' + k.pal + '-bg)', color: '#fff' }}>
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
            ? <button className="nw-btn sm auto" onClick={() => openPregame(e.id)}><NWIcon name="spark" size={16} stroke="var(--accent-ink)" sw={1.9} />Pre-Game</button>
            : <span className="nw-row" style={{ gap: 5, color: 'var(--c-mint-bg)', fontSize: 13, fontWeight: 700 }}><NWIcon name="checkcircle" size={16} stroke="var(--c-mint-bg)" />Reviewed</span>}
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
}

function WebEvents({ openPregame }) {
  const NW = window.NW;
  const [tab, setTab] = React.useState('Upcoming');
  const [cat, setCat] = React.useState(null);
  let list = NW.EVENTS.filter((e) => tab === 'Upcoming' ? e.status !== 'past' : e.status === 'past');
  if (cat) list = list.filter((e) => e.cat === cat);
  const cats = Object.values(NW.EVENT_CATS);
  return (
    <div className="nw-wrap nw-fadein">
      <PageHead eyebrow="4 coming up · 18 contacts attending" title="Events">
        <button className="nw-btn auto ghost"><NWIcon name="plus" size={17} stroke="var(--ink)" sw={2} />Add event</button>
      </PageHead>

      <div className="nw-row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div className="nw-seg">
          {['Upcoming', 'Past'].map((tb) => <div key={tb} className={tab === tb ? 'on' : ''} onClick={() => setTab(tb)}>{tb}</div>)}
        </div>
        <div className="nw-row" style={{ gap: 8, flexWrap: 'wrap' }}>
          <Pill active={!cat} onClick={() => setCat(null)}>All types</Pill>
          {cats.map((k) => <Pill key={k.id} active={cat === k.id} icon={k.icon} onClick={() => setCat(cat === k.id ? null : k.id)}>{k.label}</Pill>)}
        </div>
      </div>

      <div className="nw-grid nw-g2">
        {list.map((e) => <WebEventCard key={e.id} e={e} openPregame={openPregame} />)}
      </div>
      {!list.length && <div className="nw-sub" style={{ textAlign: 'center', padding: '40px 0' }}>No events here.</div>}
    </div>
  );
}
window.WebEvents = WebEvents;
