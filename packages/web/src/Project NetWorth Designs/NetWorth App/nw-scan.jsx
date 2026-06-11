// nw-scan.jsx — Scan a business card or QR code → confirm → save
const { NWIcon, Avatar, AnchorNote, PriorityBadge, FieldChip, Tag, StatusPad } = window;

// captured-card mock (what OCR "reads" off the business card)
const CAPTURED = {
  name: 'Jordan Maxwell', first: 'Jordan', initials: 'JM',
  role: 'Head of Partnerships', company: 'Northwind', pal: 'mint',
  field: 'Startup', loc: 'Austin', links: ['linkedin', 'mail'],
};

function ScanFrame({ mode, scanning }) {
  // animated viewfinder
  return (
    <div style={{ position: 'relative', width: '100%', aspectRatio: mode === 'qr' ? '1 / 1' : '1.62 / 1',
      maxWidth: mode === 'qr' ? 250 : '100%', margin: '0 auto', borderRadius: 22, overflow: 'hidden',
      background: 'linear-gradient(150deg,#2b2922,#191712)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {/* faux camera content */}
      {mode === 'card' ? (
        <div style={{ width: '78%', borderRadius: 12, background: 'linear-gradient(135deg,#f3eee6,#e7dccb)', padding: 14, transform: 'rotate(-3deg)', boxShadow: '0 10px 30px rgba(0,0,0,.4)' }}>
          <div style={{ height: 9, width: '52%', borderRadius: 3, background: '#9c8f78', marginBottom: 7 }}></div>
          <div style={{ height: 6, width: '38%', borderRadius: 3, background: '#bcae95', marginBottom: 14 }}></div>
          <div style={{ height: 5, width: '64%', borderRadius: 3, background: '#cfc3aa', marginBottom: 5 }}></div>
          <div style={{ height: 5, width: '46%', borderRadius: 3, background: '#cfc3aa' }}></div>
        </div>
      ) : (
        <div style={{ width: '58%', aspectRatio: '1', borderRadius: 12, background: '#fff', padding: 12, display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gridAutoRows: '1fr', gap: 3 }}>
          {Array.from({ length: 25 }).map((_, i) => <div key={i} style={{ background: [0,1,4,5,6,9,12,15,18,19,20,23,24,3,8,11].includes(i) ? '#1a1a1a' : 'transparent', borderRadius: 2 }}></div>)}
        </div>
      )}
      {/* corner brackets */}
      {['nw','ne','sw','se'].map((cn) => (
        <span key={cn} style={{ position: 'absolute', width: 26, height: 26, border: '3px solid rgba(255,255,255,.85)',
          borderRadius: 4, ...(cn[0] === 'n' ? { top: 16, borderBottom: 'none' } : { bottom: 16, borderTop: 'none' }),
          ...(cn[1] === 'w' ? { left: 16, borderRight: 'none' } : { right: 16, borderLeft: 'none' }) }}></span>
      ))}
      {/* scan sweep line */}
      {scanning && <div className="nw-scanline"></div>}
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'center', padding: '11px 0', borderBottom: '1px solid var(--line-2)' }}>
      <span className="nw-meta" style={{ fontSize: 12 }}>{label}</span>
      <span className="nw-name" style={{ fontSize: 14 }}>{value}</span>
    </div>
  );
}

