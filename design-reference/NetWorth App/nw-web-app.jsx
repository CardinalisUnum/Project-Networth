// nw-web-app.jsx — desktop shell, routing, overlays, tweaks
const { Sidebar, TopBar, useTweaks, TweaksPanel, TweakSection, TweakRadio, TweakSelect, TweakSlider, TweakColor, TweakToggle } = window;

const WEB_TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "direction": "a",
  "accent": "#1E6E64",
  "pastel": "vivid",
  "anchorStyle": "card",
  "radius": 22,
  "density": "regular",
  "font": "auto",
  "dark": false
}/*EDITMODE-END*/;

const WACCENTS = ['#1E6E64', '#EF6147', '#5B6CD9', '#9A5BC0', '#C79126'];
const WPMUL = { vivid: 1, soft: 0.68, muted: 0.42 };

function WebApp() {
  const [t, setTweak] = useTweaks(WEB_TWEAK_DEFAULTS);
  const [route, setRoute] = React.useState(() => {
    try { return localStorage.getItem('nw-web-route') || 'dashboard'; } catch (e) { return 'dashboard'; }
  });
  const [netInitial, setNetInitial] = React.useState(null);
  const [drawer, setDrawer] = React.useState(null);   // contact id
  const [scan, setScan] = React.useState(false);
  const [pregame, setPregame] = React.useState(null); // event id
  const [toast, setToast] = React.useState(null);

  const go = React.useCallback((r, opts) => {
    setRoute(r);
    if (r === 'network') setNetInitial(opts || null);
    try { localStorage.setItem('nw-web-route', r); } catch (e) {}
    document.querySelector('.nw-content')?.scrollTo(0, 0);
  }, []);

  const openContact = (id) => setDrawer(id);
  const openScan = () => setScan(true);
  const openPregame = (id) => setPregame(id);

  function onSaved() { setScan(false); setToast('Jordan Maxwell added to your network'); setTimeout(() => setToast(null), 2600); }

  const rootStyle = {
    '--accent': t.accent, '--accent-ink': '#ffffff',
    '--p-mul': WPMUL[t.pastel] != null ? WPMUL[t.pastel] : 1,
    '--radius': t.radius + 'px', '--radius-sm': Math.round(t.radius * 0.66) + 'px', '--radius-xs': Math.round(t.radius * 0.5) + 'px',
  };

  // map sidebar routes that don't have a page yet
  const PageTitle = { dashboard: 'Dashboard', network: 'Network', events: 'Events', circles: 'Circles', activity: 'Activity' };

  let page;
  if (route === 'dashboard') page = <window.WebDashboard go={go} openContact={openContact} openScan={openScan} />;
  else if (route === 'network') page = <window.WebNetwork go={go} openContact={openContact} initial={netInitial} t={t} />;
  else if (route === 'events') page = <window.WebEvents openPregame={openPregame} />;
  else if (route === 'circles') page = <CirclesPage go={go} openContact={openContact} />;
  else if (route === 'activity') page = <ActivityPage openContact={openContact} />;
  else page = <window.WebDashboard go={go} openContact={openContact} openScan={openScan} />;

  return (
    <div className="nw-root nw-web" data-direction={t.direction} data-dark={t.dark ? 'true' : 'false'}
      {...(t.font && t.font !== 'auto' ? { 'data-font': t.font } : {})} style={rootStyle}>
      <Sidebar route={route} go={go} onAdd={openScan} />
      <div className="nw-main">
        <TopBar title={PageTitle[route]} onAdd={openScan} />
        <div className="nw-content">{page}</div>
      </div>

      {drawer && <window.ContactDrawer id={drawer} onClose={() => setDrawer(null)} openContact={openContact} t={t} />}
      {scan && <window.ScanModal onClose={() => setScan(false)} onSaved={onSaved} t={t} />}
      {pregame && <window.WebPregame eventId={pregame} onClose={() => setPregame(null)} t={t} />}

      {toast && (
        <div className="nw-toast"><window.NWIcon name="checkcircle" size={18} stroke="#fff" />{toast}</div>
      )}

      <TweaksPanel title="Tweaks">
        <TweakSection label="Direction" />
        <TweakSelect label="Look" value={t.direction} options={[{ value: 'a', label: 'Soft Cards' }, { value: 'b', label: 'Clean Lines' }, { value: 'c', label: 'Warm Editorial' }]} onChange={(v) => setTweak('direction', v)} />
        <TweakSection label="Color" />
        <TweakColor label="Accent" value={t.accent} options={WACCENTS} onChange={(v) => setTweak('accent', v)} />
        <TweakRadio label="Pastels" value={t.pastel} options={['vivid', 'soft', 'muted']} onChange={(v) => setTweak('pastel', v)} />
        <TweakToggle label="Dark mode" value={t.dark} onChange={(v) => setTweak('dark', v)} />
        <TweakSection label="Memory Jogger" />
        <TweakRadio label="Anchor" value={t.anchorStyle} options={[{ value: 'card', label: 'Clean' }, { value: 'hand', label: 'Handwritten' }]} onChange={(v) => setTweak('anchorStyle', v)} />
        <TweakSection label="Shape & rhythm" />
        <TweakSlider label="Corners" value={t.radius} min={12} max={28} step={1} unit="px" onChange={(v) => setTweak('radius', v)} />
        <TweakSection label="Type" />
        <TweakSelect label="Fonts" value={t.font} options={[{ value: 'auto', label: 'Match direction' }, { value: 'grotesque', label: 'Bricolage + Jakarta' }, { value: 'geometric', label: 'Space Grotesk' }, { value: 'editorial', label: 'DM Serif + DM Sans' }]} onChange={(v) => setTweak('font', v)} />
        <TweakSection label="Jump to" />
        <TweakSelect label="Page" value={route} options={[{ value: 'dashboard', label: 'Dashboard' }, { value: 'network', label: 'Network' }, { value: 'events', label: 'Events' }, { value: 'circles', label: 'Circles' }, { value: 'activity', label: 'Activity' }]} onChange={(v) => go(v)} />
      </TweaksPanel>
    </div>
  );
}

