// nw-ui.jsx — shared NetWorth primitives. Exports to window.
const { NWIcon } = window;

// ---- monogram avatar with assigned pastel ----
function Avatar({ c, initials, pal = 'mint', size = 44, ring = false, fontScale = 0.38 }) {
  const ini = c ? c.initials : initials;
  const p = c ? c.pal : pal;
  return (
    <div className={'nw-av ' + p + (ring ? ' ring' : '')}
      style={{ width: size, height: size, fontSize: Math.round(size * fontScale) }}>
      <span style={{ marginTop: 1 }}>{ini}</span>
    </div>
  );
}

// stacked avatar cluster (mutuals / attendees)
function AvatarStack({ ids, size = 28, max = 4, extra }) {
  const NW = window.NW;
  const shown = ids.slice(0, max);
  const more = (extra != null ? extra : ids.length - max);
  return (
    <div className="nw-row" style={{ paddingLeft: size * 0.34 }}>
      {shown.map((id, i) => (
        <div key={id} style={{ marginLeft: -size * 0.34, zIndex: 10 - i }}>
          <Avatar c={NW.byId[id]} size={size} ring />
        </div>
      ))}
      {more > 0 && (
        <div className="nw-av" style={{ marginLeft: -size * 0.34, width: size, height: size,
          fontSize: size * 0.32, background: 'var(--ink-3)', boxShadow: '0 0 0 2px var(--surface)' }}>
          <span>+{more}</span>
        </div>
      )}
    </div>
  );
}

function SectionHeader({ title, action = 'See all', onAction, icon }) {
  return (
    <div className="nw-row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 11 }}>
      <div className="nw-row" style={{ gap: 7, alignItems: 'center' }}>
        {icon && <NWIcon name={icon} size={17} stroke="var(--ink-2)" />}
        <span className="nw-h2">{title}</span>
      </div>
      {action && (
        <span className="nw-seeall" onClick={onAction}>{action}<NWIcon name="chevron" size={12} sw={2.2} /></span>
      )}
    </div>
  );
}

function Tag({ children, kind = 'soft', style }) {
  return <span className={'nw-tag ' + kind} style={style}>{children}</span>;
}

// ---- priority tier badge ----
function PriorityBadge({ priority, size = 'md' }) {
  const NW = window.NW;
  const p = NW.PRIORITY[priority] || NW.PRIORITY.standard;
  const sm = size === 'sm';
  return (
    <span className="nw-prio" data-prio={p.id} style={sm ? { height: 18, padding: '0 6px', fontSize: 9.5 } : null}>
      {p.id === 'vip' && <NWIcon name="crown" size={sm ? 10 : 12} stroke="currentColor" sw={2} />}
      {p.short}
    </span>
  );
}

// little colored dot to mark priority on dense rows
function PriorityDot({ priority, size = 8 }) {
  const NW = window.NW;
  const p = NW.PRIORITY[priority] || NW.PRIORITY.standard;
  return <span style={{ width: size, height: size, borderRadius: size, flex: '0 0 auto',
    background: 'var(--c-' + p.pal + '-bg)' }}></span>;
}

function FieldChip({ field }) {
  return <span className="nw-field"><NWIcon name="brief" size={11} stroke="var(--ink-3)" sw={1.8} />{field}</span>;
}

// event category chip
function CatChip({ cat, solid }) {
  const NW = window.NW;
  const k = NW.EVENT_CATS[cat] || NW.EVENT_CATS.networking;
  if (solid) return (
    <span className="nw-tag" style={{ background: 'var(--c-' + k.pal + '-bg)', color: '#fff' }}>
      <NWIcon name={k.icon} size={11} stroke="#fff" sw={2} />{k.label}
    </span>
  );
  return (
    <span className="nw-field" style={{ color: 'var(--c-' + k.pal + '-bg)', borderColor: 'color-mix(in srgb,var(--c-' + k.pal + '-bg) 30%, var(--line))' }}>
      <NWIcon name={k.icon} size={11} stroke="currentColor" sw={1.9} />{k.label}
    </span>
  );
}

function Pill({ active, children, icon, onClick }) {
  return (
    <span className={'nw-pill' + (active ? ' act' : '')} onClick={onClick}>
      {icon && <NWIcon name={icon} size={14} sw={2} />}{children}
    </span>
  );
}

