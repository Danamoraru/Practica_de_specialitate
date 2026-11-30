import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getDistricts } from '../services/api.js';

const subscriptionUrl = 'https://rednord.md/receptionarea-prin-email-a-lucrarilor-programate';
const subscriptionDistricts = ['Bălți', 'Briceni', 'Dondușeni', 'Drochia', 'Edineț', 'Fălești', 'Florești', 'Ocnița', 'Rîșcani', 'Rezina', 'Soroca', 'Sîngerei', 'Ungheni'];

function NotificationSubscriptionForm() {
  const [notice, setNotice] = useState(false);
  return <section className="notification-signup" aria-labelledby="notification-signup-title">
    <div className="notification-signup-intro"><span className="eyebrow blue">Abonare la notificări</span><h2 id="notification-signup-title">Primește prin e-mail anunțuri despre lucrările planificate</h2><p>Formularul oficial RED-Nord solicită datele de mai jos. În acest prototip, completarea nu este transmisă și nu se salvează. Pentru abonarea reală, expediază formularul pe site-ul RED-Nord.</p></div>
    <form className="notification-signup-form" onSubmit={event => { event.preventDefault(); setNotice(true); }}>
      <fieldset className="notification-type"><legend>Tipul consumatorului <b>*</b></legend><label><input type="radio" name="consumerType" value="casnic" required/><span>Casnic</span></label><label><input type="radio" name="consumerType" value="economic"/><span>Economic</span></label></fieldset>
      <div className="notification-fields">
        <label><span>Numele solicitantului <b>*</b></span><input name="requester" required autoComplete="name" placeholder="Nume și prenume"/></label>
        <label><span>Numărul contractului <b>*</b></span><input name="contract" required placeholder="Ex.: 1-13455032"/><small>Include cheia indicată pe formularul RED-Nord.</small></label>
        <label><span>Adresa de e-mail <b>*</b></span><input type="email" name="email" required autoComplete="email" placeholder="nume@exemplu.md"/><small>Site-ul oficial nu acceptă adrese care se termină în .ru sau yahoo.com.</small></label>
        <label><span>Raionul <b>*</b></span><select name="district" required defaultValue=""><option value="" disabled>Alege raionul sau municipiul</option>{subscriptionDistricts.map(item => <option key={item}>{item}</option>)}</select></label>
        <label><span>Telefon <b>*</b></span><input type="tel" name="phone" required autoComplete="tel" placeholder="Ex.: 069 123 456"/></label>
      </div>
      <label className="notification-consent"><input type="checkbox" required/><span>Confirm că datele completate îmi aparțin și sunt exacte. <b>*</b></span></label>
      <label className="notification-consent"><input type="checkbox" required/><span>Sunt de acord cu prelucrarea datelor cu caracter personal. <b>*</b></span></label>
      {notice && <p className="notification-form-notice" role="status">Datele completate aici nu au fost expediate. Pentru a finaliza abonarea, continuă pe formularul oficial RED-Nord.</p>}
      <div className="notification-signup-actions"><button className="button button-secondary" type="submit">Verifică formularul <i className="fa-solid fa-check" aria-hidden="true"/></button><a className="button button-primary" href={subscriptionUrl} target="_blank" rel="noopener noreferrer">Deschide formularul oficial <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"/></a></div>
    </form>
  </section>;
}

