import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Routes, Route, useLocation, useNavigate, Navigate, NavLink } from 'react-router-dom';
import { ConfigProvider, Spin } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { ArrowLeftOutlined, DownOutlined, SearchOutlined, MenuOutlined, CloseOutlined, BookOutlined, CheckOutlined } from '@ant-design/icons';
import SearchBox from './SearchBox.jsx';
import { markSeen, useProgress } from './lib/progress.js';
import './landing/landing.css';
import { TRACKS, ALL_DEEP, ADV_CHIPS, REDIRECTS, trackOf } from './content/tracks.js';

const HomeHub = lazy(() => import('./pages/HomeHub.jsx'));
const ChipPage = lazy(() => import('./pages/ChipPage.jsx'));
const ChipCompare = lazy(() => import('./pages/ChipCompare.jsx'));
const TrackPage = lazy(() => import('./pages/TrackPage.jsx'));
const Arch = lazy(() => import('./pages/Home.jsx'));
const Boot = lazy(() => import('./pages/Boot.jsx'));
const AutoReset = lazy(() => import('./pages/AutoReset.jsx'));
const Chain = lazy(() => import('./pages/Chain.jsx'));
const Strapping = lazy(() => import('./pages/Strapping.jsx'));
const Protocol = lazy(() => import('./pages/Protocol.jsx'));
const Jtag = lazy(() => import('./pages/Jtag.jsx'));
const Lesson = lazy(() => import('./lessons/Lesson.jsx'));
const AdvPage = lazy(() => import('./pages/AdvPage.jsx'));
const Glossary = lazy(() => import('./pages/Glossary.jsx'));

const DEEP_EL = {
  '/chip/esp32/arch': <Arch />, '/chip/esp32/boot': <Boot />, '/chip/esp32/strapping': <Strapping />,
  '/circuit/autoreset': <AutoReset />, '/circuit/chain': <Chain />,
  '/debug/protocol': <Protocol />, '/debug/jtag': <Jtag />,
};

const themeCfg = {
  token: {
    colorPrimary: '#0d7d8a',
    colorLink: '#0d7d8a',
    colorText: '#1d1b16',
    colorTextSecondary: 'rgba(29,27,22,.66)',
    colorBgLayout: '#f1eadc',
    colorBgContainer: '#fbf7ee',
    colorBgElevated: '#fbf7ee',
    colorBorder: 'rgba(29,27,22,.18)',
    colorBorderSecondary: 'rgba(29,27,22,.10)',
    colorFillSecondary: 'rgba(29,27,22,.06)',
    colorFillTertiary: 'rgba(29,27,22,.04)',
    colorSuccess: '#2c7a4b',
    colorError: '#b24a2c',
    colorWarning: '#d9822b',
    borderRadius: 12,
    fontFamily: 'system-ui, -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif',
    fontFamilyCode: 'ui-monospace, "SF Mono", "Cascadia Mono", Consolas, monospace',
  },
  components: {
    Button: { primaryShadow: 'none', defaultShadow: 'none' },
    Segmented: { itemSelectedBg: '#fbf7ee', trackBg: 'rgba(29,27,22,.07)' },
    Card: { headerBg: 'transparent' },
  },
};

