'use client';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Lenis from '@studio-freight/lenis';
import { AboutVisual, SitePrint, LabVisual, ProjectVisual, type Poster } from './visuals';
import { BugCursor } from './bug-cursor';
import { Contact } from './contact';

const introClips = ['orbit', 'wave', 'grid'];

function usePortfolioMotion() {
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let lenis: Lenis | undefined;
    let frame = 0;
    const configure = () => {
      cancelAnimationFrame(frame);
      lenis?.destroy();
      lenis = undefined;
      if (preference.matches) return;

      const scroller = new Lenis({ lerp: 0.075, smoothWheel: true, wheelMultiplier: 0.9 });
      lenis = scroller;
      const tick = (time: number) => {
        scroller.raf(time);
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.remove('reveal-pending');
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px 32px 0px', threshold: 0.06 });

    const elements = document.querySelectorAll('[data-reveal]');
    if (!preference.matches) {
      for (const element of elements) {
        if (element.getBoundingClientRect().top < window.innerHeight) continue;
        element.classList.add('reveal-pending');
        observer.observe(element);
      }
    }

    const navigate = (event: MouseEvent) => {
      if (!lenis || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!(event.target instanceof Element)) return;

      const anchor = event.target.closest<HTMLAnchorElement>('header a[href^="#"]');
      const target = anchor && document.getElementById(anchor.hash.slice(1));
      if (!anchor || !target) return;

      event.preventDefault();
      if (window.location.hash !== anchor.hash) window.history.pushState(null, '', anchor.hash);
      const offset = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      target.focus({ preventScroll: true });
      lenis.scrollTo(target, {
        offset: -offset,
        duration: 1.15,
        easing: (progress) => 1 - (1 - progress) ** 4,
      });
    };

    configure();
    preference.addEventListener('change', configure);
    document.addEventListener('click', navigate);
    return () => {
      preference.removeEventListener('change', configure);
      document.removeEventListener('click', navigate);
      cancelAnimationFrame(frame);
      lenis?.destroy();
      observer.disconnect();
      elements.forEach((element) => element.classList.remove('reveal-pending'));
    };
  }, []);
}

type Project = [string, string, string, string, string, string, string, string, Poster];

