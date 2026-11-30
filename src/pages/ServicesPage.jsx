import React, { useEffect, useState } from 'react';
import { getServices } from '../services/api.js';
import ServiceCard from '../components/ServiceCard.jsx';

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    getServices()
      .then(items => {
        if (active) {
          setServices(items);
          setLoadError(false);
        }
      })
      .catch(() => {
        if (active) setLoadError(true);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const cards = document.querySelectorAll('.services-page .service-card.reveal');
    if (!('IntersectionObserver' in window)) {
      cards.forEach(card => card.classList.add('visible'));
      return undefined;
    }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.12 });
    cards.forEach(card => observer.observe(card));
    return () => observer.disconnect();
  }, [services]);

  return <main className="page-main services-page"><div className="container">
    <div className="page-heading"><span className="eyebrow blue">Pentru consumatori</span><h1>Servicii și informații</h1><p>Alege subiectul pentru a vedea ghidul sau informațiile relevante.</p></div>
    {loadError && <p className="data-note" role="status">Serviciile nu sunt disponibile momentan. Verifică dacă backendul este pornit.</p>}
    <div className="service-grid">{services.map(service => <ServiceCard key={service.id} service={service}/>)}</div>
    <p className="data-note">Ghidul de racordare este informativ. Cererile reale se depun prin canalele puse la dispoziție de RED-Nord.</p>
  </div></main>;
}