const content = {
  notificari: {
    eyebrow: 'Întreruperi planificate', icon: 'fa-envelope-open-text', title: 'Cum primești notificările despre lucrări',
    intro: 'RED-Nord anunță din timp lucrările planificate, ca să-ți poți organiza activitățile. Termenul și metoda de informare depind de categoria consumatorului.',
    sections: [
      { title: 'Loc de consum sub 100 kW', text: 'Poți consulta lista săptămânală a lucrărilor sau te poți abona la notificări prin e-mail. Notificarea prin e-mail este expediată cu cel puțin 3 zile înainte.', bullets: ['Data întreruperii', 'Intervalul orar', 'Localitatea sau zona afectată', 'Tipul lucrărilor planificate'] },
      { title: 'Putere contractată de cel puțin 100 kW', text: 'Consumatorii cu putere contractată de cel puțin 100 kW și producătorii de energie electrică sunt informați direct, prin e-mail, SMS sau scrisoare, cu cel puțin 7 zile înainte.' },
      { title: 'Situații speciale', text: 'Pentru întreruperile legate de racordarea sau reconectarea instalațiilor, informarea poate avea loc cu o zi înainte.' },
      { title: 'Ce îți trebuie pentru abonare?', text: 'Formularul oficial de abonare solicită următoarele informații:', bullets: ['Tipul consumatorului: casnic sau economic', 'Numele solicitantului și numărul contractului împreună cu cheia', 'Adresa de e-mail, raionul și numărul de telefon', 'Confirmarea exactității datelor și acordul pentru prelucrarea lor'] }
    ], action: { to: '/intreruperi', label: 'Vezi programul local' }
  },
  distributie: {
    eyebrow: 'Despre serviciu', icon: 'fa-tower-broadcast', title: 'Ce înseamnă distribuția energiei',
    intro: 'Operatorul de distribuție gestionează rețeaua care transportă energia până la locurile de consum: linii, posturi de transformare și echipamente de distribuție.',
    sections: [
      { title: 'Ce ține de operatorul rețelei', text: 'Lucrările de mentenanță, reparație și modernizare ajută la păstrarea rețelei în condiții de siguranță și continuitate. Pentru unele intervenții, alimentarea trebuie întreruptă temporar.' },
      { title: 'Zona de deservire', text: 'RED-Nord distribuie energia electrică în municipiul Bălți și în 14 raioane din nordul țării:', bullets: ['Briceni', 'Drochia', 'Dondușeni', 'Edineț', 'Fălești', 'Florești', 'Glodeni', 'Ocnița', 'Rezina', 'Rîșcani', 'Sîngerei', 'Soroca', 'Șoldănești', 'Ungheni'] },
      { title: 'Ai o problemă cu alimentarea?', text: 'Pentru avarii sau lipsa energiei, contactează grupul de deservire 24/24 și comunică localitatea și adresa afectată.' }
    ], action: { to: '/contact', label: 'Găsește telefonul oficiului tău' }
  },
  'intreruperi-manevra': {
    eyebrow: 'Lucrări operative', icon: 'fa-bolt', title: 'Întreruperi de manevră',
    intro: 'Manevrele operative schimbă temporar schema de funcționare a rețelei, de exemplu pentru pregătirea unor lucrări planificate sau pentru restabilirea schemei normale.',
    sections: [
      { title: 'Ce înseamnă?', text: 'Este o întrerupere planificată pe care operatorul o face pentru a pregăti lucrări în rețea sau pentru a restabili schema normală de exploatare.' },
      { title: 'Cât poate dura?', text: 'Întreruperile de manevră se pot efectua între orele 01:00 și 05:00 și pot dura până la 30 de minute.' },
      { title: 'De ce sunt necesare?', text: 'Manevrele permit echipelor să pregătească în siguranță lucrările sau să restabilească schema normală de exploatare a rețelei.' },
      { title: 'Ai rămas fără energie?', text: 'Dacă întreruperea persistă sau nu găsești informația de care ai nevoie, contactează grupul de deservire a consumatorilor, disponibil 24/24.' }
    ], action: { to: '/contact', label: 'Contactează grupul de deservire' }
  },
  tarife: {
    eyebrow: 'Costuri și servicii', icon: 'fa-coins', title: 'Tarife pentru distribuție și servicii',
    intro: 'Tariful de distribuție este costul folosirii rețelei electrice. ANRE aprobă tarife diferite în funcție de nivelul de tensiune; valorile de mai jos sunt în vigoare de la 1 aprilie 2026.',
    sections: [
      { title: 'Tensiune medie · 6–10 kV', rate: '27,9', text: 'bani/kWh · fără TVA. Pentru locurile de consum conectate la rețelele de distribuție de tensiune medie.' },
      { title: 'Tensiune joasă · 0,4 kV', rate: '113,7', text: 'bani/kWh · fără TVA. Pentru locurile de consum conectate la rețelele de distribuție de tensiune joasă.' },
      { title: 'Ce reprezintă acest tarif?', text: 'Este tariful pentru serviciul de distribuție, nu prețul total al energiei electrice. Factura poate include și energia furnizată, precum și taxele aplicabile.' },
      { title: 'Alte servicii', text: 'Serviciile auxiliare și alte lucrări electrice au tarife separate. Costul depinde de serviciul solicitat și de nomenclatorul aplicabil.' }
    ], action: { to: '/contact', label: 'Cere informații la oficiu' }
  }
};