// ---- the signature Anchor Note ----
function AnchorNote({ text, hand, label = 'Anchor', size = 'md', style }) {
  return (
    <div className={'nw-anchor' + (hand ? ' hand' : '')} style={style}>
      <div className="lbl"><NWIcon name="pin" size={11} stroke="var(--c-butter)" sw={2} />{label}</div>
      <div className="txt" style={size === 'lg' && !hand ? { fontSize: 15 } : (size === 'lg' && hand ? { fontSize: 22 } : null)}>{text}</div>
    </div>
  );
}

function WarmthBar({ value }) {
  const col = value >= 65 ? 'var(--c-mint-bg)' : value >= 40 ? 'var(--c-butter-bg)' : 'var(--c-peach-bg)';
  return (
    <div className="nw-track"><i style={{ width: Math.max(8, value) + '%', background: col }}></i></div>
  );
}

function WarmthLabel({ value, days }) {
  const t = value >= 65 ? 'Warm' : value >= 40 ? 'Cooling' : 'Cold';
  const col = value >= 65 ? 'var(--c-mint-bg)' : value >= 40 ? 'var(--c-butter-bg)' : 'var(--c-peach-bg)';
  return <span style={{ fontSize: 11, fontWeight: 700, color: col }}>{t} · {days}d</span>;
}

// soft pastel blob backdrop for hero areas
function HeroBlobs({ tones = ['var(--c-blush)', 'var(--c-butter)', 'var(--c-mint)'] }) {
  return (
    <div className="nw-blobs">
      <b style={{ width: 150, height: 150, left: -30, top: -40, background: tones[0] }}></b>
      <b style={{ width: 120, height: 120, right: -20, top: -30, background: tones[1] }}></b>
      <b style={{ width: 110, height: 110, right: 40, bottom: -50, background: tones[2] }}></b>
    </div>
  );
}

// status-bar spacer so content clears the dynamic island
function StatusPad() { return <div className="nw-statuspad" />; }

// top app header (greeting style)
function AppHeader({ onSearch, onBell, dot = true }) {
  const NW = window.NW;
  const today = new Date();
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return (
    <div className="nw-pad nw-row" style={{ gap: 12, alignItems: 'center', paddingTop: 6, paddingBottom: 12 }}>
      <Avatar c={NW.me} size={46} ring />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="nw-meta" style={{ fontWeight: 600, marginBottom: 1 }}>Thu, {mon[5]} 26</div>
        <div className="nw-title" style={{ fontSize: 20 }}>{NW.me.first}</div>
      </div>
      <div className="nw-icbtn" onClick={onSearch}><NWIcon name="search" size={19} /></div>
      <div className="nw-icbtn" onClick={onBell} style={{ position: 'relative' }}>
        <NWIcon name="bell" size={19} />
        {dot && <span style={{ position: 'absolute', top: 9, right: 10, width: 7, height: 7, borderRadius: 4, background: 'var(--hot)', border: '1.5px solid var(--surface)' }}></span>}
      </div>
    </div>
  );
}

function BottomNav({ active = 'home', onNav }) {
  const items = [['home', 'Home'], ['network', 'Network'], ['events', 'Events'], ['profile', 'You']];
  return (
    <div className="nw-nav">
      {items.map(([k, lbl]) => (
        <div key={k} className={'nw-navi' + (active === k ? ' act' : '')} onClick={() => onNav && onNav(k)}>
          <NWIcon name={k} size={22} sw={active === k ? 2 : 1.7} />
          <span>{lbl}</span>
          <span className="ind"></span>
        </div>
      ))}
    </div>
  );
}

// image slot wrapper (drop-in art)
function ImgSlot({ id, w = '100%', h = 120, radius = 18, shape = 'rounded', placeholder = 'Drop art', style }) {
  return (
    <image-slot id={id} shape={shape} radius={radius}
      placeholder={placeholder}
      style={{ width: w, height: h, display: 'block', ...style }}></image-slot>
  );
}

Object.assign(window, {
  Avatar, AvatarStack, SectionHeader, Tag, Pill, AnchorNote, WarmthBar, WarmthLabel,
  HeroBlobs, StatusPad, AppHeader, BottomNav, ImgSlot,
  PriorityBadge, PriorityDot, FieldChip, CatChip,
});
