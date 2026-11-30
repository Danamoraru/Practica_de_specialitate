import React, { useMemo, useState } from 'react';

const emergencyLines = [
  ['Bălți', '0-231-24-201'], ['Ungheni', '0-236-29-106'], ['Florești', '0-250-25-106'],
  ['Fălești', '0-259-28-206'], ['Rezina', '0-254-20-006'], ['Sîngerei', '0-262-20-306'],
  ['Rîșcani', '0-256-29-006'], ['Edineț', '0-246-22-477'], ['Briceni', '0-247-22-477'],
  ['Ocnița', '0-271-22-477'], ['Dondușeni', '0-251-22-477'], ['Drochia', '0-252-22-477'],
  ['Soroca', '0-230-22-477']
];

const offices = [
  ['Bălți', 'str. Mihai Viteazul 16', '0231-53200', 'anticamera.balti@rednord.md'],
  ['Ungheni', 'str. Alexandru cel Bun 9', '0236-29100', 'anticamera.ungheni@rednord.md'],
  ['Florești', 'str. Alexandru cel Bun 1', '0250-25100', 'anticamera.floresti@rednord.md'],
  ['Fălești', 'str. Ștefan cel Mare 42', '0259-28200', 'anticamera.falesti@rednord.md'],
  ['Rezina', 'str. 1 Mai 3', '0254-20000', 'anticamera.rezina@rednord.md'],
  ['Sîngerei', 'str. Viilor 13', '0262-20300', 'anticamera.singerei@rednord.md'],
  ['Rîșcani', 'str. Alexandru cel Bun 1', '0256-29000', 'anticamera.riscani@rednord.md'],
  ['Edineț', 'str. Energeticienilor 1', '0246-29500', 'anticamera.edinet@rednord.md'],
  ['Briceni', 'str. Frunze 15', '0247-20400', 'anticamera.briceni@rednord.md'],
  ['Ocnița', 'str. Industrială 2a', '0271-20800', 'anticamera.ocnita@rednord.md'],
  ['Dondușeni', 'str. Vasile Alecsandri 102', '0251-20200', 'anticamera.donduseni@rednord.md'],
  ['Drochia', 'str. Industrială 4', '0252-26000', 'anticamera.drochia@rednord.md'],
  ['Soroca', 'str. Calea Bălțului 80', '0230-20740', 'anticamera.soroca@rednord.md']
];

function phoneLink(phone) {
  return `+373${phone.replace(/\D/g, '').replace(/^0/, '')}`;
}

function normalize(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('ro');
}
const emergencyPhones = new Map(emergencyLines.map(([name, phone]) => [normalize(name), phone]));

