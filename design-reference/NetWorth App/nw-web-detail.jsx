// nw-web-detail.jsx — contact drawer + scan modal (desktop)
const { NWIcon, Avatar, AvatarStack, Drawer, Modal, PriorityBadge, FieldChip, WarmthBar, WarmthLabel, AnchorNote, Tag } = window;

const WLINK_LABEL = { linkedin: 'LinkedIn', github: 'GitHub', mail: 'Email' };

function ContactDrawer({ id, onClose, openContact, t }) {
  const NW = window.NW;
  const c = NW.byId[id];
  const hand = t && t.anchorStyle === 'hand';
  const introVia = NW.contacts.find((o) => o.id !== c.id && o.circles.some((x) => c.circles.includes(x)));
  return (
    <Drawer onClose={onClose}>
      <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'center', padding: '16px 18px', borderBottom: '1px solid var(--line)' }}>
        <span className="nw-eyebrow">Contact</span>
        <div className="nw-row" style={{ gap: 8 }}>
          <div className="nw-iconbtn-web" style={{ width: 36, height: 36 }}><NWIcon name="heart" size={17} fill={c.fav ? 'var(--hot)' : 'none'} stroke={c.fav ? 'var(--hot)' : 'var(--ink)'} sw={c.fav ? 0 : 1.7} /></div>
          <div className="nw-iconbtn-web" style={{ width: 36, height: 36 }} onClick={onClose}><NWIcon name="x" size={18} /></div>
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

        {/* quick links */}
        <div className="nw-row" style={{ gap: 10, marginBottom: 16 }}>
          {c.links.map((l) => (
            <div key={l} className="nw-card nw-hov" style={{ flex: 1, height: 58, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, borderRadius: 'var(--radius-sm)' }}>
              <NWIcon name={l} size={19} /><span style={{ fontSize: 11, fontWeight: 650, color: 'var(--ink-2)' }}>{WLINK_LABEL[l]}</span>
            </div>
          ))}
        </div>

        <AnchorNote text={c.anchor} hand={hand} label="Memory Jogger" size="lg" style={{ marginBottom: 16 }} />

        {/* warmth */}
        <div className="nw-card" style={{ padding: 15, marginBottom: 16 }}>
          <div className="nw-row" style={{ justifyContent: 'space-between', marginBottom: 9 }}>
            <span className="nw-h2" style={{ fontSize: 14 }}>Relationship warmth</span>
            <WarmthLabel value={c.warmth} days={c.lastDays} />
          </div>
          <WarmthBar value={c.warmth} />
        </div>

        {/* smart reminder */}
        <div className="nw-pcard peach" style={{ padding: 15, marginBottom: 16 }}>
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

        {/* mutuals + intro */}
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
              <span className="nw-row" style={{ gap: 9, alignItems: 'center' }}><Avatar c={introVia} size={26} /><span style={{ fontSize: 13 }}>Warm intro via {introVia.first}</span></span>
              <NWIcon name="intro" size={19} stroke="var(--accent)" sw={1.8} />
            </button>
          )}
        </div>

        {/* timeline */}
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
    </Drawer>
  );
}

// ---- scan modal ----
const WCAPTURED = { name: 'Jordan Maxwell', initials: 'JM', role: 'Head of Partnerships', company: 'Northwind', pal: 'mint', field: 'Startup', loc: 'Austin' };

