// nw-web-dashboard.jsx — desktop dashboard
const { NWIcon, Avatar, AvatarStack, PageHead, PriorityBadge, WarmthBar, WarmthLabel, AnchorNote } = window;

const WPLAN_ICON = { spark: 'spark', coffee: 'coffee', event: 'events', star: 'star' };

function StatCard({ v, l, ic, pal }) {
  return (
    <div className={'nw-pcard ' + pal + ' nw-stat'}>
      <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="v">{v}</span>
        <div className="nw-chip" style={{ width: 38, height: 38, background: 'var(--c-' + pal + '-bg)' }}><NWIcon name={ic} size={20} stroke="#fff" sw={1.9} /></div>
      </div>
      <span className="l">{l}</span>
    </div>
  );
}

function PlanItem({ p, openContact, go }) {
  const NW = window.NW;
  const onClick = () => p.kind === 'prep' ? go('events') : openContact(p.who);
  return (
    <div className={'nw-pcard ' + p.pal + ' nw-hov'} onClick={onClick} style={{ padding: 15, display: 'flex', flexDirection: 'column', gap: 12, minHeight: 130 }}>
      <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div className="nw-chip" style={{ width: 36, height: 36, background: 'var(--c-' + p.pal + '-bg)' }}><NWIcon name={WPLAN_ICON[p.icon]} size={19} stroke="#fff" sw={1.9} /></div>
        {p.who && <Avatar c={NW.byId[p.who]} size={30} ring />}
      </div>
      <div style={{ marginTop: 'auto' }}>
        <div className="nw-name" style={{ fontSize: 14.5, marginBottom: 3 }}>{p.title}</div>
        <div className="nw-meta" style={{ fontSize: 12 }}>{p.sub}</div>
      </div>
    </div>
  );
}

const WACT_ICON = { job: 'trend', news: 'news', post: 'spark' };
function ActItem({ a, openContact, last }) {
  const NW = window.NW; const c = NW.byId[a.who];
  return (
    <div className="nw-row nw-hov" onClick={() => openContact(a.who)} style={{ gap: 12, padding: '12px 0', borderBottom: last ? 'none' : '1px solid var(--line-2)', borderRadius: 8 }}>
      <div style={{ position: 'relative' }}>
        <Avatar c={c} size={40} />
        <div className="nw-chip" style={{ position: 'absolute', right: -3, bottom: -3, width: 19, height: 19, borderRadius: 10, background: 'var(--c-' + a.pal + '-bg)', boxShadow: '0 0 0 2px var(--surface)' }}>
          <NWIcon name={WACT_ICON[a.type]} size={11} stroke="#fff" sw={2} />
        </div>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="nw-sub" style={{ color: 'var(--ink)' }}><b>{c.first}</b> {a.text}</div>
        <div className="nw-meta" style={{ fontSize: 11, marginTop: 1 }}>{a.time} ago</div>
      </div>
    </div>
  );
}

