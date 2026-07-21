// nw-web-ui.jsx — desktop shell primitives
const { NWIcon, Avatar, AvatarStack, PriorityBadge, FieldChip, WarmthLabel } = window;

function Sidebar({ route, go, onAdd }) {
  const NW = window.NW;
  const items = [
    ['dashboard', 'home', 'Dashboard', null],
    ['network', 'network', 'Network', '412'],
    ['events', 'events', 'Events', '4'],
    ['circles', 'users', 'Circles', '4'],
    ['activity', 'news', 'Activity', null],
  ];
  return (
    <aside className="nw-side">
      <div className="nw-brand">
        <div className="mark"><NWIcon name="network" size={19} stroke="#fff" sw={2} /></div>
        <span className="name">NetWorth</span>
      </div>
      <button className="nw-addbtn" onClick={onAdd}><NWIcon name="scan" size={18} stroke="var(--accent-ink)" sw={1.9} /><span>Add contact</span></button>

      <div className="nw-navlabel">Workspace</div>
      <nav className="nw-sidenav">
        {items.map(([k, ic, lbl, cnt]) => (
          <div key={k} className={'nw-sidei' + (route === k ? ' act' : '')} onClick={() => go(k)}>
            <NWIcon name={ic} size={20} sw={route === k ? 2 : 1.7} />
            <span>{lbl}</span>
            {cnt && <span className="cnt">{cnt}</span>}
          </div>
        ))}
      </nav>

      <div className="nw-navlabel" style={{ marginTop: 18 }}>Priority</div>
      <nav className="nw-sidenav">
        {['vip', 'key', 'standard'].map((pk) => {
          const p = NW.PRIORITY[pk];
          const n = NW.contacts.filter((c) => c.priority === pk).length;
          return (
            <div key={pk} className="nw-sidei" onClick={() => go('network', { priority: pk })}>
              <span style={{ width: 9, height: 9, borderRadius: 9, background: 'var(--c-' + p.pal + '-bg)' }}></span>
              <span>{p.label}</span><span className="cnt">{n}</span>
            </div>
          );
        })}
      </nav>

      <div className="nw-sideuser" onClick={() => go('dashboard')}>
        <Avatar c={NW.me} size={38} ring />
        <div className="uinfo" style={{ minWidth: 0 }}>
          <div className="nw-name" style={{ fontSize: 13.5 }}>{NW.me.name}</div>
          <div className="nw-meta" style={{ fontSize: 11 }}>Personal · Free</div>
        </div>
      </div>
    </aside>
  );
}

function TopBar({ title, onAdd, openTweaks }) {
  return (
    <div className="nw-topbar">
      <div className="nw-topsearch" onClick={(e) => e.currentTarget.querySelector('input').focus()}>
        <NWIcon name="search" size={18} stroke="var(--ink-3)" />
        <input placeholder="Search people, companies, anchor notes…" />
        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--ink-3)', border: '1px solid var(--line)', borderRadius: 6, padding: '2px 6px' }}>⌘K</span>
      </div>
      <div style={{ flex: 1 }}></div>
      <div className="nw-iconbtn-web" onClick={onAdd} title="Scan a card"><NWIcon name="scan" size={19} /></div>
      <div className="nw-iconbtn-web" style={{ position: 'relative' }}><NWIcon name="bell" size={19} />
        <span style={{ position: 'absolute', top: 9, right: 10, width: 7, height: 7, borderRadius: 4, background: 'var(--hot)', border: '1.5px solid var(--surface)' }}></span>
      </div>
    </div>
  );
}

function PageHead({ eyebrow, title, children }) {
  return (
    <div className="nw-phead">
      <div>
        {eyebrow && <div className="nw-peyebrow">{eyebrow}</div>}
        <h1 className="nw-ptitle">{title}</h1>
      </div>
      {children && <div className="nw-row" style={{ gap: 10 }}>{children}</div>}
    </div>
  );
}

// generic drawer
function Drawer({ onClose, children }) {
  React.useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);
  return (
    <React.Fragment>
      <div className="nw-drawer-scrim" onClick={onClose}></div>
      <div className="nw-drawer">{children}</div>
    </React.Fragment>
  );
}

function Modal({ onClose, children, width }) {
  React.useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);
  return (
    <div className="nw-modal-scrim" onClick={onClose}>
      <div className="nw-modal" style={width ? { width } : null} onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  );
}

Object.assign(window, { Sidebar, TopBar, PageHead, Drawer, Modal });
