import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Routes, Route, useLocation, useNavigate, Navigate, NavLink } from 'react-router-dom';
import { ConfigProvider, Spin } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { DEEP } from './data/simple.js';

const Landing = lazy(() => import('./pages/Landing.jsx'));
const Home = lazy(() => import('./pages/Home.jsx'));
const Boot = lazy(() => import('./pages/Boot.jsx'));
const AutoReset = lazy(() => import('./pages/AutoReset.jsx'));
const Chain = lazy(() => import('./pages/Chain.jsx'));
const Strapping = lazy(() => import('./pages/Strapping.jsx'));
const Protocol = lazy(() => import('./pages/Protocol.jsx'));
const Jtag = lazy(() => import('./pages/Jtag.jsx'));

const DEEP_EL = { '/arch': <Home />, '/boot': <Boot />, '/autoreset': <AutoReset />, '/chain': <Chain />, '/strapping': <Strapping />, '/protocol': <Protocol />, '/jtag': <Jtag /> };

export const SECTIONS = [
  ['top', '开发板'],
  ['periph', '接什么'],
  ['pins', '引脚'],
  ['upload', '上传'],
  ['boot', '启动'],
  ['buttons', '按键'],
  ['pitfalls', '踩坑'],
  ['ai', 'AI 协作'],
  ['quiz', '测验'],
  ['deep', '深入'],
];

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

/** 首页内滚动到某个区块（HashRouter 下不能用 #锚点） */
export function scrollToSection(id) {
  const el = document.getElementById(`sec-${id}`);
  if (el) window.scrollTo({ top: id === 'top' ? 0 : el.getBoundingClientRect().top + window.scrollY - 64, behavior: 'smooth' });
}

function Header() {
  const loc = useLocation();
  const nav = useNavigate();
  const scrolled = useScrolled();
  const onHome = loc.pathname === '/';
  const go = (id) => {
    if (onHome) scrollToSection(id);
    else nav('/', { state: { scrollTo: id } });
  };
  return (
    <header className={`site-header ${scrolled || !onHome ? 'solid' : ''}`}>
      <button type="button" className="brand" onClick={() => go('top')}>
        <img src={`${import.meta.env.BASE_URL}chip.svg`} width="22" height="22" alt="" />
        <span>ESP32 图解</span>
      </button>
      <nav className="site-nav" aria-label="页面目录">
        {SECTIONS.map(([id, label]) => (
          <button key={id} type="button" onClick={() => go(id)}>{label}</button>
        ))}
      </nav>
    </header>
  );
}

function DeepLayout({ path }) {
  const nav = useNavigate();
  const title = DEEP.find((d) => d[0] === path)?.[1];
  useEffect(() => { document.title = `${title} · ESP32 图解`; window.scrollTo(0, 0); }, [title]);
  return (
    <div className="deep-wrap">
      <div className="deep-bar">
        <button type="button" className="pill" onClick={() => nav('/', { state: { scrollTo: 'deep' } })}>
          <ArrowLeftOutlined /> 回到首页
        </button>
        <div className="deep-tabs">
          {DEEP.map(([to, t]) => <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'on' : '')}>{t}</NavLink>)}
        </div>
      </div>
      <div className="deep-note">进阶内容 · 不看也完全不影响用 ESP32</div>
      {DEEP_EL[path]}
    </div>
  );
}

export default function App() {
  return (
    <ConfigProvider theme={themeCfg} locale={zhCN} button={{ autoInsertSpace: false }}>
      <Header />
      <Suspense fallback={<div className="page-loading"><Spin /></div>}>
        <Routes>
          <Route path="/" element={<Landing />} />
          {DEEP.map(([to]) => <Route key={to} path={to} element={<DeepLayout path={to} />} />)}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </ConfigProvider>
  );
}