const projects: Project[] = [
['Deep Research Agent','Autonomous Multi-Agent Research System','AI Engineer, Multi-Agent Systems','2026','Solo','Python · LangGraph · LangChain · Google Gemini · Tavily API','LangGraph multi-agent research system with scoping, supervision, parallel researchers and citation-backed report synthesis.','https://github.com/Balavishvas/DeepResearchAgent','research'],
['AdvocAI','RAG-Based Legal Document Q&A','Full-Stack AI Developer','2025','Solo','Python · FastAPI · LangChain · LangGraph · FAISS · HuggingFace · Groq · React · Redis','Contract PDF Q&A with grounded page citations, session-isolated FAISS retrieval and Redis semantic caching.','https://github.com/Balavishvas/AdvocAI-RAG','advocai'],
['GitHub Profile Inspector','Developer Analytics Tool','Full-Stack Developer','2026','Solo','Python · JavaScript · HTML · CSS · GitHub REST API','CLI and web analytics for stars, repositories, followers and language distribution with filtering and rate-limit handling.','https://github.com/Balavishvas/github-profile-inspector','github'],
['TourChain','Tourist Safety Monitoring & Incident Response','AI & Backend Developer','2025','Solo','Python · JavaScript · HTML · CSS · GPS APIs · Anomaly Detection','Real-time tourist GPS monitoring and anomaly detection platform for emergency response and law-enforcement dashboards.','https://github.com/Balavishvas/Touriest-Safety-Monitoring-And-Incident-Response-System','tourchain'],
['WhatIf AI','Decision Scenario Explorer','', '', '', 'Python · Gemini','Explore alternate decisions through illustrative month-by-month simulations, compare trajectories, and export results.','https://github.com/Balavishvas/WhatIf-AI','whatif'],
['InferRAG','Local Evidence Retrieval','', '', '', 'Python · FAISS · Ollama','Index documents with local embeddings, retrieve relevant excerpts, and optionally draft an answer with Ollama.','https://github.com/Balavishvas/InferRAG','inferrag'],
['CodeLens','Python Execution Visualizer','', '', '', 'Python · FastAPI','Step through Python execution and inspect local variables, the call stack, and output at each step.','https://github.com/Balavishvas/CodeLens','codelens'],
];
const tech=['Python','Java','LangChain','LangGraph','FastAPI','React','Redis','FAISS','HuggingFace','Groq','Google Gemini','GitHub','HTML','CSS','JavaScript','Pandas','NumPy','Scikit-learn','SQL','Git','Vercel','Tavily','Transformers','Pydantic'];
export default function Page() {
  usePortfolioMotion();
  return <main><SitePrint/><Intro/><BugCursor/><Header/>
<section id="home" tabIndex={-1} className="hero"><h1><span>Bala</span><span>vishvas</span></h1><div className="hero-bottom"><p>AI systems, agents & the code in between. I take the build seriously.</p><div>{['Generative AI','RAG Systems','Multi-Agent Workflows','Backend APIs','Full-Stack Apps'].map(x=><i key={x}>{x}</i>)}</div></div></section>
<section className="about" data-reveal><AboutVisual/><p>Hi, I'm Bala, a final-year B.Tech AI & Data Science student who builds LLM-powered products from idea to deployment. RAG pipelines, multi-agent workflows, FastAPI backends and the React interfaces they run on, all shipped, not just prototyped.</p></section>
<TechTicker/>
<section id="work" tabIndex={-1} className="work"><h2>Selected<br/>Projects</h2>{projects.map(p=><a className="project" data-reveal key={p[0]} href={p[7]} target="_blank"><div className="project-head"><small>Jump To Project ↗</small><small>{p[5]}</small></div><div className="project-grid"><div className="project-img"><ProjectVisual kind={p[8]}/></div><div><h3>{p[0]}</h3><em>{p[1]}</em><p>{p[6]}</p>{p[2] && <div className="meta"><span>ROLE<br/><strong>{p[2]}</strong></span><span>YEAR<br/><strong>{p[3]}</strong></span><span>TEAM<br/><strong>{p[4]}</strong></span></div>}</div></div></a>)}</section>
<section id="lab" tabIndex={-1} className="lab" data-reveal><LabVisual/><article><small>The Lab</small><h2>The<br/>Lab</h2><p>A messy, honest dump of my experiments: half-finished agents, retrieval tweaks, prompt tests and weekend builds. Care to take a peek inside?</p><a href="https://github.com/Balavishvas">Enter The Lab ↗</a><a href="/Balavishvas_AI_Resume.pdf" download="Balavishvas_M_Resume.pdf">Resume ↓</a></article></section>
<section className="skills" data-reveal><small>Skillset</small>{[['01','Generative AI','LLM apps, prompt engineering, structured outputs and evaluation.'],['02','RAG & Agents','retrieval pipelines, LangChain/LangGraph multi-agent workflows.'],['03','Backend & APIs','FastAPI services, caching, session handling, deployment.'],['04','Full-Stack','React, JavaScript, HTML/CSS interfaces that make AI usable.']].map(x=><div key={x[0]}><b>{x[0]}</b><h3>{x[1]}</h3><p>{x[2]}</p></div>)}</section>
<section className="quote" data-reveal><Image src="/images/quote-art.webp" alt="" fill sizes="100vw"/><div>Consistency, persistence, and building things that actually work.</div></section>
<Contact/><footer><h2 className="footer-wordmark"><span>BALAVISHVAS<sup>®</sup></span></h2><div><p>Somewhere between models and production.</p><nav><a href="mailto:balavishvas2005@gmail.com">Email</a><a href="https://github.com/Balavishvas">GitHub</a><a href="https://linkedin.com/in/balavishvas-m-bb2240377">LinkedIn</a><a href="/Balavishvas_AI_Resume.pdf" download="Balavishvas_M_Resume.pdf">Resume</a></nav><small>© 2026 Balavishvas M. All rights reserved.</small></div></footer></main>}
function TechTicker() {
  const [paused, setPaused] = useState(false);

  return (
    <section className="tech">
      <div className="tech-controls">
        <small>(TECH I BUILD WITH)</small>
        <button type="button" aria-pressed={paused} onClick={() => setPaused(!paused)}>
          {paused ? 'Play ticker' : 'Pause ticker'}
        </button>
      </div>
      <div className="ticker" data-paused={paused}>
        {[false, true].map(duplicate => (
          <div className="ticker-row" key={String(duplicate)} aria-hidden={duplicate || undefined}>
            {tech.map(name => <b key={name}>{name}</b>)}
          </div>
        ))}
      </div>
    </section>
  );
}

function Intro() {
  const [visible, setVisible] = useState(true);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const finish = window.setTimeout(() => setVisible(false), 2000);
    const skip = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setVisible(false);
    };
    window.addEventListener('keydown', skip);
    return () => {
      clearTimeout(finish);
      window.removeEventListener('keydown', skip);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="intro"
          exit={reducedMotion ? { opacity: 0, pointerEvents: 'none' } : { clipPath: 'inset(0% 0% 100% 0%)', pointerEvents: 'none' }}
          transition={{ duration: reducedMotion ? 0.18 : 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="intro-content">
            <small className="intro-label">PORTFOLIO / AI &amp; DATA SCIENCE</small>
            <div className="intro-lockup" role="img" aria-label="Balavishvas">
              <strong className="intro-name intro-name--first" aria-hidden="true">BALA</strong>
              <div className="intro-reel" aria-hidden="true">
                {introClips.map(clip => (
                  <div className="intro-clip" key={clip}>
                    <Image src={`/images/intro/${clip}.gif`} alt="" fill unoptimized loading="eager" />
                  </div>
                ))}
              </div>
              <strong className="intro-name" aria-hidden="true">VISHVAS</strong>
            </div>
            <div className="intro-progress" aria-hidden="true" />
          </div>
          <button className="intro-skip" onClick={() => setVisible(false)}>Skip intro</button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Header(){return <header><a href="#home">BALAVISHVAS®</a><nav><a href="#home">Home</a><a href="#work">Work</a><a href="#lab">Lab</a></nav><a href="mailto:balavishvas2005@gmail.com">BALAVISHVAS2005@GMAIL.COM</a><a className="resume" href="/Balavishvas_AI_Resume.pdf" download="Balavishvas_M_Resume.pdf">Download Resume ↓</a></header>}