// ---- Circles page ----
function CirclesPage({ go, openContact }) {
  const NW = window.NW; const { NWIcon, Avatar, AvatarStack, PageHead } = window;
  return (
    <div className="nw-wrap nw-fadein">
      <PageHead eyebrow="Group your people" title="Circles">
        <button className="nw-btn auto ghost"><NWIcon name="plus" size={17} stroke="var(--ink)" sw={2} />New circle</button>
      </PageHead>
      <div className="nw-grid nw-g3">
        {NW.CIRCLES.map((ci) => (
          <div key={ci.id} className={'nw-pcard ' + ci.pal + ' nw-hov'} style={{ padding: 18 }}>
            <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <div className="nw-chip" style={{ width: 40, height: 40, background: 'var(--c-' + ci.pal + '-bg)' }}><NWIcon name="users" size={20} stroke="#fff" sw={1.9} /></div>
              <span className="nw-meta" style={{ fontWeight: 700 }}>{ci.count} people</span>
            </div>
            <div className="nw-title" style={{ fontSize: 19, marginBottom: 12 }}>{ci.name}</div>
            <AvatarStack ids={ci.members} size={32} max={5} extra={ci.count - ci.members.length} />
          </div>
        ))}
        <div className="nw-card nw-hov" onClick={() => {}} style={{ padding: 18, border: '1.5px dashed var(--line)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, color: 'var(--ink-3)', minHeight: 150, boxShadow: 'none', background: 'transparent' }}>
          <NWIcon name="plus" size={24} stroke="var(--ink-3)" sw={2} /><span style={{ fontSize: 13, fontWeight: 650 }}>New circle</span>
        </div>
      </div>
    </div>
  );
}

// ---- Activity page ----
function ActivityPage({ openContact }) {
  const NW = window.NW; const { NWIcon, Avatar, PageHead } = window;
  const ICON = { job: 'trend', news: 'news', post: 'spark' };
  return (
    <div className="nw-wrap nw-fadein">
      <PageHead eyebrow="Auto-enriched from the web" title="Activity" />
      <div className="nw-card" style={{ padding: '8px 20px', maxWidth: 720 }}>
        {NW.ACTIVITY.concat(NW.ACTIVITY).map((a, i, arr) => {
          const c = NW.byId[a.who];
          return (
            <div key={i} className="nw-row nw-hov" onClick={() => openContact(a.who)} style={{ gap: 13, padding: '14px 0', borderBottom: i === arr.length - 1 ? 'none' : '1px solid var(--line-2)', borderRadius: 8 }}>
              <div style={{ position: 'relative' }}>
                <Avatar c={c} size={42} />
                <div className="nw-chip" style={{ position: 'absolute', right: -3, bottom: -3, width: 19, height: 19, borderRadius: 10, background: 'var(--c-' + a.pal + '-bg)', boxShadow: '0 0 0 2px var(--surface)' }}><NWIcon name={ICON[a.type]} size={11} stroke="#fff" sw={2} /></div>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="nw-sub" style={{ color: 'var(--ink)', fontSize: 14 }}><b>{c.name}</b> {a.text}</div>
                <div className="nw-meta" style={{ fontSize: 11.5, marginTop: 2 }}>{a.time} ago</div>
              </div>
              <button className="nw-btn sm auto ghost" onClick={(e) => { e.stopPropagation(); openContact(a.who); }}>View</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<WebApp />);
