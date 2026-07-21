// nw-pregame.jsx — Event Pre-Game flashcard review (interactive)
const { NWIcon, Avatar, AnchorNote, Tag, StatusPad } = window;

function PreGame({ go, t, params }) {
  const NW = window.NW;
  const e = NW.eventById[params] || NW.eventById.summit;
  const deck = e.attendees;
  const hand = t && t.anchorStyle === 'hand';

  const [i, setI] = React.useState(0);
  const [revealed, setRevealed] = React.useState(false);
  const [reviewed, setReviewed] = React.useState(0);
  const [leaving, setLeaving] = React.useState(null); // 'left' | 'right' | null

  const done = i >= deck.length;
  const c = done ? null : NW.byId[deck[i]];

  function advance(dir) {
    if (leaving) return;
    setLeaving(dir);
    if (dir === 'right') setReviewed((n) => n + 1);
    setTimeout(() => {
      setI((n) => n + 1);
      setRevealed(false);
      setLeaving(null);
    }, 300);
  }

  const pct = Math.round((Math.min(i, deck.length) / deck.length) * 100);

  return (
    <div className="nw-screen">
      <div className="nw-body" style={{ display: 'flex', flexDirection: 'column' }}>
        <StatusPad />
        {/* header */}
        <div className="nw-pad" style={{ paddingTop: 4 }}>
          <div className="nw-row" style={{ gap: 12, alignItems: 'center' }}>
            <div className="nw-icbtn" onClick={() => go('events')}><NWIcon name="back" size={19} /></div>
            <div style={{ flex: 1 }}>
              <div className="nw-title" style={{ fontSize: 18 }}>Event Pre-Game</div>
              <div className="nw-meta" style={{ marginTop: 1 }}>{e.short} · 60-sec memory refresh</div>
            </div>
          </div>
          <div className="nw-row" style={{ gap: 10, alignItems: 'center', marginTop: 14 }}>
            <div className="nw-track" style={{ flex: 1 }}><i style={{ width: pct + '%', background: 'var(--accent)', transition: 'width .35s' }}></i></div>
            <span className="nw-meta" style={{ fontWeight: 700 }}>{Math.min(i, deck.length)}/{deck.length}</span>
          </div>
        </div>

        {/* card area */}
        <div className="nw-pad" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', paddingTop: 16, paddingBottom: 8 }}>
          {done ? (
            <div className="nw-fadein" style={{ textAlign: 'center', maxWidth: 280 }}>
              <div className="nw-chip mint" style={{ width: 72, height: 72, borderRadius: 24, margin: '0 auto 18px', background: 'var(--c-mint-bg)' }}>
                <NWIcon name="check" size={36} stroke="#fff" sw={2.4} />
              </div>
              <div className="nw-display" style={{ fontSize: 24, marginBottom: 8 }}>You’re ready.</div>
              <div className="nw-sub" style={{ marginBottom: 22 }}>
                Refreshed {reviewed} of {deck.length} people for {e.short}. You’ll walk in remembering the details that matter.
              </div>
              <button className="nw-btn" onClick={() => go('events')}>Back to Events</button>
              <button className="nw-btn ghost" style={{ marginTop: 10 }} onClick={() => { setI(0); setReviewed(0); setRevealed(false); }}>Review again</button>
            </div>
          ) : (
            <div style={{ position: 'relative', width: '100%', maxWidth: 300, height: 430 }}>
              {/* stacked cards behind */}
              {deck[i + 2] && <div className="nw-card" style={{ position: 'absolute', inset: '0 22px', top: 22, transform: 'rotate(2deg)', background: 'var(--surface-2)' }}></div>}
              {deck[i + 1] && <div className="nw-card" style={{ position: 'absolute', inset: '0 11px', top: 11, transform: 'rotate(-1.6deg)', background: 'var(--surface-2)' }}></div>}
              {/* front card */}
              <div className="nw-card" key={i} style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
                overflow: 'hidden', padding: 22, alignItems: 'center', textAlign: 'center',
                boxShadow: '0 14px 36px rgba(40,32,20,.16)',
                transition: 'transform .3s cubic-bezier(.4,0,.2,1), opacity .3s',
                transform: leaving === 'left' ? 'translateX(-130%) rotate(-12deg)' : leaving === 'right' ? 'translateX(130%) rotate(12deg)' : 'none',
                opacity: leaving ? 0 : 1 }}>
                <Avatar c={c} size={94} fontScale={0.36} />
                <div className="nw-title" style={{ fontSize: 22, marginTop: 14 }}>{c.name}</div>
                <div className="nw-sub" style={{ fontWeight: 600, marginTop: 3 }}>{c.role} · {c.company}</div>
                <div className="nw-row" style={{ gap: 7, marginTop: 11 }}>
                  {c.tags.map((tg) => <span key={tg} className="nw-tag soft">{tg}</span>)}
                </div>

                {/* anchor — concealed then revealed */}
                <div style={{ marginTop: 'auto', width: '100%' }}>
                  {revealed ? (
                    <div className="nw-fadein">
                      <AnchorNote text={c.anchor} hand={hand} label="Remember" style={{ textAlign: 'left' }} />
                      <div className="nw-row nw-pcard sky" style={{ gap: 8, marginTop: 10, padding: '9px 11px', alignItems: 'center', textAlign: 'left' }}>
                        <div className="nw-chip sky" style={{ width: 26, height: 26, background: 'var(--c-sky-bg)' }}><NWIcon name="spark" size={14} stroke="#fff" sw={2} /></div>
                        <span className="nw-meta" style={{ fontSize: 11.5, color: 'var(--ink)' }}>Open with: <b>“How’s the {c.tags[1].toLowerCase()} going?”</b></span>
                      </div>
                    </div>
                  ) : (
                    <div className="nw-press" onClick={() => setRevealed(true)}
                      style={{ borderRadius: 'var(--radius-sm)', border: '1.5px dashed color-mix(in srgb,var(--c-butter) 45%, var(--line))',
                        background: 'color-mix(in srgb,var(--c-butter) 12%, var(--surface))', padding: '18px 12px',
                        color: 'var(--c-butter)', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
                      <NWIcon name="pin" size={15} stroke="var(--c-butter)" sw={2} />Tap to reveal your anchor
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* controls */}
        {!done && (
          <div className="nw-pad" style={{ paddingBottom: 20 }}>
            <div className="nw-row" style={{ justifyContent: 'center', alignItems: 'center', gap: 26 }}>
              <div className="nw-press" onClick={() => advance('left')}
                style={{ width: 56, height: 56, borderRadius: 28, border: '1px solid var(--line)', background: 'var(--surface)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-2)', boxShadow: '0 2px 8px rgba(40,32,20,.06)' }}>
                <NWIcon name="x" size={24} sw={2} />
              </div>
              <div style={{ textAlign: 'center', minWidth: 64 }}>
                <div className="nw-meta" style={{ fontSize: 10.5, color: 'var(--ink-3)' }}>{revealed ? 'remembered?' : 'tap card'}</div>
              </div>
              <div className="nw-press" onClick={() => advance('right')}
                style={{ width: 56, height: 56, borderRadius: 28, background: 'var(--accent)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-ink)',
                  boxShadow: '0 6px 16px color-mix(in srgb,var(--accent) 32%, transparent)' }}>
                <NWIcon name="check" size={26} stroke="var(--accent-ink)" sw={2.6} />
              </div>
            </div>
            <div className="nw-row" style={{ justifyContent: 'space-between', maxWidth: 230, margin: '7px auto 0', padding: '0 4px' }}>
              <span className="nw-meta" style={{ fontSize: 10 }}>Skip</span>
              <span className="nw-meta" style={{ fontSize: 10 }}>Got it</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
window.PreGame = PreGame;
