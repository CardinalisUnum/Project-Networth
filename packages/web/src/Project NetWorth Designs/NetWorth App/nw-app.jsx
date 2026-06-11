// nw-app.jsx — shell: routing + iPhone frame + theme + tweaks
const { IOSDevice, useTweaks, TweaksPanel, TweakSection, TweakRadio, TweakSelect,
  TweakSlider, TweakColor, TweakToggle } = window;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "direction": "a",
  "accent": "#1E6E64",
  "pastel": "vivid",
  "anchorStyle": "card",
  "radius": 22,
  "density": "regular",
  "font": "auto",
  "dark": false
}/*EDITMODE-END*/;

const ACCENTS = ['#1E6E64', '#EF6147', '#5B6CD9', '#9A5BC0', '#C79126'];
const PMUL = { vivid: 1, soft: 0.68, muted: 0.42 };
const DENS = { cozy: { pad: 13 }, regular: { pad: 18 }, airy: { pad: 24 } };

function useScale(w, h) {
  const [s, setS] = React.useState(1);
  React.useEffect(() => {
    const fit = () => {
      const pad = 24;
      setS(Math.min(1, (window.innerWidth - pad) / w, (window.innerHeight - pad) / h));
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [w, h]);
  return s;
}

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  // routing
  const [route, setRoute] = React.useState(() => {
    try { return JSON.parse(localStorage.getItem('nw-route')) || { screen: 'onboarding', param: null }; }
    catch (e) { return { screen: 'onboarding', param: null }; }
  });
  const go = React.useCallback((screen, param = null) => {
    const r = { screen, param };
    setRoute(r);
    try { localStorage.setItem('nw-route', JSON.stringify(r)); } catch (e) {}
    // scroll the screen body to top on navigation
    requestAnimationFrame(() => {
      document.querySelectorAll('.nw-body').forEach((el) => { el.scrollTop = 0; });
    });
  }, []);

  const SCREENS = { onboarding: window.Onboarding, home: window.Home, network: window.Network,
    events: window.Events, pregame: window.PreGame, profile: window.Profile, scan: window.Scan };
  const Screen = SCREENS[route.screen] || window.Home;

  const W = 402, H = 874;
  const scale = useScale(W, H);

  // theme vars
  const dens = DENS[t.density] || DENS.regular;
  const rootStyle = {
    '--accent': t.accent,
    '--accent-ink': '#ffffff',
    '--p-mul': PMUL[t.pastel] != null ? PMUL[t.pastel] : 1,
    '--radius': t.radius + 'px',
    '--radius-sm': Math.round(t.radius * 0.66) + 'px',
    '--radius-xs': Math.round(t.radius * 0.5) + 'px',
    '--pad': dens.pad + 'px',
  };

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#E9E4DC', overflow: 'hidden' }}>
      <div style={{ transform: `scale(${scale})`, transformOrigin: 'center center' }}>
        <IOSDevice width={W} height={H} dark={!!t.dark}>
          <div className="nw-root" data-direction={t.direction} data-dark={t.dark ? 'true' : 'false'}
            {...(t.font && t.font !== 'auto' ? { 'data-font': t.font } : {})} style={rootStyle}>
            <Screen go={go} t={t} params={route.param} />
          </div>
        </IOSDevice>
      </div>

      <TweaksPanel title="Tweaks">
        <TweakSection label="Direction" />
        <TweakSelect label="Look" value={t.direction}
          options={[{ value: 'a', label: 'Soft Cards' }, { value: 'b', label: 'Clean Lines' }, { value: 'c', label: 'Warm Editorial' }]}
          onChange={(v) => setTweak('direction', v)} />

        <TweakSection label="Color" />
        <TweakColor label="Accent" value={t.accent} options={ACCENTS} onChange={(v) => setTweak('accent', v)} />
        <TweakRadio label="Pastels" value={t.pastel} options={['vivid', 'soft', 'muted']} onChange={(v) => setTweak('pastel', v)} />
        <TweakToggle label="Dark mode" value={t.dark} onChange={(v) => setTweak('dark', v)} />

        <TweakSection label="Memory Jogger" />
        <TweakRadio label="Anchor" value={t.anchorStyle} options={[{ value: 'card', label: 'Clean' }, { value: 'hand', label: 'Handwritten' }]}
          onChange={(v) => setTweak('anchorStyle', v)} />

        <TweakSection label="Shape & rhythm" />
        <TweakSlider label="Corners" value={t.radius} min={12} max={28} step={1} unit="px" onChange={(v) => setTweak('radius', v)} />
        <TweakRadio label="Density" value={t.density} options={['cozy', 'regular', 'airy']} onChange={(v) => setTweak('density', v)} />

        <TweakSection label="Type" />
        <TweakSelect label="Fonts" value={t.font}
          options={[{ value: 'auto', label: 'Match direction' }, { value: 'grotesque', label: 'Bricolage + Jakarta' }, { value: 'geometric', label: 'Space Grotesk + Jakarta' }, { value: 'editorial', label: 'DM Serif + DM Sans' }]}
          onChange={(v) => setTweak('font', v)} />

        <TweakSection label="Jump to screen" />
        <TweakSelect label="Screen" value={route.screen}
          options={[{ value: 'onboarding', label: 'Onboarding' }, { value: 'home', label: 'Home' }, { value: 'network', label: 'Network' }, { value: 'events', label: 'Events' }, { value: 'pregame', label: 'Pre-Game' }, { value: 'scan', label: 'Scan' }, { value: 'profile', label: 'Profile' }]}
          onChange={(v) => go(v, v === 'pregame' ? 'summit' : v === 'profile' ? 'sarah' : null)} />
      </TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