function useScrolled() {
  const [s, setS] = useState(false);
  useEffect(() => {
    const on = () => setS(window.scrollY > 40);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return s;
}

/** 页面内滚动到某个区块（HashRouter 下不能用 #锚点）。offset 留出顶部固定栏的高度 */
export function scrollToSection(id, offset = 64) {
  const el = document.getElementById(`sec-${id}`);
  if (el) window.scrollTo({ top: id === 'top' ? 0 : el.getBoundingClientRect().top + window.scrollY - offset, behavior: 'smooth' });
}

function NavGroup({ t, active, nav }) {
  const [open, setOpen] = useState(false);
  const pick = (to) => { setOpen(false); nav(to); };
  const Item = ({ it }) => (it.soon ? (
    <div className="nav-soon" role="menuitem" aria-disabled="true"><b>{it.t}<i>筹备中</i></b><span>{it.d}</span></div>
  ) : (
    <button type="button" role="menuitem" onClick={() => pick(it.to)}><b>{it.t}</b><span>{it.d}</span></button>
  ));
  return (
    <div
      className={`nav-grp ${open ? 'open' : ''}`}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)} onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
    >
      <button
        type="button" className={`nav-top ${active ? 'on' : ''}`} aria-haspopup="true" aria-expanded={open}
        onClick={() => (open ? pick(t.path) : setOpen(true))}
      >
        {t.label}<DownOutlined className="caret" />
      </button>
      <div className="nav-menu" role="menu">
        <button type="button" role="menuitem" className="nav-head" onClick={() => pick(t.path)}><b>{t.title} →</b></button>
        <div className="nav-sep" />
        {t.items.map((it) => <Item key={it.t} it={it} />)}
        {t.deep && (
          <>
            <div className="nav-sep" />
            <div className="nav-lbl">进阶 · 三颗芯片都有</div>
            {t.deep.map((it) => <Item key={it.t} it={it} />)}
          </>
        )}
      </div>
    </div>
  );
}