export default function ContactPage() {
  const [query, setQuery] = useState('');
  const [reportState, setReportState] = useState('idle');
  const [reportError, setReportError] = useState('');
  const filteredOffices = useMemo(() => {
    const search = normalize(query.trim());
    if (!search) return offices;
    return offices.filter(([name, address, phone, email]) => normalize(`${name} ${address} ${phone} ${emergencyPhones.get(normalize(name)) || ''} ${email}`).includes(search));
  }, [query]);

  async function submitReport(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form).entries());
    const payload = { ...values, dataAccuracy: values.dataAccuracy === 'on', privacyConsent: values.privacyConsent === 'on' };
    setReportState('saving');
    setReportError('');
    try {
      const response = await fetch('/api/reports', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Sesizarea nu a putut fi salvată.');
      setReportState('sent');
    } catch (error) {
      setReportState('idle');
      setReportError(error.message || 'Backendul nu răspunde. Verifică dacă proiectul este pornit.');
    }
  }

  return <main className="page-main contact-page"><div className="container">
    <header className="contact-page-heading"><span className="eyebrow blue">Contacte RED-Nord</span><h1>Găsește ajutorul potrivit</h1></header>

    <section className="contact-report-section" aria-labelledby="report-title">
      <div className="contact-report-intro"><span className="eyebrow blue">Formular online</span><h2 id="report-title">Comunică un deranjament</h2><p>Descrie problema și locul unde a apărut. Pentru situații cu pericol imediat, sună la numărul 24/24 din cardul oficiului localității afectate.</p></div>
      {reportState === 'sent' ? <div className="contact-report-success" role="status"><span><i className="fa-solid fa-circle-check"/></span><div><b>Sesizarea a fost înregistrată.</b><p>Datele au fost salvate în backendul local și pot fi consultate din panoul de administrare.</p></div><button type="button" className="button button-secondary" onClick={() => setReportState('idle')}>Trimite altă sesizare</button></div> : <form className="contact-report-form" onSubmit={submitReport}>
        <div className="contact-report-grid">
          <label><span>Raion sau municipiu <b>*</b></span><select name="district" required defaultValue=""><option value="" disabled>Alege zona</option>{['Bălți','Briceni','Dondușeni','Drochia','Edineț','Fălești','Florești','Glodeni','Ocnița','Rezina','Rîșcani','Sîngerei','Soroca','Șoldănești','Ungheni'].map(area => <option key={area}>{area}</option>)}</select></label>
          <label><span>Nume și prenume <b>*</b></span><input name="fullName" required maxLength="140" autoComplete="name" placeholder="Ex. Maria Popescu"/></label>
          <label className="wide"><span>Adresa unde a apărut deranjamentul <b>*</b></span><input name="address" required maxLength="240" autoComplete="street-address" placeholder="Localitate, stradă, număr, apartament"/></label>
          <label><span>Telefon <b>*</b></span><input type="tel" name="phone" required maxLength="24" pattern="[+0-9() .-]{7,24}" autoComplete="tel" placeholder="Ex. 069 123 456"/></label>
          <label><span>E-mail <b>*</b></span><input type="email" name="email" required maxLength="254" autoComplete="email" placeholder="nume@exemplu.md"/></label>
          <label><span>Tipul deranjamentului <b>*</b></span><select name="faultType" required defaultValue=""><option value="" disabled>Alege problema</option><option>Lipsa energiei electrice</option><option>Conductor rupt sau căzut</option><option>Stâlp sau linie avariată</option><option>Contor sau panou electric defect</option><option>Altă problemă în rețea</option></select></label>
          <label><span>Numărul contractului</span><input name="contractNumber" maxLength="40" placeholder="Dacă îl ai la îndemână"/></label>
          <label className="wide"><span>Detalii <b>*</b></span><textarea name="details" required maxLength="1500" rows="4" placeholder="Descrie pe scurt ce s-a întâmplat și când ai observat problema."/></label>
        </div>
        <p className="contact-report-email-note"><i className="fa-solid fa-circle-info"/> Sesizarea se salvează în backendul acestui prototip. Nu este transmisă automat către RED-Nord.</p>
        <label className="contact-report-consent"><input type="checkbox" name="dataAccuracy" required/><span>Confirm că datele indicate sunt veridice și îmi aparțin. <b>*</b></span></label>
        <label className="contact-report-consent"><input type="checkbox" name="privacyConsent" required/><span>Sunt de acord cu prelucrarea datelor pentru examinarea raportului. <b>*</b></span></label>
        {reportError && <p className="admin-message admin-message-error" role="alert">{reportError}</p>}
        <div className="contact-report-actions"><button className="button button-primary" type="submit" disabled={reportState === 'saving'}>{reportState === 'saving' ? 'Se înregistrează…' : 'Înregistrează sesizarea'} <i className="fa-solid fa-cloud-arrow-up"/></button></div>
      </form>}
    </section>

    <section className="contact-offices-section" aria-labelledby="offices-title">
      <div className="section-heading contact-section-heading"><span className="eyebrow blue">Oficii teritoriale și deranjamente</span><h2 id="offices-title">Adrese și contacte</h2><p>Găsește într-un singur loc telefonul oficiului și numărul local pentru deranjamente, disponibil 24/24.</p></div>
      <label className="office-search"><i className="fa-solid fa-magnifying-glass"/><span className="sr-only">Caută după localitate, adresă sau telefon</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Caută localitatea sau oficiul"/></label>
      <p className="office-results" aria-live="polite">{filteredOffices.length === offices.length && !query ? `${offices.length} oficii teritoriale` : `Afișăm ${filteredOffices.length} din ${offices.length} oficii`}</p>
      {filteredOffices.length ? <div className="office-grid">{filteredOffices.map(([name, address, phone, email]) => { const emergencyPhone = emergencyPhones.get(normalize(name)); return <article className="office-card" key={name}><span className="office-card-icon"><i className="fa-solid fa-building"/></span><h3>{name}</h3><p><i className="fa-solid fa-location-dot"/> or. {name}, {address}</p><div className="office-phone-row"><span>Oficiu</span><a className="office-phone" href={`tel:${phoneLink(phone)}`}><i className="fa-solid fa-phone"/> {phone}</a></div>{emergencyPhone && <div className="office-phone-row office-emergency-row"><span>Deranjamente · 24/24</span><a className="office-phone" href={`tel:${phoneLink(emergencyPhone)}`}><i className="fa-solid fa-phone"/> {emergencyPhone}</a></div>}<a className="office-email" href={`mailto:${email}`}><i className="fa-regular fa-envelope"/> {email}</a></article>; })}</div> : <div className="empty-state"><p>Nu am găsit un oficiu pentru „{query}”. Verifică scrierea sau încearcă doar numele localității.</p></div>}
    </section>
  </div></main>;
}