function WebDashboard({ go, openContact, openScan }) {
  const NW = window.NW;
  const cooling = [...NW.contacts].sort((a, b) => a.warmth - b.warmth).slice(0, 4);
  const next = NW.eventById.summit;
  return (
    <div className="nw-wrap nw-fadein">
      <PageHead eyebrow="Thursday, June 3" title={'Good morning, ' + NW.me.first}>
        <button className="nw-btn auto" onClick={openScan}><NWIcon name="scan" size={17} stroke="var(--accent-ink)" sw={1.9} />Add contact</button>
      </PageHead>

      {/* stats */}
      <div className="nw-grid nw-g4" style={{ marginBottom: 22 }}>
        <StatCard v="412" l="People in network" ic="network" pal="mint" />
        <StatCard v="+8" l="New this week" ic="trend" pal="peach" />
        <StatCard v="4" l="VIPs to protect" ic="crown" pal="blush" />
        <StatCard v="3" l="Going cold" ic="flame" pal="butter" />
      </div>

      <div className="nw-dashgrid">
        {/* left column */}
        <div className="nw-col" style={{ gap: 20 }}>
          {/* today's plan */}
          <section>
            <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 13 }}>
              <h2 className="nw-h2" style={{ fontSize: 17 }}>Today’s Plan</h2>
              <span className="nw-seeall" onClick={() => go('network')}>4 suggestions<NWIcon name="chevron" size={12} sw={2.2} /></span>
            </div>
            <div className="nw-grid nw-g2">
              {NW.PLAN.map((p) => <PlanItem key={p.id} p={p} openContact={openContact} go={go} />)}
            </div>
          </section>

          {/* next event */}
          <section>
            <h2 className="nw-h2" style={{ fontSize: 17, marginBottom: 13 }}>Next event</h2>
            <div className={'nw-pcard ' + next.pal} style={{ padding: 20 }}>
              <div className="nw-row" style={{ gap: 8, marginBottom: 10, alignItems: 'center' }}>
                <span className="nw-tag hot">NEXT UP</span>
                <span className="nw-tag" style={{ background: 'var(--c-mint-bg)', color: '#fff' }}><NWIcon name="events" size={11} stroke="#fff" sw={2} />Conference</span>
                <span className="nw-meta" style={{ fontWeight: 600 }}>{next.when}</span>
              </div>
              <div className="nw-title" style={{ fontSize: 22, marginBottom: 5 }}>{next.name}</div>
              <div className="nw-sub" style={{ marginBottom: 16 }}>{next.date} · {next.venue} · {next.going} going</div>
              <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="nw-row" style={{ gap: 11, alignItems: 'center' }}>
                  <AvatarStack ids={next.attendees} size={34} max={5} extra={next.youKnow - 5} />
                  <span className="nw-meta" style={{ fontWeight: 600 }}>{next.youKnow} you know · {next.reviewed} prepped</span>
                </div>
                <button className="nw-btn sm auto" onClick={() => go('events')}><NWIcon name="spark" size={16} stroke="var(--accent-ink)" sw={1.9} />Pre-Game</button>
              </div>
            </div>
          </section>
        </div>

        {/* right column */}
        <div className="nw-col" style={{ gap: 20 }}>
          {/* cooling off */}
          <section className="nw-card" style={{ padding: '16px 18px' }}>
            <div className="nw-row" style={{ gap: 7, alignItems: 'center', marginBottom: 6 }}>
              <NWIcon name="flame" size={17} stroke="var(--ink-2)" /><h2 className="nw-h2" style={{ fontSize: 16 }}>Cooling off</h2>
            </div>
            {cooling.map((c, i) => (
              <div key={c.id} className="nw-row nw-hov" onClick={() => openContact(c.id)} style={{ gap: 11, padding: '11px 0', borderBottom: i === cooling.length - 1 ? 'none' : '1px solid var(--line-2)', borderRadius: 8 }}>
                <Avatar c={c} size={38} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 5 }}>
                    <span className="nw-name" style={{ fontSize: 13.5 }}>{c.name}</span>
                    <WarmthLabel value={c.warmth} days={c.lastDays} />
                  </div>
                  <WarmthBar value={c.warmth} />
                </div>
              </div>
            ))}
          </section>

          {/* activity */}
          <section className="nw-card" style={{ padding: '16px 18px' }}>
            <div className="nw-row" style={{ gap: 7, alignItems: 'center', marginBottom: 4 }}>
              <NWIcon name="news" size={17} stroke="var(--ink-2)" /><h2 className="nw-h2" style={{ fontSize: 16 }}>In their world</h2>
            </div>
            {NW.ACTIVITY.map((a, i) => <ActItem key={a.id} a={a} openContact={openContact} last={i === NW.ACTIVITY.length - 1} />)}
          </section>
        </div>
      </div>
    </div>
  );
}
window.WebDashboard = WebDashboard;