function ScanModal({ onClose, onSaved, t }) {
  const NW = window.NW;
  const [mode, setMode] = React.useState('card');
  const [phase, setPhase] = React.useState('aim');
  const [prio, setPrio] = React.useState('key');
  const hand = t && t.anchorStyle === 'hand';

  function capture() { setPhase('scanning'); setTimeout(() => setPhase('review'), 1500); }

  return (
    <Modal onClose={onClose}>
      <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'center', padding: '18px 22px', borderBottom: '1px solid var(--line)' }}>
        <div>
          <div className="nw-title" style={{ fontSize: 18 }}>Add to Network</div>
          <div className="nw-meta" style={{ marginTop: 1 }}>{phase === 'review' ? 'Confirm details, then save' : 'Scan a business card or QR code'}</div>
        </div>
        <div className="nw-iconbtn-web" style={{ width: 36, height: 36 }} onClick={onClose}><NWIcon name="x" size={18} /></div>
      </div>
      <div className="mbody">
        {phase !== 'review' ? (
          <React.Fragment>
            <div className="nw-seg" style={{ display: 'flex', marginBottom: 20 }}>
              {[['card', 'Business card', 'card'], ['qr', 'QR code', 'qr']].map(([k, lbl, ic]) => (
                <div key={k} className={mode === k ? 'on' : ''} style={{ flex: 1, justifyContent: 'center' }} onClick={() => setMode(k)}>
                  <NWIcon name={ic} size={16} stroke={mode === k ? 'var(--accent)' : 'var(--ink-2)'} sw={1.9} />{lbl}
                </div>
              ))}
            </div>
            <div style={{ position: 'relative', width: '100%', aspectRatio: mode === 'qr' ? '1.4 / 1' : '1.7 / 1', borderRadius: 18, overflow: 'hidden',
              background: 'linear-gradient(150deg,#2b2922,#191712)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {mode === 'card' ? (
                <div style={{ width: '60%', borderRadius: 12, background: 'linear-gradient(135deg,#f3eee6,#e7dccb)', padding: 16, transform: 'rotate(-3deg)', boxShadow: '0 12px 34px rgba(0,0,0,.4)' }}>
                  <div style={{ height: 10, width: '52%', borderRadius: 3, background: '#9c8f78', marginBottom: 8 }}></div>
                  <div style={{ height: 7, width: '38%', borderRadius: 3, background: '#bcae95', marginBottom: 16 }}></div>
                  <div style={{ height: 6, width: '64%', borderRadius: 3, background: '#cfc3aa', marginBottom: 6 }}></div>
                  <div style={{ height: 6, width: '46%', borderRadius: 3, background: '#cfc3aa' }}></div>
                </div>
              ) : (
                <div style={{ width: '38%', aspectRatio: '1', borderRadius: 12, background: '#fff', padding: 12, display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 3 }}>
                  {Array.from({ length: 25 }).map((_, i) => <div key={i} style={{ background: [0,1,4,5,6,9,12,15,18,19,20,23,24,3,8,11].includes(i) ? '#1a1a1a' : 'transparent', borderRadius: 2 }}></div>)}
                </div>
              )}
              {['nw','ne','sw','se'].map((cn) => (
                <span key={cn} style={{ position: 'absolute', width: 26, height: 26, border: '3px solid rgba(255,255,255,.85)', borderRadius: 4,
                  ...(cn[0] === 'n' ? { top: 16, borderBottom: 'none' } : { bottom: 16, borderTop: 'none' }),
                  ...(cn[1] === 'w' ? { left: 16, borderRight: 'none' } : { right: 16, borderLeft: 'none' }) }}></span>
              ))}
              {phase === 'scanning' && <div className="nw-scanline"></div>}
            </div>
            <div style={{ textAlign: 'center', margin: '16px 0 4px' }}>
              <div className="nw-name" style={{ fontSize: 15 }}>{phase === 'scanning' ? 'Reading…' : mode === 'card' ? 'Position the card in frame' : 'Point at their NetWorth QR'}</div>
              <div className="nw-sub" style={{ maxWidth: 360, margin: '4px auto 0' }}>{mode === 'card' ? 'We’ll read name, title and company automatically — you confirm before saving.' : 'Instantly swap profiles when you both have NetWorth.'}</div>
            </div>
            <div className="nw-row" style={{ gap: 10, marginTop: 18 }}>
              <button className="nw-btn ghost" style={{ flex: 1 }} onClick={() => setPhase('review')}>Enter manually</button>
              <button className="nw-btn" style={{ flex: 1 }} onClick={capture} disabled={phase === 'scanning'}>
                <NWIcon name="camera" size={18} stroke="var(--accent-ink)" sw={1.9} />{phase === 'scanning' ? 'Scanning…' : mode === 'card' ? 'Capture card' : 'Scan QR'}
              </button>
            </div>
          </React.Fragment>
        ) : (
          <div className="nw-fadein">
            <div className="nw-row" style={{ gap: 6, marginBottom: 14, alignItems: 'center', color: 'var(--c-mint-bg)' }}>
              <NWIcon name="checkcircle" size={17} stroke="var(--c-mint-bg)" /><span style={{ fontSize: 12.5, fontWeight: 700 }}>Card read · confirm details</span>
            </div>
            <div className="nw-card" style={{ padding: 16, marginBottom: 16, display: 'flex', gap: 14, alignItems: 'center' }}>
              <Avatar c={WCAPTURED} size={64} fontScale={0.36} />
              <div>
                <div className="nw-title" style={{ fontSize: 19 }}>{WCAPTURED.name}</div>
                <div className="nw-sub" style={{ fontWeight: 600, marginTop: 2, marginBottom: 8 }}>{WCAPTURED.role} · {WCAPTURED.company}</div>
                <div className="nw-row" style={{ gap: 7 }}><FieldChip field={WCAPTURED.field} /><span className="nw-field"><NWIcon name="pin" size={11} stroke="var(--ink-3)" sw={1.8} />{WCAPTURED.loc}</span></div>
              </div>
            </div>
            <div className="nw-eyebrow" style={{ marginBottom: 10 }}>Set priority</div>
            <div className="nw-row" style={{ gap: 10, marginBottom: 18 }}>
              {['vip', 'key', 'standard'].map((pk) => {
                const p = NW.PRIORITY[pk]; const on = prio === pk;
                return (
                  <div key={pk} className="nw-press" onClick={() => setPrio(pk)} style={{ flex: 1, textAlign: 'center', padding: '13px 6px', borderRadius: 13, cursor: 'pointer',
                    border: '1.5px solid ' + (on ? 'var(--c-' + p.pal + '-bg)' : 'var(--line)'),
                    background: on ? 'color-mix(in srgb,var(--c-' + p.pal + '-bg) 12%, var(--surface))' : 'var(--surface)' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 5 }}><NWIcon name={pk === 'vip' ? 'crown' : pk === 'key' ? 'star' : 'users'} size={18} stroke={on ? 'var(--c-' + p.pal + '-bg)' : 'var(--ink-3)'} sw={1.9} /></div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: on ? 'var(--c-' + p.pal + '-bg)' : 'var(--ink-2)' }}>{p.label}</div>
                  </div>
                );
              })}
            </div>
            <div className="nw-eyebrow" style={{ marginBottom: 9 }}>Anchor while it’s fresh</div>
            <div className="nw-anchor" style={{ marginBottom: 18 }}>
              <div className="lbl"><NWIcon name="pin" size={11} stroke="var(--c-butter)" sw={2} />Anchor</div>
              <div className="txt" style={{ fontSize: 13.5 }}>Met at booth 14 — wants a partnerships intro. Just moved from NYC.</div>
            </div>
            <div className="nw-row" style={{ gap: 10 }}>
              <button className="nw-btn ghost" style={{ flex: 1 }} onClick={() => setPhase('aim')}>Scan another</button>
              <button className="nw-btn" style={{ flex: 1 }} onClick={onSaved}><NWIcon name="check" size={18} stroke="var(--accent-ink)" sw={2.4} />Save to Network</button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

Object.assign(window, { ContactDrawer, ScanModal });
