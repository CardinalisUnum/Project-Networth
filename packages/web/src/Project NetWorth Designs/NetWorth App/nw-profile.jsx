// nw-profile.jsx — Contact Profile (memory jogger deep dive)
const { NWIcon, Avatar, AvatarStack, AnchorNote, Tag, WarmthLabel, PriorityBadge, FieldChip, StatusPad } = window;

const LINK_LABEL = { linkedin: 'LinkedIn', github: 'GitHub', mail: 'Email' };

function QuickActions({ c }) {
  return (
    <div className="nw-row" style={{ gap: 10 }}>
      {c.links.map((l) => (
        <div key={l} className="nw-card nw-press" style={{ flex: 1, height: 60, borderRadius: 'var(--radius-sm)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
          <NWIcon name={l} size={20} stroke="var(--ink)" />
          <span style={{ fontSize: 11, fontWeight: 650, color: 'var(--ink-2)' }}>{LINK_LABEL[l]}</span>
        </div>
      ))}
    </div>
  );
}

function Profile({ go, t, params }) {
  const NW = window.NW;
  const c = NW.byId[params] || NW.contacts[0];
  const hand = t && t.anchorStyle === 'hand';
  // a mutual to ask for an intro (someone sharing a circle)
  const introVia = NW.contacts.find((o) => o.id !== c.id && o.circles.some((x) => c.circles.includes(x)));

  return (
    <div className="nw-screen">
      <div className="nw-body nw-fadein">
        <StatusPad />
        <div className="nw-pad nw-row" style={{ justifyContent: 'space-between', alignItems: 'center', paddingTop: 4, paddingBottom: 6 }}>
          <div className="nw-icbtn" onClick={() => go('network')}><NWIcon name="back" size={19} /></div>
          <div className="nw-row" style={{ gap: 10 }}>
            <div className="nw-icbtn"><NWIcon name="heart" size={19} fill={c.fav ? 'var(--hot)' : 'none'} stroke={c.fav ? 'var(--hot)' : 'var(--ink)'} sw={c.fav ? 0 : 1.7} /></div>
            <div className="nw-icbtn"><NWIcon name="more" size={19} /></div>
          </div>
        </div>

        {/* hero */}
        <div className="nw-pad nw-col" style={{ alignItems: 'center', textAlign: 'center', paddingBottom: 18 }}>
          <Avatar c={c} size={92} fontScale={0.36} />
          <div style={{ marginTop: 0 }}>
            <div className="nw-title" style={{ fontSize: 24, marginTop: 12 }}>{c.name}</div>
            <div className="nw-sub" style={{ fontWeight: 600, marginTop: 3 }}>{c.role} · {c.company}</div>
            <div className="nw-row" style={{ justifyContent: 'center', gap: 7, marginTop: 11, alignItems: 'center', flexWrap: 'wrap' }}>
              <PriorityBadge priority={c.priority} />
              <FieldChip field={c.field} />
            </div>
            <div className="nw-row" style={{ justifyContent: 'center', gap: 8, marginTop: 9, alignItems: 'center' }}>
              <span className="nw-row" style={{ gap: 4, alignItems: 'center' }}><NWIcon name="pin" size={13} stroke="var(--ink-3)" sw={1.8} /><span className="nw-meta" style={{ fontSize: 11.5 }}>{c.loc}</span></span>
              <span style={{ width: 3, height: 3, borderRadius: 2, background: 'var(--ink-3)' }}></span>
              <WarmthLabel value={c.warmth} days={c.lastDays} />
            </div>
          </div>
        </div>

        <div className="nw-pad nw-col" style={{ gap: 16, paddingBottom: 24 }}>
          <QuickActions c={c} />

          {/* dominant memory jogger */}
          <AnchorNote text={c.anchor} hand={hand} label="Memory Jogger" size="lg" />

          {/* smart reminder */}
          <div className="nw-pcard peach" style={{ padding: 14 }}>
            <div className="nw-row" style={{ gap: 11, alignItems: 'center' }}>
              <div className="nw-chip" style={{ width: 38, height: 38, background: 'var(--c-peach-bg)' }}><NWIcon name="coffee" size={20} stroke="#fff" sw={1.9} /></div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="nw-eyebrow" style={{ marginBottom: 3 }}>Smart reminder</div>
                <div className="nw-name" style={{ fontSize: 14 }}>{c.nudge}</div>
              </div>
            </div>
            <div className="nw-row" style={{ gap: 10, marginTop: 13 }}>
              <button className="nw-btn sm" style={{ flex: 1 }}>Schedule</button>
              <button className="nw-btn sm ghost" style={{ flex: 1 }}>Snooze</button>
            </div>
          </div>

          {/* social — mutuals & warm intro */}
          <div className="nw-card" style={{ padding: 15 }}>
            <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span className="nw-h2" style={{ fontSize: 15 }}>Mutual connections</span>
              <span className="nw-seeall">{c.mutuals}<NWIcon name="chevron" size={12} sw={2.2} /></span>
            </div>
            <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
              <AvatarStack ids={NW.contacts.filter((o) => o.id !== c.id).map((o) => o.id)} size={34} max={5} extra={c.mutuals - 5} />
              <div className="nw-row" style={{ gap: 5, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                {c.circles.map((x) => <span key={x} className="nw-tag soft">{x}</span>)}
              </div>
            </div>
            {introVia && (
              <button className="nw-btn sm ghost" style={{ marginTop: 14, justifyContent: 'space-between', padding: '0 12px' }}>
                <span className="nw-row" style={{ gap: 9, alignItems: 'center', minWidth: 0 }}>
                  <Avatar c={introVia} size={26} />
                  <span style={{ fontSize: 13, whiteSpace: 'nowrap' }}>Warm intro via {introVia.first}</span>
                </span>
                <NWIcon name="intro" size={19} stroke="var(--accent)" sw={1.8} />
              </button>
            )}
          </div>

          {/* timeline */}
          <div className="nw-card" style={{ padding: 16 }}>
            <div className="nw-h2" style={{ fontSize: 15, marginBottom: 14 }}>Your history</div>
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
      </div>
    </div>
  );
}
window.Profile = Profile;
