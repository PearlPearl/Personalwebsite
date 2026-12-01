import { useEffect, useRef, useState } from 'react';
import { profile, cases, practice, concept } from './profile.js';
import { Icon, Mark } from './icons.jsx';
import Portrait from './art/Portrait.jsx';
import WorkStudy from './art/WorkStudy.jsx';
import { usePreference, useReducedMotion } from './preferences.js';

const sections = [['home', 'Portrait'], ['story', 'My story'], ['work', 'Work'], ['lab', 'Lab']];

function Brand() {
  return <a href="#home" className="brand" aria-label="Vedha, home"><Mark/><span>vedha<span className="accent">.</span></span></a>;
}

function Header({ theme, toggleTheme, active }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef(null);
  const header = useRef(null);
  useEffect(() => {
    if (!open) return;
    function closeOnEscape(event) {
      if (event.key === 'Escape') { setOpen(false); trigger.current?.focus(); }
    }
    function closeOutside(event) {
      if (!header.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('keydown', closeOnEscape);
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, [open]);
  return <header className="header" ref={header}><div className="shell header-inner">
    <Brand/>
    <nav id="site-nav" aria-label="Main navigation" className={open ? 'nav open' : 'nav'}>
      {sections.map(([id, label]) => <a key={id} href={'#'+id} aria-current={active === id ? 'location' : undefined} onClick={() => setOpen(false)}>{label}</a>)}
    </nav>
    <div className="header-tools">
      <button className="icon-button" onClick={toggleTheme} aria-label={'Use '+(theme === 'dark' ? 'light' : 'dark')+' theme'}><Icon name={theme === 'dark' ? 'sun' : 'moon'}/></button>
      <a className="github-header" href={profile.repository}><Icon name="github" size={16}/>GitHub</a>
      <button ref={trigger} className="icon-button menu-toggle" aria-controls="site-nav" aria-expanded={open} aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpen(!open)}><Icon name={open ? 'x' : 'menu'}/></button>
    </div>
  </div></header>;
}

function OrbitGlyph() {
  return <svg className="orbit-glyph" width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="m5 12 5-5h12l5 5v10l-5 4H10l-5-4z" stroke="currentColor" strokeWidth="1.5"/><rect x="8" y="13" width="16" height="7" rx="3" fill="currentColor"/><path d="M12 15v3m8-3v3" stroke="#181730" strokeWidth="2"/><path d="m16 7 2-4" stroke="currentColor" strokeWidth="1.5"/><circle cx="19" cy="3" r="2" fill="currentColor"/></svg>;
}

function Hero({ running, reduced, toggleMotion, showOrbit, openGuide }) {
  const [replay, setReplay] = useState(0);
  return <section id="home" aria-labelledby="intro-title" className="hero">
    <div className="hero-threads" aria-hidden="true">
      <svg viewBox="0 0 1600 800" preserveAspectRatio="none">
        <path d="M-60 705C170 675 439 815 747 677S1226 109 1672 246"/>
        <path d="M-40 712C186 674 443 825 752 688S1231 130 1678 258"/>
        <circle cx="747" cy="677" r="3"/><circle cx="46" cy="694" r="2"/>
      </svg>
    </div>
    <div className="shell hero-stage">
      <div className="hero-copy">
        <p className="eyebrow"><i className="signal" aria-hidden="true"/>Full-stack engineer</p>
        <h1 id="intro-title"><em>Hi, I’m</em>{' '}<span>{profile.name}<b>.</b></span></h1>
        <p className="hero-intro">{profile.intro}</p>
        <div className="hero-actions"><a className="button primary" href="#story">Explore my story</a><a className="text-action" href="#work">Selected work</a></div>
      </div>
      <figure className="scene" data-moving={running}>
        <Portrait running={running} replay={replay}/>
        <figcaption><i className="readout" aria-hidden="true"/>Self-portrait <span>/</span> Point study</figcaption>
      </figure>
    </div>
    <div className="shell hero-rail">
      <a className="scroll-link" href="#story"><span className="scroll-stem" aria-hidden="true"/>Scroll to explore</a>
      <div className="scene-controls">
        {running && <button className="replay" onClick={() => setReplay(n => n+1)}><Icon name="replay" size={16}/>Replay portrait</button>}
        {!reduced && <button className="icon-button motion" onClick={toggleMotion} aria-label={running ? 'Pause motion' : 'Resume motion'} title={running ? 'Pause motion' : 'Resume motion'}><Icon name={running ? 'pause' : 'play'} size={15}/></button>}
        {showOrbit && <button onClick={openGuide} className="orbit-trigger"><OrbitGlyph/>Meet Orbit</button>}
      </div>
    </div>
  </section>;
}

function SectionTitle({ label, title, id }) {
  return <div className="section-title"><p className="eyebrow"><i className="section-mark" aria-hidden="true"/>{label}</p><h2 id={id}>{title}</h2></div>;
}

function Story() {
  return <section className="section story-section" id="story" aria-labelledby="story-title"><div className="shell">
    <div className="section-intro"><SectionTitle label="My story" title={<>The person <em>behind the code.</em></>} id="story-title"/><p className="lead">{profile.story.intro}</p></div>
    <div className="chapters">{profile.story.chapters.map((chapter) => <article key={chapter.title}><div className="accent-rule" data-motion-rule/><h3>{chapter.title}</h3><p>{chapter.text}</p></article>)}</div>
  </div></section>;
}

function Work({ onRead, running }) {
  const [selected, setSelected] = useState(0);
  const item = cases[selected];
  return <section className="section work-section" id="work" aria-labelledby="work-title"><div className="shell">
    <div className="section-intro"><SectionTitle label="Selected work" title={<>Engineering <em>field notes.</em></>} id="work-title"/><p className="lead">Five questions from my work in travel technology and enterprise software. Choose a note to explore the work behind it.</p></div>
    <div className="work-index">
      <div className="work-selector" role="group" aria-label="Choose a field note">
        {cases.map((entry,index) => <button className="work-option" type="button" aria-pressed={selected===index} aria-controls="field-note" onClick={() => setSelected(index)} key={entry.id}>
          <span className="selection-dot" aria-hidden="true"/><span><span className="micro">{entry.category}</span><strong>{entry.title}</strong></span><span className="selection-mark" aria-hidden="true">{selected===index?'●':'○'}</span>
        </button>)}
      </div>
      <article id="field-note" className="work-preview" aria-labelledby="preview-title">
        <div className="study-drawing"><WorkStudy id={item.id} running={running}/></div>
        <div className="preview-copy" aria-live="polite"><h3 id="preview-title">{item.title}</h3><p>{item.summary}</p>
          <button className="read-note" onClick={() => onRead(item.id)} aria-label={'Read field note: '+item.title}>Read field note <Icon name="plus" size={16}/></button></div>
      </article>
    </div>
  </div></section>;
}

function Practice() {
  return <section className="section practice" aria-labelledby="practice-title"><div className="shell practice-grid">
    <div><SectionTitle label="Engineering approach" title={<>How I <em>build.</em></>} id="practice-title"/><p className="lead">I start with the workflow, follow it across layers and check what a change means for the person on the other side of the screen.</p></div>
    <dl className="skills">{practice.map(([name, tools]) => <div key={name}><dt>{name}</dt><dd>{tools}</dd></div>)}</dl>
  </div></section>;
}

function Lab() {
  return <section id="lab" className="section lab-section" aria-labelledby="lab-title"><div className="shell">
    <SectionTitle label="Personal lab" title={<>An idea <em>I’m exploring.</em></>} id="lab-title"/>
    <article className="lab-card"><div className="lab-art" aria-hidden="true"><div className="life-symbol"><i/><i/><i/><i/></div></div>
    <div className="lab-copy"><span className="concept-label">Product concept</span><h3>{concept.name}</h3><p>{concept.description}</p><details><summary>Inside the idea <Icon name="plus" size={16}/></summary><p>{concept.detail}</p></details></div></article>
  </div></section>;
}

function Dialog({ view, onClose, hideGuide, active }) {
  const dialog = useRef(null);
  useEffect(() => {
    if (view && !dialog.current.open) dialog.current.showModal();
    if (!view && dialog.current.open) dialog.current.close();
  }, [view]);
  const item = cases.find(note => note.id === view);
  const suggestions = {
    home: ['story', 'Meet Vedha', 'Start with the story behind the software.'],
    story: ['work', 'Explore the field notes', 'See how those interests show up in engineering work.'],
    work: ['lab', 'Visit the personal lab', 'There’s also a product idea taking shape.'],
    lab: ['story', 'Read my story', 'Find out what connects the engineering and the product ideas.'],
  };
  const [id, link, hint] = suggestions[active] || suggestions.home;
  return <dialog ref={dialog} className="dialog" aria-labelledby="dialog-title"
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClose={event => { if (!event.currentTarget.open) onClose(); }} onClick={e => { if (e.target === e.currentTarget) { const rect = e.currentTarget.getBoundingClientRect(); if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) onClose(); } }}>
    <div className="dialog-inner"><button className="icon-button close" onClick={onClose} aria-label="Close dialog"><Icon name="x"/></button>
    {item ? <><p className="eyebrow">{item.category}</p><h2 id="dialog-title">{item.title}</h2><p className="question">{item.question}</p><h3>My contribution</h3><p>{item.contribution}</p><h3>Scope</h3><p>{item.scope}</p><ul className="tags">{item.stack.map(tech => <li key={tech}>{tech}</li>)}</ul></>
    : <><div className="guide-icon"><OrbitGlyph/></div><p className="eyebrow">Portfolio companion</p><h2 id="dialog-title">I’m Orbit.</h2><p>{hint}</p><a className="button primary" href={'#'+id} onClick={onClose}>{link}</a><button className="hide-guide" onClick={hideGuide}>Hide companion</button></>}
    </div></dialog>;
}

export default function App() {
  const [theme, setTheme] = usePreference('vedha-theme', 'dark');
  const [motion, setMotion] = usePreference('vedha-motion', 'on');
  const [guide, setGuide] = usePreference('vedha-guide', 'shown');
  const reduced = useReducedMotion();
  const running = !reduced && motion === 'on';
  const [active, setActive] = useState('home');
  const [view, setView] = useState(null);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#071010' : '#f5f3ec';
  }, [theme]);
  useEffect(() => {
    if (!running) return;
    let disposed = false;
    let stop;
    const timer = setTimeout(() => import('./motion.js').then(({ startMotion }) => { if (!disposed) stop = startMotion(); }).catch(() => {}), 450);
    return () => { disposed = true; clearTimeout(timer); stop?.(); };
  }, [running]);
  useEffect(() => {
    const tracked = sections.map(([id]) => document.getElementById(id));
    let queued = false;
    function sync() {
      const threshold = Math.min(innerHeight * 0.35, 220);
      let section = 'home';
      for (const node of tracked) if (node.getBoundingClientRect().top <= threshold) section = node.id;
      setActive(section);
      queued = false;
    }
    function scroll() { if (!queued) { queued = true; requestAnimationFrame(sync); } }
    sync(); window.addEventListener('scroll', scroll, { passive:true });
    return () => window.removeEventListener('scroll', scroll);
  }, []);
  return <><a className="skip" href="#main">Skip to content</a><Header theme={theme} toggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')} active={active}/>
    <main id="main" tabIndex="-1"><Hero running={running} reduced={reduced} toggleMotion={() => setMotion(running ? 'off' : 'on')} showOrbit={guide !== 'hidden'} openGuide={() => setView('orbit')}/><Story/><Work onRead={setView} running={running}/><Practice/><Lab/></main>
    <footer className="footer"><div className="shell footer-inner"><Brand/><div><button className="footer-link" onClick={() => {setGuide('shown');setView('orbit');}}>{guide === 'hidden' ? 'Show Orbit' : 'Ask Orbit'}</button><a href={profile.repository}><Icon name="github" size={16}/>Portfolio on GitHub</a><a href="#home">Back to top</a></div></div></footer>
    <Dialog view={view} onClose={() => setView(null)} hideGuide={() => { setView(null); setGuide('hidden'); }} active={active}/>
  </>;
}