function MobileNav({ open, onClose, nav }) {
  if (!open) return null;
  const go = (to) => { onClose(); nav(to); };
  return (
    <div className="m-nav" role="dialog" aria-label="全部栏目">
      <div className="m-nav-head">
        <b>全部栏目</b>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="关闭"><CloseOutlined /></button>
      </div>
      <div className="m-nav-body">
        <button type="button" className="m-nav-glossary" onClick={() => go('/glossary')}><BookOutlined /> 术语表</button>
        {TRACKS.map((t) => (
          <div key={t.id} className="m-nav-grp">
            <button type="button" className="m-nav-t" onClick={() => go(t.path)}>{t.label}<span>{t.title}</span></button>
            <div className="m-nav-items">
              {t.items.filter((i) => !i.anchor).map((i) => <button key={i.to} type="button" onClick={() => go(i.to)}>{i.t}</button>)}
              {t.deep && t.deep.map((i) => <button key={i.to} type="button" onClick={() => go(i.to)}>{i.t}（进阶）</button>)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Header() {
  const loc = useLocation();
  const nav = useNavigate();
  const scrolled = useScrolled();
  const [search, setSearch] = useState(false);
  const [menu, setMenu] = useState(false);
  const onHome = loc.pathname === '/';
  const cur = trackOf(loc.pathname);
  useEffect(() => {
    const on = (e) => {
      const typing = /INPUT|TEXTAREA/.test(document.activeElement?.tagName || '');
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) { e.preventDefault(); setSearch(true); }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);
  useEffect(() => { setMenu(false); }, [loc.pathname]);
  return (
    <header className={`site-header ${scrolled || !onHome ? 'solid' : ''}`}>
      <button type="button" className="brand" onClick={() => (onHome ? window.scrollTo({ top: 0, behavior: 'smooth' }) : nav('/'))}>
        <img src={`${import.meta.env.BASE_URL}chip.svg`} width="22" height="22" alt="" />
        <span>chip-tour</span>
      </button>
      <nav className="site-nav" aria-label="栏目">
        {TRACKS.map((t) => <NavGroup key={t.id} t={t} active={cur?.id === t.id} nav={nav} />)}
      </nav>
      <div className="hdr-tools">
        <button type="button" className="icon-btn search-btn" onClick={() => setSearch(true)} aria-label="搜索"><SearchOutlined /><span>搜索</span><kbd>/</kbd></button>
        <button type="button" className={`icon-btn gl-btn ${loc.pathname === '/glossary' ? 'on' : ''}`} onClick={() => nav('/glossary')} aria-label="术语表" title="术语表"><BookOutlined /></button>
        <button type="button" className="icon-btn menu-btn" onClick={() => setMenu(true)} aria-label="全部栏目"><MenuOutlined /></button>
      </div>
      <SearchBox open={search} onClose={() => setSearch(false)} />
      <MobileNav open={menu} onClose={() => setMenu(false)} nav={nav} />
    </header>
  );
}

function DeepLayout({ path }) {
  const nav = useNavigate();
  const me = ALL_DEEP.find((d) => d.to === path);
  const track = TRACKS.find((t) => t.id === me.track);
  const isChip = me.track === 'chip';
  const sibs = ALL_DEEP.filter((d) => d.track === me.track && (!isChip || d.chip === me.chip));
  const chipName = isChip && ADV_CHIPS.find(([c]) => c === me.chip)[1];
  const prog = useProgress();
  useEffect(() => { document.title = `${isChip ? `${chipName} ` : ''}${me.t} · chip-tour`; markSeen(path); }, [me.t, chipName, isChip, path]);
  let body = DEEP_EL[path];
  if (!body) body = isChip ? <AdvPage chip={me.chip} slug={me.slug} /> : <Lesson path={path} />;
  return (
    <div className="deep-wrap">
      <div className="deep-bar">
        <button type="button" className="pill" onClick={() => nav(isChip ? `/chip/${me.chip}` : track.path)}>
          <ArrowLeftOutlined /> {isChip ? chipName : track.label}
        </button>
        {isChip && (
          <div className="chip-switch">
            {ADV_CHIPS.map(([c, n]) => <button key={c} type="button" className={c === me.chip ? 'on' : ''} onClick={() => nav(`/chip/${c}/${me.slug}`)}>{n}</button>)}
          </div>
        )}
        <div className="deep-tabs">
          {sibs.map((d) => <NavLink key={d.to} to={d.to} className={({ isActive }) => (isActive ? 'on' : '')}>{prog.seen[d.to] && <CheckOutlined className="seen-ic" />}{d.t}</NavLink>)}
        </div>
      </div>
      {DEEP_EL[path] ? <div className="deep-note">进阶内容 · 不看也完全不影响上手</div> : null}
      {body}
    </div>
  );
}

class Boundary extends React.Component {
  constructor(p) { super(p); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  componentDidUpdate(prev) { if (prev.k !== this.props.k && this.state.err) this.setState({ err: null }); }
  render() {
    if (this.state.err) return <div className="page-loading" style={{ flexDirection: 'column', gap: 8 }}><b>这一页出错了</b><span className="muted">{String(this.state.err.message || this.state.err)}</span></div>;
    return this.props.children;
  }
}

function ScrollTop() {
  const { pathname } = useLocation();
  const prev = React.useRef(pathname);
  useEffect(() => {
    // 在芯片之间切换时保留滚动位置，方便对比同一块内容；其余换页回到顶部
    const chipSwitch = /^\/chip\/(esp32|stm32|py32)$/.test(pathname) && /^\/chip\/(esp32|stm32|py32)$/.test(prev.current);
    if (!chipSwitch) window.scrollTo(0, 0);
    prev.current = pathname;
  }, [pathname]);
  return null;
}

export default function App() {
  const loc = useLocation();
  return (
    <ConfigProvider theme={themeCfg} locale={zhCN} button={{ autoInsertSpace: false }}>
      <Header />
      <ScrollTop />
      <Boundary k={loc.pathname}><Suspense fallback={<div className="page-loading"><Spin /></div>}>
        <Routes>
          <Route path="/" element={<HomeHub />} />
          <Route path="/chip" element={<Navigate to="/chip/esp32" replace />} />
          <Route path="/chip/compare" element={<ChipCompare />} />
          <Route path="/glossary" element={<Glossary />} />
          <Route path="/chip/:chip" element={<ChipPage />} />
          {ALL_DEEP.map(({ to }) => <Route key={to} path={to} element={<DeepLayout path={to} />} />)}
          {TRACKS.filter((t) => t.id !== 'chip').map(({ id }) => id).map((id) => <Route key={id} path={`/${id}`} element={<TrackPage id={id} />} />)}
          {Object.entries(REDIRECTS).map(([from, to]) => <Route key={from} path={from} element={<Navigate to={to} replace />} />)}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense></Boundary>
    </ConfigProvider>
  );
}
