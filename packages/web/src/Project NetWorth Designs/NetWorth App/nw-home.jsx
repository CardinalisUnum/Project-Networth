// nw-home.jsx — Home / Dashboard
const { NWIcon, Avatar, AvatarStack, SectionHeader, Tag, AnchorNote, WarmthBar, WarmthLabel,
  HeroBlobs, StatusPad, AppHeader, BottomNav } = window;

function HeroBrief({ go }) {
  const NW = window.NW;
  return (
    <div className="nw-pad" style={{ marginBottom: 18 }}>
      <div className="nw-card nw-press" onClick={() => go('events')} style={{ position: 'relative', overflow: 'hidden', padding: 16 }}>
        <HeroBlobs />
        <div style={{ position: 'relative' }}>
          <div className="nw-eyebrow" style={{ marginBottom: 7 }}>Your week, kept warm</div>
          <div className="nw-display" style={{ fontSize: 23, marginBottom: 7, maxWidth: '88%' }}>
            8 new people in. 3 going quiet.
          </div>
          <div className="nw-sub" style={{ maxWidth: '90%' }}>
            Two small reconnects today is all it takes. Start with the ones cooling off.
          </div>
        </div>
      </div>
    </div>
  );
}

const PLAN_ICON = { spark: 'spark', coffee: 'coffee', event: 'events', star: 'star' };

function PlanCard({ p, go }) {
  const NW = window.NW;
  const onTap = () => {
    if (p.kind === 'prep') go('pregame', p.event);
    else go('profile', p.who);
  };
  return (
    <div className={'nw-pcard ' + p.pal + ' nw-press'} onClick={onTap}
      style={{ width: 158, flex: '0 0 auto', padding: 13, display: 'flex', flexDirection: 'column', gap: 9, minHeight: 132 }}>
      <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div className="nw-chip" style={{ width: 34, height: 34 }}>
          <NWIcon name={PLAN_ICON[p.icon] || 'spark'} size={18} stroke="#fff" sw={1.9} />
        </div>
        {p.who && <Avatar c={NW.byId[p.who]} size={28} ring />}
      </div>
      <div style={{ marginTop: 'auto' }}>
        <div className="nw-name nw-clamp2" style={{ fontSize: 14, marginBottom: 3, whiteSpace: 'normal' }}>{p.title}</div>
        <div className="nw-meta nw-clamp2" style={{ fontSize: 11.5, lineHeight: 1.3 }}>{p.sub}</div>
      </div>
    </div>
  );
}

function NextEvent({ go }) {
  const NW = window.NW;
  const e = NW.eventById.summit;
  return (
    <div className="nw-pad" style={{ marginBottom: 20 }}>
      <div className={'nw-pcard ' + e.pal} style={{ padding: 15 }}>
        <div className="nw-row" style={{ gap: 7, marginBottom: 9 }}>
          <Tag kind="hot">NEXT UP</Tag>
          <span className="nw-meta" style={{ fontWeight: 600 }}>{e.when}</span>
        </div>
        <div className="nw-title" style={{ marginBottom: 4 }}>{e.name}</div>
        <div className="nw-sub" style={{ marginBottom: 13 }}>{e.date} · {e.venue} · {e.going} going</div>
        <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="nw-row" style={{ gap: 9, alignItems: 'center' }}>
            <AvatarStack ids={e.attendees} size={30} max={4} extra={e.youKnow - 4} />
            <span className="nw-meta" style={{ fontWeight: 600 }}>{e.youKnow} you know</span>
          </div>
        </div>
        <button className="nw-btn sm" style={{ marginTop: 14 }} onClick={() => go('pregame', 'summit')}>
          <NWIcon name="spark" size={17} stroke="var(--accent-ink)" sw={1.9} />Pre-Game Review
        </button>
      </div>
    </div>
  );
}

function WarmthRow({ c, go, last }) {
  return (
    <div className="nw-row nw-press" onClick={() => go('profile', c.id)}
      style={{ gap: 11, alignItems: 'center', padding: '11px 0', borderBottom: last ? 'none' : '1px solid var(--line-2)' }}>
      <Avatar c={c} size={40} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 5 }}>
          <span className="nw-name" style={{ fontSize: 14 }}>{c.name}</span>
          <WarmthLabel value={c.warmth} days={c.lastDays} />
        </div>
        <WarmthBar value={c.warmth} />
      </div>
    </div>
  );
}

const ACT_ICON = { job: 'trend', news: 'news', post: 'spark' };
function ActivityRow({ a, go, last }) {
  const NW = window.NW;
  const c = NW.byId[a.who];
  return (
    <div className="nw-row nw-press" onClick={() => go('profile', a.who)}
      style={{ gap: 11, alignItems: 'center', padding: '10px 0', borderBottom: last ? 'none' : '1px solid var(--line-2)' }}>
      <div style={{ position: 'relative' }}>
        <Avatar c={c} size={38} />
        <div className={'nw-chip ' } style={{ position: 'absolute', right: -3, bottom: -3, width: 18, height: 18, borderRadius: 9, background: 'var(--c-' + a.pal + '-bg)', boxShadow: '0 0 0 2px var(--surface)' }}>
          <NWIcon name={ACT_ICON[a.type]} size={11} stroke="#fff" sw={2} />
        </div>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="nw-sub" style={{ color: 'var(--ink)' }}>
          <b style={{ fontWeight: 700 }}>{c.first}</b> {a.text}
        </div>
        <div className="nw-meta" style={{ fontSize: 11, marginTop: 1 }}>{a.time} ago</div>
      </div>
      <NWIcon name="chevron" size={15} stroke="var(--ink-3)" />
    </div>
  );
}

function Home({ go, t }) {
  const NW = window.NW;
  const cooling = [...NW.contacts].sort((a, b) => a.warmth - b.warmth).slice(0, 3);
  return (
    <div className="nw-screen">
      <div className="nw-body nw-fadein">
        <StatusPad />
        <AppHeader onSearch={() => go('network')} onBell={() => {}} />
        <HeroBrief go={go} />

        {/* Today's plan */}
        <div className="nw-pad"><SectionHeader title="Today’s Plan" action="See all" onAction={() => go('network')} /></div>
        <div className="nw-scrollx nw-pad" style={{ paddingBottom: 4, marginBottom: 20 }}>
          {NW.PLAN.map((p) => <PlanCard key={p.id} p={p} go={go} />)}
          <div style={{ flex: '0 0 4px' }}></div>
        </div>

        <NextEvent go={go} />

        {/* Warmth */}
        <div className="nw-pad" style={{ marginBottom: 20 }}>
          <SectionHeader title="Cooling Off" icon="flame" action="Network" onAction={() => go('network')} />
          <div className="nw-card" style={{ padding: '4px 14px 8px' }}>
            {cooling.map((c, i) => <WarmthRow key={c.id} c={c} go={go} last={i === cooling.length - 1} />)}
          </div>
        </div>

        {/* Activity */}
        <div className="nw-pad" style={{ marginBottom: 24 }}>
          <SectionHeader title="In Their World" icon="news" action="" />
          <div className="nw-card" style={{ padding: '4px 14px 8px' }}>
            {NW.ACTIVITY.map((a, i) => <ActivityRow key={a.id} a={a} go={go} last={i === NW.ACTIVITY.length - 1} />)}
          </div>
        </div>
      </div>
      <BottomNav active="home" onNav={go} />
    </div>
  );
}
window.Home = Home;
