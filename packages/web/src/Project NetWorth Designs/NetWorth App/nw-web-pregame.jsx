// nw-web-pregame.jsx — desktop Pre-Game flashcards (modal)
const { NWIcon, Avatar, Modal, AnchorNote } = window;

function WebPregame({ eventId, onClose, t }) {
  const NW = window.NW;
  const e = NW.eventById[eventId] || NW.eventById.summit;
  const deck = e.attendees;
  const hand = t && t.anchorStyle === 'hand';
  const [i, setI] = React.useState(0);
  const [revealed, setRevealed] = React.useState(false);
  const [reviewed, setReviewed] = React.useState(0);
  const [leaving, setLeaving] = React.useState(null);
  const done = i >= deck.length;
  const c = done ? null : NW.byId[deck[i]];

  function advance(dir) {
    if (leaving) return;
    setLeaving(dir);
    if (dir === 'right') setReviewed((n) => n + 1);
    setTimeout(() => { setI((n) => n + 1); setRevealed(false); setLeaving(null); }, 300);
  }
  const pct = Math.round((Math.min(i, deck.length) / deck.length) * 100);

  return (
    <Modal onClose={onClose} width={460}>
      <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'center', padding: '18px 22px', borderBottom: '1px solid var(--line)' }}>
        <div>
          <div className="nw-title" style={{ fontSize: 18 }}>Event Pre-Game</div>
          <div className="nw-meta" style={{ marginTop: 1 }}>{e.short} · 60-sec memory refresh</div>
        </div>
        <div className="nw-iconbtn-web" style={{ width: 36, height: 36 }} onClick={onClose}><NWIcon name="x" size={18} /></div>
      </div>
      <div className="mbody">
        <div className="nw-row" style={{ gap: 10, alignItems: 'center', marginBottom: 20 }}>
          <div className="nw-track" style={{ flex: 1 }}><i style={{ width: pct + '%', background: 'var(--accent)', transition: 'width .35s' }}></i></div>
          <span className="nw-meta" style={{ fontWeight: 700 }}>{Math.min(i, deck.length)}/{deck.length}</span>
        </div>

        {done ? (
          <div className="nw-fadein" style={{ textAlign: 'center', padding: '10px 10px 6px' }}>
            <div className="nw-chip mint" style={{ width: 72, height: 72, borderRadius: 24, margin: '0 auto 18px', background: 'var(--c-mint-bg)' }}><NWIcon name="check" size={36} stroke="#fff" sw={2.4} /></div>
            <div className="nw-display" style={{ fontSize: 24, marginBottom: 8 }}>You’re ready.</div>
            <div className="nw-sub" style={{ marginBottom: 22, maxWidth: 320, margin: '0 auto 22px' }}>Refreshed {reviewed} of {deck.length} people for {e.short}. You’ll walk in remembering what matters.</div>
            <button className="nw-btn" onClick={onClose}>Done</button>
            <button className="nw-btn ghost" style={{ marginTop: 10 }} onClick={() => { setI(0); setReviewed(0); setRevealed(false); }}>Review again</button>
          </div>
        ) : (
          <React.Fragment>
            <div style={{ position: 'relative', height: 420 }}>
              {deck[i + 2] && <div className="nw-card" style={{ position: 'absolute', inset: '0 26px', top: 20, transform: 'rotate(2deg)', background: 'var(--surface-2)' }}></div>}
              {deck[i + 1] && <div className="nw-card" style={{ position: 'absolute', inset: '0 13px', top: 10, transform: 'rotate(-1.6deg)', background: 'var(--surface-2)' }}></div>}
              <div className="nw-card" key={i} style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: 24, alignItems: 'center', textAlign: 'center',
                boxShadow: '0 14px 36px rgba(40,32,20,.16)', transition: 'transform .3s cubic-bezier(.4,0,.2,1), opacity .3s',
                transform: leaving === 'left' ? 'translateX(-130%) rotate(-12deg)' : leaving === 'right' ? 'translateX(130%) rotate(12deg)' : 'none', opacity: leaving ? 0 : 1 }}>
                <Avatar c={c} size={92} fontScale={0.36} />
                <div className="nw-title" style={{ fontSize: 22, marginTop: 14 }}>{c.name}</div>
                <div className="nw-sub" style={{ fontWeight: 600, marginTop: 3 }}>{c.role} · {c.company}</div>
                <div className="nw-row" style={{ gap: 7, marginTop: 11 }}>{c.tags.map((tg) => <span key={tg} className="nw-tag soft">{tg}</span>)}</div>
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
                    <div className="nw-press" onClick={() => setRevealed(true)} style={{ borderRadius: 'var(--radius-sm)', border: '1.5px dashed color-mix(in srgb,var(--c-butter) 45%, var(--line))',
                      background: 'color-mix(in srgb,var(--c-butter) 12%, var(--surface))', padding: '18px 12px', color: 'var(--c-butter)', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
                      <NWIcon name="pin" size={15} stroke="var(--c-butter)" sw={2} />Click to reveal your anchor
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="nw-row" style={{ justifyContent: 'center', alignItems: 'center', gap: 26, marginTop: 22 }}>
              <div className="nw-press" onClick={() => advance('left')} style={{ width: 54, height: 54, borderRadius: 27, border: '1px solid var(--line)', background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-2)', boxShadow: '0 2px 8px rgba(40,32,20,.06)' }}><NWIcon name="x" size={23} sw={2} /></div>
              <span className="nw-meta" style={{ fontSize: 11 }}>{revealed ? 'remembered?' : 'click card'}</span>
              <div className="nw-press" onClick={() => advance('right')} style={{ width: 54, height: 54, borderRadius: 27, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-ink)', boxShadow: '0 6px 16px color-mix(in srgb,var(--accent) 32%, transparent)' }}><NWIcon name="check" size={25} stroke="var(--accent-ink)" sw={2.6} /></div>
            </div>
          </React.Fragment>
        )}
      </div>
    </Modal>
  );
}
window.WebPregame = WebPregame;
