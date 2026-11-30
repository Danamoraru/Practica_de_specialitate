import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const vacancies = [
  { id: 1, title: 'Electromontator la exploatarea rețelelor de distribuție electrică, categoria III', office: 'Oficiul raional Florești', district: 'Florești', posted: '2026-11-11', deadline: '2026-11-22', requirements: 'Studii în domeniul electrotehnic și cunoștințe privind exploatarea instalațiilor și rețelelor electrice.' },
  { id: 2, title: 'Inginer în electronică, comunicații și telemetrie', office: 'Oficiul central Bălți', district: 'Bălți', posted: '2026-10-26', deadline: '2026-11-15', requirements: 'Lista publică consultată nu include cerințele detaliate pentru acest post. Serviciul Resurse Umane le poate confirma.' },
  { id: 3, title: 'Inginer electrician', office: 'Oficiul raional Florești', district: 'Florești', posted: '2026-10-22', deadline: '2026-11-15', requirements: 'Lista publică consultată nu include cerințele detaliate pentru acest post. Serviciul Resurse Umane le poate confirma.' },
  { id: 4, title: 'Electromontator la exploatarea rețelelor de distribuție electrică, categoria III', office: 'Oficiul raional Soroca', district: 'Soroca', posted: '2026-09-15', deadline: '2026-11-22', requirements: 'Studii în domeniul electrotehnic și cunoștințe privind exploatarea instalațiilor și rețelelor electrice.' },
  { id: 5, title: 'Electromontator la exploatarea rețelelor de distribuție electrică, categoria III', office: 'Oficiul raional Ungheni', district: 'Ungheni', posted: '2026-09-15', deadline: '2026-11-22', requirements: 'Studii în domeniul electrotehnic și cunoștințe privind exploatarea instalațiilor și rețelelor electrice.' },
  { id: 6, title: 'Electromontator la exploatarea rețelelor de distribuție electrică, categoria III', office: 'Oficiul raional Ungheni', district: 'Ungheni', posted: '2026-09-15', deadline: '2026-11-22', requirements: 'Studii în domeniul electrotehnic și cunoștințe privind exploatarea instalațiilor și rețelelor electrice.' },
  { id: 7, title: 'Electromontator la exploatarea rețelelor de distribuție electrică, categoria III', office: 'Oficiul raional Rezina', district: 'Rezina', posted: '2026-09-15', deadline: '2026-11-22', requirements: 'Studii în domeniul electrotehnic și cunoștințe privind exploatarea instalațiilor și rețelelor electrice.' },
  { id: 8, title: 'Mașinist la mașina de săpat', office: 'Oficiul raional Rezina', district: 'Rezina', posted: '2026-02-24', deadline: '2026-11-22', requirements: 'Lista publică consultată nu include cerințele detaliate pentru acest post. Serviciul Resurse Umane le poate confirma.' },
  { id: 9, title: 'Electromontator la exploatarea rețelelor de distribuție electrică, categoria III', office: 'Oficiul raional Fălești', district: 'Fălești', posted: '2026-01-21', deadline: '2026-11-22', requirements: 'Studii în domeniul electrotehnic și cunoștințe privind exploatarea instalațiilor și rețelelor electrice.' }
];
const formatDate = date => new Date(`${date}T12:00:00`).toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', year: 'numeric' });

