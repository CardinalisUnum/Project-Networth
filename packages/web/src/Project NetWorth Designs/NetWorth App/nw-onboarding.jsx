// nw-onboarding.jsx — Welcome / Onboarding
const { NWIcon, HeroBlobs, ImgSlot, StatusPad } = window;

function Dots({ active = 0, n = 3 }) {
  return (
    <div className="nw-row" style={{ gap: 6, justifyContent: 'center' }}>
      {Array.from({ length: n }).map((_, i) => (
        <span key={i} style={{ height: 6, borderRadius: 4, transition: 'all .2s',
          width: i === active ? 20 : 6, background: i === active ? 'var(--accent)' : 'var(--line)' }}></span>
      ))}
    </div>
  );
}

function Onboarding({ go, t }) {
  return (
    <div className="nw-screen" style={{ background: 'var(--bg)' }}>
      <div className="nw-body" style={{ display: 'flex', flexDirection: 'column' }}>
        <StatusPad />
        {/* brand */}
        <div className="nw-pad nw-row" style={{ gap: 9, alignItems: 'center', paddingTop: 6, paddingBottom: 8 }}>
          <div className="nw-chip" style={{ width: 30, height: 30, borderRadius: 9, background: 'var(--accent)' }}>
            <NWIcon name="network" size={17} stroke="#fff" sw={2} />
          </div>
          <span className="nw-title" style={{ fontSize: 18 }}>NetWorth</span>
        </div>

        {/* hero art */}
        <div className="nw-pad" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: 0 }}>
          <div style={{ position: 'relative', borderRadius: 28, overflow: 'hidden', marginBottom: 26 }}>
            <div className="nw-pcard blush" style={{ position: 'relative', overflow: 'hidden', borderRadius: 28, padding: 0 }}>
              <HeroBlobs tones={['var(--c-blush)', 'var(--c-butter)', 'var(--c-mint)']} />
              <ImgSlot id="onb-hero" h={264} radius={28} placeholder="Drop welcome illustration"
                style={{ position: 'relative', background: 'transparent' }} />
            </div>
          </div>

          <div style={{ textAlign: 'center', padding: '0 6px' }}>
            <div className="nw-display" style={{ fontSize: 30, lineHeight: 1.08, marginBottom: 12 }}>
              Never forget<br />who matters.
            </div>
            <div className="nw-sub" style={{ fontSize: 14.5, maxWidth: 300, margin: '0 auto' }}>
              NetWorth remembers the little things about everyone you meet — so every reconnection feels effortless and human.
            </div>
          </div>
        </div>

        {/* footer */}
        <div className="nw-pad" style={{ paddingBottom: 26 }}>
          <Dots active={0} />
          <button className="nw-btn" style={{ marginTop: 22 }} onClick={() => go('home')}>
            Start building your network
          </button>
          <button className="nw-btn ghost" style={{ marginTop: 11 }} onClick={() => go('home')}>
            Continue with SSO
          </button>
        </div>
      </div>
    </div>
  );
}
window.Onboarding = Onboarding;
