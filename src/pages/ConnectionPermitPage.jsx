import React, { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PermitIllustration from '../components/PermitIllustration.jsx';

const districts = ['Bălți', 'Briceni', 'Dondușeni', 'Drochia', 'Edineț', 'Fălești', 'Florești', 'Glodeni', 'Ocnița', 'Rezina', 'Rîșcani', 'Sîngerei', 'Soroca', 'Șoldănești', 'Ungheni'];
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const scenarios = [
  { id: 'loc-consum-persoana-fizica', applicant: 'persoana', kind: 'consum', icon: 'fa-house', title: 'Racordare pentru persoană fizică', description: 'Pentru casă, apartament sau alt loc de consum personal.', type: 'LOC DE CONSUM' },
  { id: 'loc-consum-persoana-juridica', applicant: 'companie', kind: 'consum', icon: 'fa-building', title: 'Racordare pentru persoană juridică', description: 'Pentru companie, instituție sau organizație.', type: 'LOC DE CONSUM' },
  { id: 'producere-stocare-persoana-fizica', applicant: 'persoana', kind: 'producere', icon: 'fa-solar-panel', title: 'Producere sau stocare pentru persoană fizică', description: 'Pentru o centrală electrică ori o baterie de stocare la o proprietate personală.', type: 'PRODUCERE / STOCARE' },
  { id: 'producere-stocare-persoana-juridica', applicant: 'companie', kind: 'producere', icon: 'fa-industry', title: 'Producere sau stocare pentru persoană juridică', description: 'Pentru o centrală electrică ori un sistem de stocare al unei organizații.', type: 'PRODUCERE / STOCARE' }
];

export default function ConnectionPermitPage() {
  const { scenario: scenarioId } = useParams();
  const scenario = scenarios.find(item => item.id === scenarioId);
  const applicant = scenario?.applicant || 'persoana';
  const [requestKind, setRequestKind] = useState(scenario?.kind || 'consum');
  const [includedDocs, setIncludedDocs] = useState({});
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [submitState, setSubmitState] = useState('idle');
  const formRef = useRef(null);
  const requestPdf = scenario?.kind === 'producere'
    ? 'https://rednord.md/files/supply/cerere_producere.pdf'
    : 'https://rednord.md/files/supply/cerere_racordarea.pdf';
  const emailSubject = encodeURIComponent(`Cerere aviz de racordare – ${scenario?.title || ''}`);
  const emailBody = encodeURIComponent(`Bună ziua,\n\nVă transmit cererea pentru ${scenario?.title || 'aviz de racordare'}. Atașez cererea completată și semnată, împreună cu documentele necesare, într-un singur fișier PDF.\n\nCu respect,`);
  const documents = applicant === 'persoana'
    ? [
      { id: 'identity', title: 'Copia actului de identitate', detail: 'Obligatoriu pentru persoane fizice.' },
      { id: 'property', title: 'Dovada dreptului asupra imobilului sau terenului', detail: 'Actul care confirmă dreptul de proprietate sau un alt drept de folosință asupra locului de racordare.' },
      { id: 'authorization', title: 'Procura pe numele reprezentantului', detail: 'Se anexează dacă altă persoană depune cererea în numele solicitantului.', optional: true }
    ]
    : [
      { id: 'registry', title: 'Extrasul din Registrul de Stat al Unităților de Drept', detail: 'Extrasul trebuie să fie eliberat cu cel mult 3 luni înainte de prezentare.' },
      { id: 'property', title: 'Dovada dreptului asupra imobilului', detail: 'Actul care confirmă dreptul de proprietate sau un alt drept de folosință asupra locului de racordare.' },
      { id: 'site-plan', title: 'Schița grafică de amplasare', detail: `Planul amplasării ${requestKind === 'consum' ? 'instalației de utilizare' : 'centralei electrice sau instalației de stocare'} în cadrul bunului imobil.` },
      { id: 'authorization', title: 'Procura pe numele reprezentantului', detail: 'Se anexează dacă altă persoană depune cererea în numele solicitantului.', optional: true }
    ];

  if (!scenarioId) return <main className="page-main permit-page permit-index-page"><div className="container"><nav className="breadcrumbs" aria-label="Navigare"><Link to="/">Acasă</Link><i className="fa-solid fa-angle-right"/><span>Aviz de racordare</span></nav><header className="permit-index-heading"><span className="eyebrow blue">Racordare la rețea</span><h1>Alege situația ta</h1><p>Deschide ghidul potrivit pentru solicitant și tipul racordării. Vei găsi actele necesare, informația despre cerere și formularul dedicat.</p></header><div className="permit-choice-grid">{scenarios.map((item, index) => <Link className="permit-choice-card" to={`/aviz-racordare/${item.id}`} key={item.id}><span className="permit-choice-icon"><i className={`fa-solid ${item.icon}`}/></span><span className="permit-choice-number">0{index + 1}</span><small>{item.type}</small><h2>{item.title}</h2><p>{item.description}</p><span className="permit-choice-link">Deschide ghidul <i className="fa-solid fa-arrow-right"/></span></Link>)}</div></div></main>;
  if (!scenario) return <main className="page-main"><div className="container"><div className="empty-state"><p>Nu am găsit acest tip de racordare.</p><Link to="/aviz-racordare" className="button button-primary">Vezi cele patru situații</Link></div></div></main>;

  function chooseFile(event) {
    const selected = event.target.files?.[0] || null;
    setFileError('');
    if (!selected) { setFile(null); return; }
    if (selected.type !== 'application/pdf' && !selected.name.toLowerCase().endsWith('.pdf')) {
      setFile(null); setFileError('Alege un fișier PDF.'); event.target.value = ''; return;
    }
    if (selected.size > MAX_FILE_SIZE) {
      setFile(null); setFileError('Fișierul trebuie să aibă cel mult 5 MB.'); event.target.value = ''; return;
    }
    setFile(selected);
  }

  function submit(event) {
    event.preventDefault();
    const fields = [...(formRef.current?.querySelectorAll('input, select, textarea') || [])].filter(field => field.type !== 'file' && field.willValidate);
    const invalid = fields.find(field => !field.checkValidity());
    if (invalid) { invalid.reportValidity(); return; }
    if (!file) { setFileError('Atașează dosarul complet într-un singur PDF.'); document.querySelector('.permit-upload-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (documents.some(document => !document.optional && !includedDocs[`${applicant}-${document.id}`])) { setFileError('Bifează fiecare act obligatoriu după ce l-ai inclus în PDF.'); document.querySelector('.permit-documents-list')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    setFileError('');
    const values = new FormData(formRef.current);
    const labels = {
      applicantName: 'Solicitant', idno: 'IDNO', legalAddress: 'Adresa juridică sau domiciliul',
      siteName: 'Locul de consum sau producere', email: 'E-mail', phone: 'Telefon',
      district: 'Raion sau municipiu', cadastralCode: 'Cod cadastral', siteAddress: 'Adresa instalației',
      requestType: 'Tipul solicitării', requestedPower: 'Puterea solicitată (kW)', details: 'Detalii'
    };
    const body = [
      `Solicitare: ${scenario.title}`,
      ...Object.entries(labels).filter(([name]) => values.get(name)).map(([name, label]) => `${label}: ${values.get(name)}`),
      `PDF pregătit pentru atașare: ${file.name}`,
      '',
      'Vă rog să examinați cererea și documentele anexate.'
    ].join('\n');
    const subject = `Cerere aviz de racordare – ${scenario.title}`;
    setSubmitState('draft');
    window.location.href = `mailto:binfo@rednord.md?${new URLSearchParams({ subject, body }).toString()}`;
  }

  if (submitState === 'draft') return <main className="page-main permit-page"><div className="container"><section className="permit-success"><span><i className="fa-solid fa-envelope"/></span><p className="eyebrow blue">Cerere pregătită</p><h1>Verifică mesajul de e-mail.</h1><p>Am pregătit un mesaj către binfo@rednord.md. În aplicația de e-mail, atașează PDF-ul selectat și apasă „Trimite”.</p><button className="button button-primary" type="button" onClick={() => setSubmitState('idle')}>Înapoi la formular</button></section></div></main>;

  return <main className="page-main permit-page">
    <div className="container">
      <nav className="breadcrumbs" aria-label="Navigare"><Link to="/">Acasă</Link><i className="fa-solid fa-angle-right"/><Link to="/aviz-racordare">Aviz de racordare</Link><i className="fa-solid fa-angle-right"/><span>{scenario.title}</span></nav>
      <Link className="permit-back-link" to="/aviz-racordare"><i className="fa-solid fa-arrow-left"/> Înapoi la toate situațiile</Link>
      <section className="permit-hero permit-hero-compact">
        <div className="permit-hero-copy"><div className="permit-hero-title"><span className="eyebrow blue">Racordare la rețea</span><h1>Solicită avizul de racordare.</h1></div></div>
      </section>

      <section className="permit-submission-options" aria-labelledby="submission-options-title">
        <div className="permit-submission-heading"><span className="eyebrow blue">Alege cum depui cererea</span><h2 id="submission-options-title">Online sau prin e-mail</h2></div>
        <div className="permit-submission-grid">
          <article className="permit-submission-card"><span className="permit-submission-icon"><i className="fa-solid fa-pen-to-square"/></span><div><h3>Completează formularul online</h3><p>Completează datele solicitantului și încarcă PDF-ul cu cererea semnată și actele necesare.</p><a className="button button-primary" href="#formular">Mergi la formular <i className="fa-solid fa-arrow-down"/></a><small>La final, se pregătește un e-mail către binfo. Atașează PDF-ul și trimite mesajul.</small></div></article>
          <article className="permit-submission-card"><span className="permit-submission-icon"><i className="fa-solid fa-envelope"/></span><div><h3>Trimite dosarul prin e-mail</h3><p>Descarcă și completează modelul cererii, apoi atașează cererea semnată și actele într-un singur PDF.</p><div className="permit-email-actions"><a className="button button-secondary" href={requestPdf} target="_blank" rel="noopener noreferrer">Descarcă modelul <i className="fa-solid fa-file-pdf"/></a><a className="button button-primary" href={`mailto:binfo@rednord.md?subject=${emailSubject}&body=${emailBody}`}>Scrie către binfo <i className="fa-solid fa-arrow-right"/></a></div><small>Se va deschide aplicația ta de e-mail. Atașează manual PDF-ul înainte să trimiți mesajul către binfo@rednord.md.</small></div></article>
        </div>
      </section>

      <section className="permit-annex-guide permit-detail-guide" id="acte-necesare" aria-labelledby="permit-annex-title">
        <div className="permit-annex-heading"><span className="eyebrow blue">Ghidul tău de racordare</span><h2 id="permit-annex-title">{scenario.title}</h2><p>Acte, condiții și modelul de cerere pentru această situație.</p></div>
        <div className={`permit-scenario-list scenario-page scenario-${scenarioId}`}>
          <details open={scenarioId === "loc-consum-persoana-fizica"} className="permit-scenario scenario-loc-consum-persoana-fizica"><summary><PermitIllustration variant="home"/><span className="permit-scenario-number">01</span><span className="permit-scenario-title"><small>LOC DE CONSUM</small><b>Persoană fizică</b><em>Casă, apartament sau alt spațiu personal</em></span><span className="permit-scenario-open">Ghidul situației tale <i className="fa-solid fa-arrow-down"/></span></summary><div className="permit-scenario-details"><div className="permit-scenario-columns"><section><h3><i className="fa-solid fa-file-lines"/> Actele necesare</h3><ul><li>Copia buletinului de identitate.</li><li>Dovada dreptului de proprietate sau a altui drept de folosință asupra construcției ori bunului imobil unde va fi amplasată instalația.</li><li>Procura pe numele mandatarului, dacă altă persoană depune cererea.</li></ul></section><section><h3><i className="fa-solid fa-list-check"/> Pașii pentru solicitare</h3><ol><li>Completează și semnează modelul de cerere pentru loc de consum.</li><li>Alătură actele de mai sus și pregătește-le într-un singur PDF.</li><li>Depune cererea prin canalul disponibil RED-Nord.</li><li>Confirmarea prin e-mail înseamnă recepționare pentru examinare; după acceptare primești numărul de înregistrare.</li></ol></section></div><div className="permit-scenario-note"><b>Putere și situații speciale</b><p>În cerere indici tensiunea și puterea activă solicitată. Pentru o putere mai mare de 10 kW se completează și rubrica despre puterea existentă și cea suplimentară. Pentru solicitări de 50 kW sau mai mult, lista de anexe indică și calculul puterii. Majorarea puterii este una dintre situațiile prevăzute în formularul pentru loc de consum.</p></div><div className="permit-scenario-footer"><p><b>Termen publicat:</b> 10 zile lucrătoare după acceptarea cererii și atribuirea numărului de înregistrare. <b>Cadrul legal:</b> Legea nr. 164/2025 și Regulamentul ANRE nr. 311/2026.</p></div></div></details>
          <details open={scenarioId === "loc-consum-persoana-juridica"} className="permit-scenario scenario-loc-consum-persoana-juridica"><summary><PermitIllustration variant="business"/><span className="permit-scenario-number">02</span><span className="permit-scenario-title"><small>LOC DE CONSUM</small><b>Persoană juridică</b><em>Companie, instituție sau organizație</em></span><span className="permit-scenario-open">Ghidul situației tale <i className="fa-solid fa-arrow-down"/></span></summary><div className="permit-scenario-details"><div className="permit-scenario-columns"><section><h3><i className="fa-solid fa-file-lines"/> Actele necesare</h3><ul><li>Extrasul din Registrul de Stat al Unităților de Drept, eliberat cu cel mult 3 luni înainte de depunere.</li><li>Dovada dreptului de proprietate sau de folosință asupra imobilului și/sau părților componente.</li><li>Schița grafică a amplasării instalației electrice în bunul imobil.</li><li>Procura, dacă solicitarea este depusă de un reprezentant.</li></ul></section><section><h3><i className="fa-solid fa-list-check"/> Pașii pentru solicitare</h3><ol><li>Completează datele companiei și ale locului de consum în modelul de cerere.</li><li>Semnează cererea electronic și atașează extrasul, actele imobilului și schița.</li><li>Pregătește dosarul într-un singur PDF și depune-l prin canalul disponibil RED-Nord.</li><li>Urmărește răspunsul: confirmarea e-mailului este recepționare pentru examinare, iar înregistrarea vine după acceptare.</li></ol></section></div><div className="permit-scenario-note"><b>Putere și majorare</b><p>Pentru o putere mai mare de 10 kW, formularul de loc de consum cere completarea rubricii cu puterea existentă și cea suplimentară. Pentru solicitări de 50 kW sau mai mult, lista de anexe indică și calculul puterii. Majorarea puterii este o situație prevăzută în formularul pentru loc de consum.</p></div><div className="permit-scenario-footer"><p><b>Termen publicat:</b> 10 zile lucrătoare după acceptarea cererii și atribuirea numărului de înregistrare. <b>Cadrul legal:</b> Legea nr. 164/2025 și Regulamentul ANRE nr. 311/2026. Pentru solicitarea online a persoanei juridice, cererea trebuie semnată electronic.</p></div></div></details>
          <details open={scenarioId === "producere-stocare-persoana-fizica"} className="permit-scenario scenario-producere-stocare-persoana-fizica"><summary><PermitIllustration variant="home-solar"/><span className="permit-scenario-number">03</span><span className="permit-scenario-title"><small>PRODUCERE / STOCARE</small><b>Persoană fizică</b><em>Centrală electrică sau baterie pentru proprietate personală</em></span><span className="permit-scenario-open">Ghidul situației tale <i className="fa-solid fa-arrow-down"/></span></summary><div className="permit-scenario-details"><div className="permit-scenario-columns"><section><h3><i className="fa-solid fa-file-lines"/> Actele necesare</h3><ul><li>Copia buletinului de identitate.</li><li>Dovada dreptului de proprietate sau de folosință asupra imobilului unde va fi amplasată centrala electrică ori instalația de stocare.</li><li>Procura, dacă o altă persoană reprezintă solicitantul.</li><li>Certificatul de urbanism și/sau autorizația de construire, după caz.</li></ul></section><section><h3><i className="fa-solid fa-list-check"/> Pașii pentru solicitare</h3><ol><li>Completează cererea pentru centrală electrică și/sau instalație de stocare.</li><li>Indică tipul sursei, puterea și, dacă este cazul, capacitatea bateriei.</li><li>Semnează cererea, anexează actele și pregătește dosarul PDF.</li><li>După examinare, cererea acceptată primește număr de înregistrare; apoi urmează proiectarea și admiterea în exploatare.</li></ol></section></div><div className="permit-scenario-note"><b>Ce puteri se indică</b><p>Formularul separă puterea contractată, puterea maximă de producere, puterea pentru servicii proprii și capacitatea bateriei (kWh). Pentru o centrală electrică destinată consumului propriu, formularul indică o putere instalată de până la 200 kW, fără depășirea puterii contractate pentru locul de consum.</p></div><div className="permit-scenario-footer"><p><b>Termen publicat:</b> 30 de zile lucrătoare pentru locurile de producere, după acceptarea cererii și atribuirea numărului de înregistrare. <b>Cadrul legal:</b> Legea nr. 164/2025 și Regulamentul ANRE nr. 311/2026.</p></div></div></details>
          <details open={scenarioId === "producere-stocare-persoana-juridica"} className="permit-scenario scenario-producere-stocare-persoana-juridica"><summary><PermitIllustration variant="business-solar"/><span className="permit-scenario-number">04</span><span className="permit-scenario-title"><small>PRODUCERE / STOCARE</small><b>Persoană juridică</b><em>Centrală electrică sau sistem de stocare pentru organizație</em></span><span className="permit-scenario-open">Ghidul situației tale <i className="fa-solid fa-arrow-down"/></span></summary><div className="permit-scenario-details"><div className="permit-scenario-columns"><section><h3><i className="fa-solid fa-file-lines"/> Actele necesare</h3><ul><li>Extrasul din Registrul de Stat al Unităților de Drept, eliberat cu cel mult 3 luni înainte de depunere.</li><li>Dovada dreptului de proprietate sau de folosință asupra imobilului și/sau părților componente.</li><li>Schița grafică a amplasării centralei și/sau a instalației de stocare.</li><li>Procura, dacă depune cererea un mandatar.</li><li>Certificatul de urbanism și/sau autorizația de construire, după caz.</li><li>Acordul scris al proprietarului, dacă solicitantul folosește imobilul în baza unui alt drept decât proprietatea, cu excepțiile prevăzute de regulament.</li></ul></section><section><h3><i className="fa-solid fa-list-check"/> Pașii pentru solicitare</h3><ol><li>Completează formularul pentru centrală electrică și/sau stocare cu datele organizației și ale locului.</li><li>Descrie sursa, puterea contractată, puterea de producere și capacitatea de stocare.</li><li>Semnează electronic, alătură actele și schița, apoi pregătește un singur PDF.</li><li>După acceptarea dosarului primești numărul de înregistrare și continui cu proiectarea și admiterea instalației.</li></ol></section></div><div className="permit-scenario-note"><b>Scenarii pe putere</b><p>Formularul solicită separat puterea contractată, puterea maximă de producere, puterea pentru servicii proprii și capacitatea BESS. Pentru centrale destinate consumului propriu, formularul indică o limită de până la 200 kW și cere să nu fie depășită puterea contractată a locului de consum. Verifică dacă scenariul tău corespunde condițiilor din cererea oficială.</p></div><div className="permit-scenario-footer"><p><b>Termen publicat:</b> 30 de zile lucrătoare pentru locurile de producere, după acceptarea cererii și atribuirea numărului de înregistrare. <b>Cadrul legal:</b> Legea nr. 164/2025 și Regulamentul ANRE nr. 311/2026.</p></div></div></details>
        </div>


      </section>

      <section className="permit-form-shell" id="formular">
        <div className="permit-progress-head"><div><span className="eyebrow blue">Formular complet</span><h2>Aviz de racordare</h2></div><span className="permit-step-count">Completează câmpurile marcate cu *</span></div>

        <form ref={formRef} onSubmit={submit} noValidate>
          <section className="permit-form-step" data-step="0">
            <div className="permit-form-heading"><span>01</span><div><h3>Datele solicitantului</h3><p>Completează datele persoanei sau companiei care solicită racordarea.</p></div></div>
            <input type="hidden" name="applicantType" value={applicant === 'persoana' ? 'persoană fizică' : 'persoană juridică'}/><p className="permit-fixed-selection"><i className={`fa-solid ${scenario.applicant === 'persoana' ? 'fa-user' : 'fa-building'}`}/> Solicitant: <b>{scenario.applicant === 'persoana' ? 'persoană fizică' : 'persoană juridică'}</b></p>
            <div className="permit-fields-grid">
              <label className="permit-field full"><span>{applicant === 'persoana' ? 'Nume și prenume' : 'Denumirea companiei'} <b>*</b></span><input name="applicantName" autoComplete="name" required maxLength="160" placeholder={applicant === 'persoana' ? 'Ex. Maria Popescu' : 'Ex. SRL Exemplu'}/></label>
              {applicant === 'companie' && <label className="permit-field"><span>IDNO <b>*</b></span><input name="idno" inputMode="numeric" required pattern="[0-9]{13}" title="IDNO trebuie să conțină 13 cifre." placeholder="13 cifre"/></label>}
              <label className="permit-field full"><span>Adresa juridică / domiciliul <b>*</b></span><input name="legalAddress" autoComplete="street-address" required maxLength="240" placeholder="Localitate, stradă, număr"/></label>
              <label className="permit-field full"><span>Denumirea locului de consum / producere <b>*</b></span><input name="siteName" required maxLength="160" placeholder="Ex. locuință, spațiu comercial, centrală electrică"/></label>
              <label className="permit-field"><span>E-mail <b>*</b></span><input type="email" name="email" autoComplete="email" required maxLength="254" placeholder="nume@exemplu.md"/></label>
              <label className="permit-field"><span>Telefon de contact <b>*</b></span><input type="tel" name="phone" autoComplete="tel" required maxLength="24" pattern="[+0-9() .-]{7,24}" title="Introdu un număr de telefon valid." placeholder="+373 6xx xx xxx"/></label>
            </div>
          </section>

          <section className="permit-form-step" data-step="1">
            <div className="permit-form-heading"><span>02</span><div><h3>Locul și tipul racordării</h3><p>Indică adresa unde va fi racordată instalația.</p></div></div>
            <div className="permit-fields-grid">
              <label className="permit-field"><span>Raion / municipiu <b>*</b></span><select name="district" required defaultValue=""><option value="" disabled>Alege raionul</option>{districts.map(district => <option key={district}>{district}</option>)}</select></label>
              <label className="permit-field"><span>Cod cadastral</span><input name="cadastralCode" maxLength="40" placeholder="Dacă îl cunoști"/></label>
              <label className="permit-field full"><span>Adresa locului de consum / producere <b>*</b></span><input name="siteAddress" required maxLength="240" placeholder="Localitate, stradă, număr" autoComplete="street-address"/></label>
              <label className="permit-field"><span>Tipul solicitării <b>*</b></span><select name="requestType" required value={requestKind} onChange={event => setRequestKind(event.target.value)}>{scenario.kind === 'consum' ? <option value="consum">Instalație de utilizare (consum)</option> : <><option value="producere">Centrală electrică (producere)</option><option value="stocare">Instalație de stocare</option></>}</select></label>
              <label className="permit-field"><span>Puterea solicitată (kW)</span><input name="requestedPower" type="number" min="0.1" max="100000" step="0.1" placeholder="Ex. 10"/></label>
              <label className="permit-field full"><span>Detalii utile</span><textarea name="details" rows="3" maxLength="1500" placeholder="Adaugă detalii care pot ajuta la examinarea solicitării."/></label>
            </div>
          </section>

          <section className="permit-form-step" data-step="2">
            <div className="permit-form-heading"><span>03</span><div><h3>Documente pentru solicitare</h3><p>Unește cererea completată, semnată și anexele într-un singur fișier PDF.</p></div></div>
            <div className="permit-documents-list"><div className="permit-documents-title"><span className="eyebrow blue">Lista actelor necesare</span><p>Solicitant: <b>{applicant === 'persoana' ? 'persoană fizică' : 'persoană juridică'}</b> · Racordare: <b>{requestKind === 'consum' ? 'loc de consum' : requestKind === 'producere' ? 'loc de producere' : 'instalație de stocare'}</b></p></div>{documents.map(document => <label key={document.id} className={`permit-required-doc ${includedDocs[`${applicant}-${document.id}`] ? 'included' : ''}`}><input type="checkbox" name="includedDocuments" value={document.title} checked={Boolean(includedDocs[`${applicant}-${document.id}`])} onChange={() => setIncludedDocs(current => ({ ...current, [`${applicant}-${document.id}`]: !current[`${applicant}-${document.id}`] }))}/><span className="permit-required-icon"><i className={`fa-solid ${includedDocs[`${applicant}-${document.id}`] ? 'fa-check' : 'fa-file-lines'}`}/></span><span className="permit-required-copy"><b>{document.title}{document.optional && <small className="optional-tag">Dacă este cazul</small>}</b><small>{document.detail}</small></span></label>)}</div>
            <div className="permit-upload-card"><div className="permit-upload-icon"><i className="fa-solid fa-file-arrow-up"/></div><div><b>Atașează dosarul în format PDF <span>*</span></b><p>Un singur fișier PDF, maximum 5 MB. Include formularul cererii completat și semnat, împreună cu actele necesare bifate mai sus.</p><label className="button button-secondary permit-browse">Alege fișier PDF<input type="file" name="applicationPdf" accept="application/pdf,.pdf" onChange={chooseFile}/></label></div></div>
            {file && <div className="permit-file-selected"><i className="fa-solid fa-file-pdf"/><span><b>{file.name}</b><small>{(file.size / (1024 * 1024)).toFixed(2)} MB</small></span><button type="button" aria-label="Elimină fișierul" onClick={() => { setFile(null); const input = formRef.current?.querySelector('input[type="file"]'); if (input) input.value = ''; }}>×</button></div>}
            {fileError && <p className="permit-validation-error" role="alert">{fileError}</p>}
            <div className="permit-doc-note"><i className="fa-solid fa-circle-info"/><p><b>Verifică dosarul înainte de expediere.</b><br/>Cererea nesemnată sau fără setul complet de acte necesare nu va fi procesată. Bifele de mai sus sunt doar o listă de control; actele trebuie să fie incluse efectiv în PDF.</p></div>
          </section>

          <section className="permit-form-step" data-step="3">
            <div className="permit-form-heading"><span>04</span><div><h3>Confirmări</h3><p>Verifică datele completate și confirmă acordurile necesare.</p></div></div>
            <label className="permit-consent"><input type="checkbox" name="dataAccuracy" required/><span>Confirm că datele indicate îmi aparțin, sunt veridice și exacte. <b>*</b></span></label>
            <label className="permit-consent"><input type="checkbox" name="completeDocuments" required/><span>Confirm că PDF-ul conține cererea completată și semnată și toate actele necesare pentru tipul solicitării mele. <b>*</b></span></label>
            <label className="permit-consent"><input type="checkbox" name="privacyConsent" required/><span>Sunt de acord cu prelucrarea datelor transmise pentru examinarea solicitării, conform notei de informare privind protecția datelor. <b>*</b></span></label>
          </section>

          <div className="permit-form-actions"><button type="submit" className="button button-primary">Pregătește e-mailul <i className="fa-solid fa-envelope"/></button></div>
        </form>
      </section>

      <section className="permit-processing"><div className="section-heading"><span className="eyebrow blue">După depunerea unei cereri</span><h2>Ce urmează?</h2><p>Pașii și termenele de mai jos descriu procesarea cererii de către RED-Nord după depunerea printr-un canal oficial.</p></div><div className="permit-processing-grid"><article><span>01</span><h3>Confirmare de recepționare</h3><p>Primești un e-mail că solicitarea a ajuns pentru examinare. Confirmarea nu înseamnă că cererea a fost deja înregistrată.</p></article><article><span>02</span><h3>Verificarea dosarului</h3><p>RED-Nord verifică semnătura și setul de acte. Dacă lipsesc documente, primești motivul respingerii și poți retransmite dosarul completat.</p></article><article><span>03</span><h3>Înregistrarea cererii</h3><p>Dacă dosarul este acceptat, primești numărul de înregistrare al solicitării.</p></article><article><span>04</span><h3>Eliberarea avizului</h3><p>Termenul publicat este de 10 zile lucrătoare pentru un loc de consum și 30 de zile lucrătoare pentru un loc de producere.</p></article></div></section>

      <p className="permit-source-note"><i className="fa-solid fa-circle-info"/><span>Informațiile din acest ghid au fost pregătite pe baza cerințelor publicate de RED-Nord și sunt prezentate aici, pe scurt. Modelul cererii se poate descărca din opțiunea de trimitere prin e-mail.</span></p>
    </div>
  </main>;
}