export default function CareersPage() {
  const [expandedVacancy, setExpandedVacancy] = useState(null);
  const [applicationSent, setApplicationSent] = useState(false);
  const selectedVacancy = vacancies.find(item => item.id === expandedVacancy);

  useEffect(() => {
    if (!selectedVacancy) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = event => {
      if (event.key === 'Escape') setExpandedVacancy(null);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [selectedVacancy]);

  const submitApplication = event => {
    event.preventDefault();
    setApplicationSent(true);
  };
  return <main className="careers-page">
    <section className="careers-hero" aria-labelledby="careers-title">
      <div className="container careers-hero-inner">
        <nav className="breadcrumbs careers-breadcrumbs" aria-label="Navigare"><Link to="/">Acasă</Link><i className="fa-solid fa-angle-right"/><Link to="/despre">Despre noi</Link><i className="fa-solid fa-angle-right"/><span>Funcții vacante</span></nav>
        <div className="careers-hero-copy"><span className="eyebrow">Cariere la RED-Nord</span><h1 id="careers-title">Funcții vacante</h1><p>Posturi publicate în oficiile și serviciile RED-Nord.</p><a className="button button-primary" href="#lista-anunturi">Vezi anunțurile <i className="fa-solid fa-arrow-down" aria-hidden="true"/></a></div>
        <span className="careers-hero-note"><i className="fa-solid fa-location-dot" aria-hidden="true"/> Municipiul Bălți și raioanele din nordul țării</span>
      </div>
    </section>
    <section className="section careers-content" id="lista-anunturi">
      <div className="container">
        <div className="careers-list-heading"><div><span className="eyebrow blue">Anunțuri de angajare</span><h2>Posturi publicate</h2><p>Ultima verificare a anunțurilor: 25 noiembrie 2026.</p></div><span className="careers-total"><b>{vacancies.length}</b> anunțuri</span></div>
        <div className="careers-expired-notice" role="status"><i className="fa-solid fa-circle-info" aria-hidden="true"/><p>Termenele afișate în anunțurile de mai jos au trecut. Momentan nu este marcat niciun post ca activ.</p></div>
        <div className="vacancy-list">{vacancies.map(item => <article className="vacancy-card" key={item.id}>
          <button className="vacancy-card-toggle" type="button" aria-haspopup="dialog" onClick={() => { setApplicationSent(false); setExpandedVacancy(item.id); }}>
            <span className="vacancy-card-main"><span className="vacancy-status"><i className="fa-solid fa-clock" aria-hidden="true"/> Termen expirat</span><span className="vacancy-card-title">{item.title}</span><span className="vacancy-office"><i className="fa-solid fa-building" aria-hidden="true"/> {item.office}</span><span className="vacancy-dates"><span><small>Publicat</small><b>{formatDate(item.posted)}</b></span><span><small>Termen-limită</small><b>{formatDate(item.deadline)}</b></span></span></span><span className="vacancy-card-icon" aria-hidden="true"><i className="fa-solid fa-briefcase"/></span><i className="vacancy-expand-icon fa-solid fa-arrow-up-right-from-square" aria-hidden="true"/>
          </button>
        </article>)}</div>
        <p className="careers-source-note">Datele afișate rezumă anunțurile RED-Nord disponibile la ultima verificare. Starea și termenele se pot modifica.</p>
      </div>
    </section>
    {selectedVacancy && <div className="vacancy-modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setExpandedVacancy(null); }}>
      <section className="vacancy-modal" role="dialog" aria-modal="true" aria-labelledby="vacancy-modal-title">
        <header className="vacancy-modal-header"><div><span className="vacancy-status"><i className="fa-solid fa-clock" aria-hidden="true"/> Termen expirat</span><h2 id="vacancy-modal-title">{selectedVacancy.title} ({selectedVacancy.district})</h2><p>{selectedVacancy.office} · termen-limită {formatDate(selectedVacancy.deadline)}</p></div><button className="vacancy-modal-close" type="button" aria-label="Închide formularul" onClick={() => setExpandedVacancy(null)}><i className="fa-solid fa-xmark" aria-hidden="true"/></button></header>
        <div className="vacancy-modal-body">
          <p className="vacancy-modal-requirements"><b>Cerințe:</b> {selectedVacancy.requirements}</p>
          <h3>Trimite candidatura</h3>
          {applicationSent ? <div className="vacancy-form-message" role="status"><b>Formular completat.</b><span>În această versiune demonstrativă datele și fișierul nu sunt expediate. Pentru depunerea dosarului, contactează Resurse Umane la <a href="mailto:recrutare@rednord.md">recrutare@rednord.md</a>.</span></div> : <form className="vacancy-application-form" onSubmit={submitApplication}>
            <label>Nume și prenume <em>*</em><input name="name" autoComplete="name" required /></label>
            <label>E-mail <em>*</em><input name="email" type="email" autoComplete="email" required /></label>
            <label>Comentariu <em>*</em><textarea name="comment" placeholder="Comentariu" rows="3" required /></label>
            <label>Fișier(e) <em>*</em><input name="cv" type="file" accept="application/pdf,.pdf" required onChange={event => { const file = event.target.files?.[0]; const valid = !file || (file.type === 'application/pdf' && file.size <= 3 * 1024 * 1024); event.target.setCustomValidity(valid ? '' : 'Alege un fișier PDF de maximum 3 MB.'); }} /><small className="vacancy-file-help">Se acceptă doar fișiere PDF, cu dimensiunea maximă de 3 MB.</small></label>
            <label className="vacancy-consent"><input type="checkbox" required /><span>Sunt de acord cu prelucrarea datelor transmise în acest formular conform termenilor și condițiilor de prelucrare a datelor cu caracter personal. <em>*</em></span></label>
            <div className="vacancy-form-footer"><a href="mailto:recrutare@rednord.md">recrutare@rednord.md</a><button className="button button-primary" type="submit">Trimite CV <i className="fa-solid fa-paper-plane" aria-hidden="true"/></button></div>
          </form>}
        </div>
      </section>
    </div>}
  </main>;
}