function Scan({ go, t }) {
  const NW = window.NW;
  const [mode, setMode] = React.useState('card'); // 'card' | 'qr'
  const [phase, setPhase] = React.useState('aim'); // aim → scanning → review
  const [prio, setPrio] = React.useState('key');
  const hand = t && t.anchorStyle === 'hand';

  function capture() {
    setPhase('scanning');
    setTimeout(() => setPhase('review'), 1500);
  }
  function reset() { setPhase('aim'); }

  return (
    <div className="nw-screen">
      <div className="nw-body" style={{ display: 'flex', flexDirection: 'column' }}>
        <StatusPad />
        <div className="nw-pad nw-row" style={{ gap: 12, alignItems: 'center', paddingTop: 4, paddingBottom: 14 }}>
          <div className="nw-icbtn" onClick={() => go('network')}><NWIcon name="back" size={19} /></div>
          <div style={{ flex: 1 }}>
            <div className="nw-title" style={{ fontSize: 19 }}>Add to Network</div>
            <div className="nw-meta" style={{ marginTop: 1 }}>{phase === 'review' ? 'Check the details, then save' : 'Scan a card or QR code'}</div>
          </div>
        </div>

        {phase !== 'review' ? (
          <div className="nw-pad" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            {/* mode toggle */}
            <div className="nw-row" style={{ background: 'var(--surface-2)', border: '1px solid var(--line-2)', borderRadius: 13, padding: 4, gap: 4, marginBottom: 18 }}>
              {[['card', 'Business card', 'card'], ['qr', 'QR code', 'qr']].map(([k, lbl, ic]) => (
                <div key={k} className="nw-press" onClick={() => setMode(k)}
                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '9px 0', borderRadius: 10, fontSize: 13, fontWeight: 650,
                    background: mode === k ? 'var(--surface)' : 'transparent', color: mode === k ? 'var(--ink)' : 'var(--ink-2)',
                    boxShadow: mode === k ? '0 1px 3px rgba(40,32,20,.08)' : 'none' }}>
                  <NWIcon name={ic} size={16} stroke={mode === k ? 'var(--accent)' : 'var(--ink-2)'} sw={1.9} />{lbl}
                </div>
              ))}
            </div>

            <ScanFrame mode={mode} scanning={phase === 'scanning'} />

            <div style={{ textAlign: 'center', marginTop: 18 }}>
              <div className="nw-name" style={{ fontSize: 15, marginBottom: 4 }}>
                {phase === 'scanning' ? 'Reading…' : mode === 'card' ? 'Position the card in frame' : 'Point at their NetWorth QR'}
              </div>
              <div className="nw-sub" style={{ maxWidth: 270, margin: '0 auto' }}>
                {mode === 'card'
                  ? 'We’ll read the name, title and company automatically — you confirm before saving.'
                  : 'Instantly swap profiles when you both have NetWorth. No typing.'}
              </div>
            </div>

            <div style={{ marginTop: 'auto', paddingTop: 22, paddingBottom: 20 }}>
              {mode === 'qr' && (
                <button className="nw-btn ghost" style={{ marginBottom: 11 }} onClick={() => {}}>
                  <NWIcon name="qr" size={18} stroke="var(--ink)" sw={1.9} />Show my QR code
                </button>
              )}
              <button className="nw-btn" onClick={capture} disabled={phase === 'scanning'}
                style={phase === 'scanning' ? { opacity: .6 } : null}>
                <NWIcon name="camera" size={19} stroke="var(--accent-ink)" sw={1.9} />
                {phase === 'scanning' ? 'Scanning…' : mode === 'card' ? 'Capture card' : 'Scan QR'}
              </button>
              <button className="nw-btn ghost" style={{ marginTop: 11 }} onClick={() => setPhase('review')}>
                Enter manually
              </button>
            </div>
          </div>
        ) : (
          /* ---- REVIEW ---- */
          <div className="nw-pad nw-fadein" style={{ flex: 1, display: 'flex', flexDirection: 'column', paddingBottom: 18 }}>
            <div className="nw-row" style={{ gap: 6, marginBottom: 14, alignItems: 'center', color: 'var(--c-mint-bg)' }}>
              <NWIcon name="checkcircle" size={17} stroke="var(--c-mint-bg)" />
              <span style={{ fontSize: 12.5, fontWeight: 700 }}>Card read · confirm details</span>
            </div>

            <div className="nw-card" style={{ padding: 16, textAlign: 'center', marginBottom: 16 }}>
              <div className="nw-col" style={{ alignItems: 'center' }}>
                <Avatar c={CAPTURED} size={72} fontScale={0.36} />
                <div className="nw-title" style={{ fontSize: 20, marginTop: 12 }}>{CAPTURED.name}</div>
                <div className="nw-sub" style={{ fontWeight: 600, marginTop: 2 }}>{CAPTURED.role} · {CAPTURED.company}</div>
                <div className="nw-row" style={{ gap: 7, marginTop: 11 }}>
                  <FieldChip field={CAPTURED.field} />
                  <span className="nw-field"><NWIcon name="pin" size={11} stroke="var(--ink-3)" sw={1.8} />{CAPTURED.loc}</span>
                </div>
              </div>
            </div>

            {/* priority assignment */}
            <div className="nw-card" style={{ padding: 14, marginBottom: 16 }}>
              <div className="nw-eyebrow" style={{ marginBottom: 10 }}>Set priority</div>
              <div className="nw-row" style={{ gap: 8 }}>
                {['vip', 'key', 'standard'].map((pk) => {
                  const p = NW.PRIORITY[pk];
                  const on = prio === pk;
                  return (
                    <div key={pk} className="nw-press" onClick={() => setPrio(pk)}
                      style={{ flex: 1, textAlign: 'center', padding: '11px 6px', borderRadius: 13, cursor: 'pointer',
                        border: '1.5px solid ' + (on ? 'var(--c-' + p.pal + '-bg)' : 'var(--line)'),
                        background: on ? 'color-mix(in srgb,var(--c-' + p.pal + '-bg) 12%, var(--surface))' : 'var(--surface)' }}>
                      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 4 }}>
                        <NWIcon name={pk === 'vip' ? 'crown' : pk === 'key' ? 'star' : 'users'} size={17}
                          stroke={on ? 'var(--c-' + p.pal + '-bg)' : 'var(--ink-3)'} sw={1.9} />
                      </div>
                      <div style={{ fontSize: 12.5, fontWeight: 700, color: on ? 'var(--c-' + p.pal + '-bg)' : 'var(--ink-2)' }}>{p.label}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* anchor note capture */}
            <div className="nw-card" style={{ padding: 14, marginBottom: 16 }}>
              <div className="nw-eyebrow" style={{ marginBottom: 9 }}>Add an anchor while it’s fresh</div>
              <div className="nw-anchor hand" style={hand ? null : { fontFamily: 'inherit' }}>
                <div className="lbl"><NWIcon name="pin" size={11} stroke="var(--c-butter)" sw={2} />Anchor</div>
                <div className="txt" style={hand ? null : { fontFamily: 'var(--font-body)', fontSize: 13.5, color: 'var(--ink)' }}>
                  Met at booth 14 — wants a partnerships intro. Just moved from NYC.
                </div>
              </div>
            </div>

            <div style={{ marginTop: 'auto' }}>
              <button className="nw-btn" onClick={() => go('profile', 'sarah')}>
                <NWIcon name="check" size={18} stroke="var(--accent-ink)" sw={2.4} />Save to Network
              </button>
              <button className="nw-btn ghost" style={{ marginTop: 11 }} onClick={reset}>Scan another</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
window.Scan = Scan;