export default function LocalInfoPage() {
  const { pathname } = useLocation();
  const slug = pathname.split('/').filter(Boolean).at(-1);
  const page = content[slug];
  if (!page) return <main className="page-main"><div className="container"><p className="empty-state">Nu am găsit această informație.</p><Link to="/servicii" className="button button-primary">Vezi serviciile</Link></div></main>;
  if (slug === 'intreruperi-manevra') return <ManeuverNoticesPage page={page}/>;
  return <main className="page-main"><div className="container local-info-page"><nav className="breadcrumbs" aria-label="Navigare"><Link to="/">Acasă</Link><i className="fa-solid fa-angle-right"/><Link to="/servicii">Servicii</Link><i className="fa-solid fa-angle-right"/><span>{page.title}</span></nav><header className="local-info-hero"><span className="service-icon"><i className={`fa-solid ${page.icon}`}/></span><span className="eyebrow blue">{page.eyebrow}</span><h1>{page.title}</h1><p>{page.intro}</p></header><div className={`local-info-grid${slug === 'tarife' ? ' tariff-info-grid' : ''}`}>{page.sections.map((section, index) => <article className={`local-info-card${section.title === 'Zona de deservire' ? ' districts-info-card' : ''}${section.rate ? ' tariff-rate-card' : ''}`} key={section.title}><span className="local-info-number">0{index + 1}</span><h2>{section.title}</h2>{section.rate && <strong className="tariff-rate">{section.rate}<small>bani/kWh</small></strong>}<p>{section.text}</p>{section.bullets && <ul>{section.bullets.map(item => <li key={item}>{item}</li>)}</ul>}</article>)}</div>{slug === 'notificari' && <NotificationSubscriptionForm/>}{slug === 'tarife' && <p className="tariff-source">Tarife fără TVA, aprobate de ANRE prin Hotărârea nr. 216 din 25 martie 2026 și în vigoare din 1 aprilie 2026. <a href="https://anre.md/index.php/energie-electrica-3-290" target="_blank" rel="noopener noreferrer">Sursa tarifelor: ANRE <i className="fa-solid fa-arrow-up-right-from-square"/></a></p>}<div className="local-info-action"><div><span className="eyebrow">Continuă pe site</span><h2>Ai nevoie de ajutor?</h2></div><Link className="button button-light" to={page.action.to}>{page.action.label} <i className="fa-solid fa-arrow-right"/></Link></div><p className="data-note">Informațiile de pe această pagină sunt rezumate pentru prototipul RED-Nord și se pot modifica odată cu actualizarea regulilor sau tarifelor.</p></div></main>;
}

function ManeuverNoticesPage({ page }) {
  const [districts, setDistricts] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  useEffect(() => {
    getDistricts().then(setDistricts).catch(() => setDistricts([]));
    fetch('/api/maneuvers', { cache: 'no-store' }).then(response => { if (!response.ok) throw new Error(''); return response.json(); }).then(setNotices).catch(() => setLoadError(true)).finally(() => setLoading(false));
  }, []);
  const visibleNotices = notices.filter(item => !selectedDistrict || item.district === selectedDistrict).slice().sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start));

  return <main id="main-content" className="page-main"><div className="container local-info-page maneuver-page">
    <nav className="breadcrumbs" aria-label="Navigare"><Link to="/">Acasă</Link><i className="fa-solid fa-angle-right"/><Link to="/servicii">Servicii</Link><i className="fa-solid fa-angle-right"/><span>{page.title}</span></nav>
    <header className="maneuver-hero"><span className="service-icon"><i className="fa-solid fa-bolt"/></span><span className="eyebrow blue">Informări operative</span><h1>{page.title}</h1><p>Verifică anunțurile temporare de întrerupere și localitățile afectate.</p></header>
    <section className="maneuver-filter" aria-label="Filtrarea anunțurilor"><label htmlFor="maneuver-district">Filtrare după raion</label><select id="maneuver-district" value={selectedDistrict} onChange={event => setSelectedDistrict(event.target.value)}><option value="">Toate raioanele</option>{districts.map(district => <option key={district.id} value={district.name}>{district.name}</option>)}</select></section>
    <section className="maneuver-notices" aria-live="polite">{loading ? <p className="maneuver-empty">Se încarcă anunțurile…</p> : loadError ? <p className="maneuver-empty" role="alert">Anunțurile nu au putut fi încărcate momentan.</p> : visibleNotices.length ? <div className="maneuver-notice-list">{visibleNotices.map(item => <article className="maneuver-notice-card" key={item.id}><header><div><span className="eyebrow blue">{new Date(`${item.date}T00:00:00`).toLocaleDateString('ro-RO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span><h2>{item.district}</h2></div><div className="maneuver-time"><small>Interval posibil</small><b>{item.start}–{item.end}</b><span>durată estimată: până la {item.durationMinutes} min.</span></div></header><h3>Localități și adrese afectate</h3><p className="maneuver-localities">{item.locality}</p>{item.details && <p className="maneuver-details">{item.details}</p>}</article>)}</div> : <div className="maneuver-empty"><i className="fa-regular fa-calendar-check" aria-hidden="true"/><h2>Nu sunt anunțuri publicate momentan</h2><p>{selectedDistrict ? `Nu sunt anunțuri de manevră pentru raionul ${selectedDistrict}.` : 'Când va fi publicată o întrerupere de manevră, vei găsi aici data, intervalul orar și localitățile afectate.'}</p></div>}</section>
    <aside className="maneuver-definition"><span className="eyebrow blue">Ce înseamnă o întrerupere de manevră?</span><p>Este o întrerupere planificată, realizată pentru pregătirea unor lucrări sau restabilirea schemei normale de exploatare. De regulă, astfel de manevre pot avea loc între orele 01:00 și 05:00 și pot dura până la 30 de minute.</p></aside>
    <div className="local-info-action"><div><span className="eyebrow">Ai nevoie de ajutor?</span><h2>Contactează serviciul de deservire</h2></div><Link className="button button-light" to="/contact">Vezi contactele <i className="fa-solid fa-arrow-right"/></Link></div>
  </div></main>;
}
