import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getNews, getServices, getStats } from '../services/api.js';
import ServiceCard from '../components/ServiceCard.jsx';
import Highlighted from '../components/Highlighted.jsx';
import StatCard from '../components/StatCard.jsx';

export default function HomePage() {
  const [services, setServices] = useState([]), [news, setNews] = useState([]), [stats, setStats] = useState([]), [error, setError] = useState('');
  const [heroSlide, setHeroSlide] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const heroImages = ['/images/hero-network.jpg', '/images/hero-substation.jpg'];
  const [params] = useSearchParams();
  const query = (params.get('q') || '').trim().toLocaleLowerCase('ro');
  useEffect(() => { Promise.all([getServices(), getNews()]).then(([serviceData, newsData]) => { setServices(serviceData); setNews(newsData); }).catch(() => setError('Unele informații nu pot fi încărcate acum.')); }, []);
  useEffect(() => { getStats().then(setStats).catch(() => setStats([])); }, []);
  useEffect(() => {
    if (carouselPaused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => setHeroSlide(current => (current + 1) % heroImages.length), 6500);
    return () => window.clearInterval(timer);
  }, [carouselPaused, heroImages.length]);
  const filteredServices = useMemo(() => query ? services.filter(x => `${x.title} ${x.description}`.toLocaleLowerCase('ro').includes(query)) : services, [services, query]);
  const orderedNews = useMemo(() => [...news].sort((a, b) => b.date.localeCompare(a.date)), [news]);
  const filteredNews = useMemo(() => query ? orderedNews.filter(x => `${x.title} ${x.description}`.toLocaleLowerCase('ro').includes(query)) : orderedNews, [orderedNews, query]);
  useEffect(() => {
    const nodes = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) { nodes.forEach(node => node.classList.add('visible')); return undefined; }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if(entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), {threshold:.12});
    nodes.forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, [query, services, news, stats]);
  return <>
    <section className="hero home-hero" aria-label="Prezentare RED-Nord" onMouseEnter={() => setCarouselPaused(true)} onMouseLeave={() => setCarouselPaused(false)} onFocusCapture={() => setCarouselPaused(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setCarouselPaused(false); }}>
      <div className="hero-carousel" aria-hidden="true"><div className="hero-carousel-track" style={{ transform: `translateX(-${heroSlide * 100}%)` }}>{heroImages.map((image, index) => <div className="hero-slide" key={image} style={{ backgroundImage: `linear-gradient(90deg,rgba(7,30,55,.91),rgba(7,30,55,.68) 43%,rgba(7,30,55,.2)),url('${image}')` }} />)}</div></div>
      <div className="container hero-content"><div className="hero-copy"><h1 className="hero-slogan">ENERGIA REȚELEI INTELIGENTE</h1><p>Găsește rapid informațiile și serviciile de care ai nevoie.</p><div className="hero-actions"><Link to="/intreruperi" className="button button-primary">Vezi întreruperile programate <i className="fa-solid fa-arrow-right"/></Link><Link to="/contact" className="button button-ghost"><i className="fa-solid fa-phone"/> Contact de urgență</Link></div></div><div className="hero-note"><i className="fa-solid fa-location-dot"/> Municipiul Bălți și raioanele din nordul țării</div><div className="hero-carousel-controls" role="group" aria-label="Alege imaginea din prezentare">{heroImages.map((image, index) => <button type="button" key={image} aria-label={`Imaginea ${index + 1} din ${heroImages.length}`} aria-pressed={heroSlide === index} onClick={() => setHeroSlide(index)}><span /></button>)}</div></div>
    </section>
    <section className="career-preview section" aria-labelledby="career-preview-title"><div className="container"><div className="section-heading"><span className="eyebrow blue">Cariere la RED-Nord</span><h2 id="career-preview-title">Descoperă oportunitățile de angajare</h2><p>Vezi ce posturi sunt disponibile și consultă condițiile de aplicare.</p></div><div className="career-preview-grid">{[
      { icon: 'fa-tower-broadcast', title: 'Rețele electrice', text: 'Posturi în exploatarea și întreținerea rețelelor de distribuție.' },
      { icon: 'fa-compass-drafting', title: 'Inginerie și proiectare', text: 'Oportunități în proiectare, dezvoltare și modernizarea rețelei.' },
      { icon: 'fa-building', title: 'Oficii teritoriale', text: 'Consultă posturile publicate pentru oficiile din regiune.' }
    ].map(item => <Link className="career-preview-card" to="/cariere" key={item.title}><span className="career-preview-icon"><i className={`fa-solid ${item.icon}`} aria-hidden="true"/></span><span className="eyebrow blue">Domeniu profesional</span><h3>{item.title}</h3><p>{item.text}</p><span className="career-preview-link">Vezi funcțiile vacante <i className="fa-solid fa-arrow-right" aria-hidden="true"/></span></Link>)}</div><div className="career-preview-footer"><span>Lista actualizată și termenele de depunere sunt pe pagina dedicată.</span><Link className="button button-primary" to="/cariere">Deschide pagina Cariere <i className="fa-solid fa-arrow-right" aria-hidden="true"/></Link></div></div></section>
    <section className="section service-section"><div className="container"><div className="section-heading heading-row"><div><span className="eyebrow blue">Pentru consumatori</span><h2>Ce dorești să faci?</h2><p>Alege serviciul sau informația de care ai nevoie.</p></div><Link to="/servicii" className="text-link">Toate serviciile <i className="fa-solid fa-arrow-right"/></Link></div>{query && <p className="search-status">Pentru „{query}”: {filteredServices.length} {filteredServices.length === 1 ? 'serviciu' : 'servicii'} și {filteredNews.length} {filteredNews.length === 1 ? 'anunț' : 'anunțuri'} găsite.</p>}{error && <p className="inline-error">{error}</p>}{query && !filteredServices.length && !filteredNews.length && <p className="empty-state">Nu am găsit rezultate. Încearcă un alt cuvânt.</p>}<div className="service-grid">{filteredServices.map(service=><ServiceCard key={service.id} service={service} query={query}/>)}</div></div></section>
    <section className="stats-section" aria-label="Date despre serviciile RED-Nord"><div className="container"><div className="stats-heading reveal"><span className="eyebrow blue">RED-Nord pe scurt</span><h2>Servicii și suport, la îndemână</h2></div><div className="stats-grid">{stats.map(stat=><StatCard key={stat.id} stat={stat}/>)}</div></div></section>
    <section className="safety-notice"><div className="container safety-inner"><span className="safety-icon"><i className="fa-solid fa-shield-halved"/></span><div><b>Ai primit un apel despre schimbarea contorului?</b><p>Nu dicta date din buletin sau coduri de confirmare și nu trimite fotografii ale actelor unor persoane necunoscute.</p></div><Link to="/contact" className="text-link">Verifică numărul de contact <i className="fa-solid fa-arrow-right"/></Link></div></section>
    <section className="section news-section"><div className="container"><div className="section-heading"><span className="eyebrow blue">Anunțuri și ghiduri</span><h2>Informații pentru comunitate</h2><p>Anunțuri și recomandări utile pentru siguranța ta.</p></div><div className="news-grid">{filteredNews.map(item=><Link className="news-card reveal" to={`/anunturi/${item.id}`} key={item.id} aria-label={`Deschide anunțul: ${item.title}`}>
      <div className="home-news-image-frame">{item.image ? <img className="home-news-image" src={item.image} alt="" loading="lazy"/> : <span className="home-news-image-placeholder" aria-hidden="true"><i className="fa-regular fa-newspaper"/></span>}</div>
      <div className="home-news-card-content"><div className="home-news-meta"><span className="news-category">{item.category}</span><time dateTime={item.date}>{new Date(item.date+'T12:00:00').toLocaleDateString('ro-RO',{day:'numeric',month:'long',year:'numeric'})}</time></div><h3><Highlighted text={item.title} query={query}/></h3><p><Highlighted text={item.description} query={query}/></p><span className="home-news-open">Citește anunțul <i className="fa-solid fa-arrow-right" aria-hidden="true"/></span></div>
    </Link>)}</div></div></section>
    <section className="contact-strip"><div className="container contact-strip-inner"><div><span className="eyebrow">Suntem disponibili 24/24</span><h2>Ai nevoie să ne contactezi?</h2><p>Găsești aici telefoanele și datele oficiilor RED-Nord.</p></div><Link className="button button-light" to="/contact">Vezi contactele <i className="fa-solid fa-arrow-right"/></Link></div></section>
  </>;
}
