import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const branches = [['Balti','Bălți'],['Briceni','Briceni'],['Donduseni','Dondușeni'],['Drochia','Drochia'],['Edinet','Edineț'],['Falesti','Fălești'],['Floresti','Florești'],['Glodeni','Glodeni'],['Ocnita','Ocnița'],['Rezina','Rezina'],['Riscani','Rîșcani'],['Singerei','Sîngerei'],['Soroca','Soroca'],['Soldanesti','Șoldănești'],['Ungheni','Ungheni']];

function fileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
    reader.onerror = () => reject(new Error('PDF-ul nu a putut fi citit.'));
    reader.readAsDataURL(file);
  });
}

function periodFromFilename(filename) {
  const match = filename.match(/(\d{1,2})[.-](\d{1,2})[.-](\d{4})\s*[-–]\s*(\d{1,2})[.-](\d{1,2})[.-](\d{4})/);
  if (!match) return '';
  const first = new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1]));
  const last = new Date(Number(match[6]), Number(match[5]) - 1, Number(match[4]));
  return `${first.toLocaleDateString('ro-RO',{day:'numeric'})}–${last.toLocaleDateString('ro-RO',{day:'numeric',month:'long',year:'numeric'})}`;
}

export default function AdminOutagesPage() {
  const [apiReady, setApiReady] = useState(false);
  const [uploadEnabled, setUploadEnabled] = useState(false);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [adminKey, setAdminKey] = useState('');
  const [pdfs, setPdfs] = useState([]);
  const [pdfFile, setPdfFile] = useState(null);
  const [districtKey, setDistrictKey] = useState('Balti');
  const [period, setPeriod] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });
  const [saving, setSaving] = useState(false);
  const [outages, setOutages] = useState([]);
  const [outagesLoading, setOutagesLoading] = useState(true);
  const [outagesSaving, setOutagesSaving] = useState(false);
  const [outagesStatus, setOutagesStatus] = useState('');
  const [maneuvers, setManeuvers] = useState([]);
  const [maneuversLoading, setManeuversLoading] = useState(true);
  const [maneuversSaving, setManeuversSaving] = useState(false);
  const [maneuversStatus, setManeuversStatus] = useState('');
  const [reports, setReports] = useState(null);
  const [forwardedReports, setForwardedReports] = useState({});
  const [reportsMessage, setReportsMessage] = useState('');
  const [reportsLoading, setReportsLoading] = useState(false);

  useEffect(() => {
    Promise.all([fetch('/api/health', { cache: 'no-store' }).then(response => response.json()), fetch('/api/outages/meta', { cache: 'no-store' }).then(response => response.json()), fetch('/api/outage-pdfs', { cache: 'no-store' }).then(response => response.json()), fetch('/api/outages', { cache: 'no-store' }).then(response => response.json()), fetch('/api/maneuvers', { cache: 'no-store' }).then(response => response.json())])
      .then(([health, meta, storedPdfs, outageRows, maneuverRows]) => { setApiReady(Boolean(health.ok)); setUploadEnabled(Boolean(health.adminUploadEnabled)); setUpdatedAt(meta.updatedAt || storedPdfs[0]?.uploadedAt || null); setPdfs(storedPdfs); setOutages(outageRows); setManeuvers(maneuverRows); })
      .catch(() => { setStatus({ type: 'error', message: 'Backendul nu răspunde. Pornește proiectul cu npm run dev.' }); setOutages([]); })
      .finally(() => { setOutagesLoading(false); setManeuversLoading(false); });
  }, []);

  function updateOutage(id, field, value) {
    setOutages(current => current.map(item => item.id === id ? { ...item, [field]: value } : item));
  }

  function addOutage() {
    const id = Date.now();
    setOutages(current => [{ id, district: 'Bălți', districtKey: 'Balti', date: new Date().toISOString().slice(0, 10), start: '08:30', end: '16:30', locality: '', work: '', sourceOffice: 'Oficiul municipal Bălți' }, ...current]);
  }

  async function saveOutages() {
    if (!adminKey) { setOutagesStatus('Introdu cheia de administrare pentru a salva modificările.'); return; }
    setOutagesSaving(true); setOutagesStatus('');
    try {
      const response = await fetch('/api/admin/outages', { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminKey}` }, body: JSON.stringify({ outages }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Lista nu a putut fi salvată.');
      setUpdatedAt(result.updatedAt);
      setOutagesStatus(`Modificările au fost salvate. Pe site sunt acum ${result.count} lucrări.`);
    } catch (error) { setOutagesStatus(error.message || 'Lista nu a putut fi salvată.'); }
    finally { setOutagesSaving(false); }
  }

  function updateManeuver(id, field, value) {
    setManeuvers(current => current.map(item => item.id === id ? { ...item, [field]: value } : item));
  }

  function addManeuver() {
    const id = Date.now();
    setManeuvers(current => [{ id, district: 'Bălți', districtKey: 'Balti', date: new Date().toISOString().slice(0, 10), start: '01:00', end: '05:00', durationMinutes: 30, locality: '', details: '' }, ...current]);
  }

  async function saveManeuvers() {
    if (!adminKey) { setManeuversStatus('Introdu cheia de administrare pentru a salva anunțurile.'); return; }
    setManeuversSaving(true); setManeuversStatus('');
    try {
      const response = await fetch('/api/admin/maneuvers', { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminKey}` }, body: JSON.stringify({ maneuvers }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Anunțurile nu au putut fi salvate.');
      setUpdatedAt(result.updatedAt);
      setManeuversStatus(`Anunțurile au fost salvate. Pe site sunt acum ${result.count}.`);
    } catch (error) { setManeuversStatus(error.message || 'Anunțurile nu au putut fi salvate.'); }
    finally { setManeuversSaving(false); }
  }

  function choosePdf(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setStatus({ type: '', message: '' });
    if (file.type !== 'application/pdf' || !file.name.toLowerCase().endsWith('.pdf')) { setPdfFile(null); setStatus({ type: 'error', message: 'Alege un document PDF.' }); return; }
    if (file.size > 8 * 1024 * 1024) { setPdfFile(null); setStatus({ type: 'error', message: 'PDF-ul trebuie să aibă maximum 8 MB.' }); return; }
    setPdfFile(file);
    setPeriod(periodFromFilename(file.name));
  }

  async function upload(event) {
    event.preventDefault();
    if (!adminKey || !pdfFile || !period) return;
    const form = event.currentTarget;
    setSaving(true);
    setStatus({ type: '', message: '' });
    try {
      const response = await fetch('/api/admin/outage-pdfs', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminKey}` },
        body: JSON.stringify({ district: branches.find(([key]) => key === districtKey)?.[1] || districtKey, districtKey, period, fileName: pdfFile.name, dataBase64: await fileAsBase64(pdfFile) })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'PDF-ul nu a putut fi încărcat.');
      const latest = await fetch('/api/outage-pdfs', { cache: 'no-store' }).then(item => item.json());
      setPdfs(latest); setUpdatedAt(result.pdf.uploadedAt); setPdfFile(null); setPeriod(''); form.reset();
      setStatus({ type: 'success', message: 'PDF-ul a fost salvat și este disponibil pe pagina întreruperilor.' });
    } catch (error) {
      setStatus({ type: 'error', message: error.message || 'PDF-ul nu a putut fi încărcat.' });
    } finally { setSaving(false); }
  }

  async function loadReports() {
    if (!adminKey) { setReportsMessage('Introdu cheia de administrare pentru a consulta sesizările.'); return; }
    setReportsLoading(true);
    setReportsMessage('');
    try {
      const response = await fetch('/api/admin/reports', { headers: { Authorization: `Bearer ${adminKey}` }, cache: 'no-store' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Sesizările nu au putut fi încărcate.');
      setReports(result);
      setReportsMessage(result.length ? '' : 'Nu există sesizări înregistrate.');
    } catch (error) {
      setReports(null);
      setReportsMessage(error.message || 'Sesizările nu au putut fi încărcate.');
    } finally { setReportsLoading(false); }
  }

  return <main id="main-content" className="page-main admin-page"><div className="container">
    <nav className="breadcrumbs" aria-label="Navigare"><Link to="/">Acasă</Link><i className="fa-solid fa-angle-right"/><span>Administrare date</span></nav>
    <header className="admin-heading"><h1>Panou de administrare</h1><p>Gestionează programele de întreruperi, anunțurile de manevră și sesizările consumatorilor.</p></header>
    <section className="admin-status-grid" aria-label="Starea backendului"><div><span>Backend</span><b className={apiReady ? 'admin-online' : 'admin-offline'}>{apiReady ? 'Conectat' : 'Neconectat'}</b></div><div><span>Încărcări protejate</span><b className={uploadEnabled ? 'admin-online' : 'admin-offline'}>{uploadEnabled ? 'Configurate' : 'Necesită cheia din .env'}</b></div><div><span>Ultima actualizare</span><b>{updatedAt ? new Date(updatedAt).toLocaleString('ro-RO') : 'Nu este înregistrată'}</b></div></section>
    <section className="admin-key-access" aria-label="Acces administrativ"><label htmlFor="admin-access-key">Cheia de administrare</label><input id="admin-access-key" type="password" value={adminKey} onChange={event => setAdminKey(event.target.value)} autoComplete="off" placeholder="Introdu cheia configurată în .env"/><small>Caracterele tastate apar mascate. Cheia este folosită pentru toate acțiunile administrative din această pagină.</small></section>
    <section className="admin-upload-card" aria-labelledby="admin-upload-title"><h2 id="admin-upload-title">Încarcă PDF-ul programului</h2><p>Alege filiala și perioada, apoi selectează documentul oficial.</p>
      <form onSubmit={upload} className="admin-upload-form">
        <label className="admin-key-field"><span>Filiala</span><select value={districtKey} onChange={event => setDistrictKey(event.target.value)}>{branches.map(([key,name]) => <option key={key} value={key}>{name}</option>)}</select></label>
        <label className="admin-key-field"><span>Perioada afișată</span><input value={period} onChange={event => setPeriod(event.target.value)} placeholder="Ex.: 23–29 noiembrie 2026" required /></label>
        <label className="admin-file-field"><span>Document PDF · maximum 8 MB</span><input type="file" accept="application/pdf,.pdf" onChange={choosePdf} required />{pdfFile && <small>{pdfFile.name}</small>}</label>
        {status.message && <p className={`admin-message admin-message-${status.type}`} role={status.type === 'error' ? 'alert' : 'status'}>{status.message}</p>}
        <button className="button button-primary" type="submit" disabled={!apiReady || !uploadEnabled || !adminKey || !pdfFile || !period || saving}>{saving ? 'Se încarcă…' : 'Încarcă PDF-ul'} <i className="fa-solid fa-cloud-arrow-up" aria-hidden="true"/></button>
      </form>
      {pdfs.length > 0 && <div className="admin-pdf-list"><h3>PDF-uri încărcate</h3>{pdfs.map(pdf => <p key={pdf.id}><b>{pdf.district}</b> · {pdf.period} · <a href={pdf.url} target="_blank" rel="noreferrer">Deschide PDF-ul</a></p>)}</div>}
    </section>
    <aside className="admin-security-note"><i className="fa-solid fa-lock" aria-hidden="true"/><p>PDF-ul și informațiile despre filială și perioadă se salvează în backend. Cheia nu se salvează în browser.</p></aside>
    <section className="admin-upload-card admin-outages-editor" aria-labelledby="admin-outages-title"><h2 id="admin-outages-title">Lucrări afișate în lista site-ului</h2><p>Modifică datele unei lucrări sau adaugă una nouă. Apoi apasă „Salvează modificările”.</p><button className="button button-secondary" type="button" onClick={addOutage}><i className="fa-solid fa-plus" aria-hidden="true"/> Adaugă o lucrare</button>
      {outagesLoading ? <p>Se încarcă lucrările…</p> : outages.length ? <div className="admin-outage-editor-list">{outages.map(item => <details className="admin-outage-editor-item" key={item.id}><summary><b>{item.locality || 'Lucrare nouă'}</b><span>{item.district} · {item.date}</span></summary><div className="admin-outage-fields">
        <label>Raion<select value={item.districtKey} onChange={event => { const branch = branches.find(([key]) => key === event.target.value); updateOutage(item.id, 'districtKey', event.target.value); updateOutage(item.id, 'district', branch?.[1] || event.target.value); }} required>{branches.map(([key,name]) => <option key={key} value={key}>{name}</option>)}</select></label>
        <label>Data<input type="date" value={item.date} onChange={event => updateOutage(item.id, 'date', event.target.value)} required /></label>
        <label>De la<input type="time" value={item.start} onChange={event => updateOutage(item.id, 'start', event.target.value)} required /></label>
        <label>Până la<input type="time" value={item.end} onChange={event => updateOutage(item.id, 'end', event.target.value)} required /></label>
        <label className="admin-outage-field-wide">Localitate / adresă<input value={item.locality} onChange={event => updateOutage(item.id, 'locality', event.target.value)} required /></label>
        <label className="admin-outage-field-wide">Lucrare<input value={item.work} onChange={event => updateOutage(item.id, 'work', event.target.value)} required /></label>
        <label className="admin-outage-field-wide">Oficiu teritorial<input value={item.sourceOffice || ''} onChange={event => updateOutage(item.id, 'sourceOffice', event.target.value)} /></label>
        <button className="admin-outage-delete" type="button" onClick={() => setOutages(current => current.filter(row => row.id !== item.id))}><i className="fa-solid fa-trash" aria-hidden="true"/> Șterge lucrarea</button>
      </div></details>)}</div> : <p>Nu există lucrări în listă.</p>}
      {outagesStatus && <p className="admin-message admin-message-info" role="status">{outagesStatus}</p>}
      <button className="button button-primary" type="button" onClick={saveOutages} disabled={!apiReady || !uploadEnabled || outagesLoading || outagesSaving}>{outagesSaving ? 'Se salvează…' : 'Salvează modificările'} <i className="fa-solid fa-floppy-disk" aria-hidden="true"/></button>
    </section>
    <section className="admin-upload-card admin-maneuvers-editor" aria-labelledby="admin-maneuvers-title"><h2 id="admin-maneuvers-title">Întreruperi de manevră</h2><p>Adaugă anunțuri care vor apărea pe pagina publică. Intervalul anunțat trebuie să fie între 01:00 și 05:00, iar durata estimată nu poate depăși 30 de minute.</p><button className="button button-secondary" type="button" onClick={addManeuver}><i className="fa-solid fa-plus" aria-hidden="true"/> Adaugă anunț</button>
      {maneuversLoading ? <p>Se încarcă anunțurile…</p> : maneuvers.length ? <div className="admin-outage-editor-list">{maneuvers.map(item => <details className="admin-outage-editor-item" key={item.id}><summary><b>{item.district} · {item.date}</b><span>{item.start}–{item.end}</span></summary><div className="admin-outage-fields">
        <label>Raion<select value={item.districtKey} onChange={event => { const branch = branches.find(([key]) => key === event.target.value); updateManeuver(item.id, 'districtKey', event.target.value); updateManeuver(item.id, 'district', branch?.[1] || event.target.value); }} required>{branches.map(([key,name]) => <option key={key} value={key}>{name}</option>)}</select></label>
        <label>Data<input type="date" value={item.date} onChange={event => updateManeuver(item.id, 'date', event.target.value)} required /></label>
        <label>De la<input type="time" min="01:00" max="04:59" value={item.start} onChange={event => updateManeuver(item.id, 'start', event.target.value)} required /></label>
        <label>Până la<input type="time" min="01:01" max="05:00" value={item.end} onChange={event => updateManeuver(item.id, 'end', event.target.value)} required /></label>
        <label>Durata maximă (minute)<input type="number" min="1" max="30" value={item.durationMinutes} onChange={event => updateManeuver(item.id, 'durationMinutes', Number(event.target.value))} required /></label>
        <label className="admin-outage-field-wide">Localități și străzi afectate<textarea rows="4" value={item.locality} onChange={event => updateManeuver(item.id, 'locality', event.target.value)} placeholder="Scrie localitățile, apoi adresele/străzile" required /></label>
        <label className="admin-outage-field-wide">Detalii suplimentare<textarea rows="2" value={item.details || ''} onChange={event => updateManeuver(item.id, 'details', event.target.value)} /></label>
        <button className="admin-outage-delete" type="button" onClick={() => setManeuvers(current => current.filter(row => row.id !== item.id))}><i className="fa-solid fa-trash" aria-hidden="true"/> Șterge anunțul</button>
      </div></details>)}</div> : <p>Nu există anunțuri de manevră salvate.</p>}
      {maneuversStatus && <p className="admin-message admin-message-info" role="status">{maneuversStatus}</p>}
      <button className="button button-primary" type="button" onClick={saveManeuvers} disabled={!apiReady || !uploadEnabled || maneuversLoading || maneuversSaving}>{maneuversSaving ? 'Se salvează…' : 'Salvează anunțurile'} <i className="fa-solid fa-floppy-disk" aria-hidden="true"/></button>
    </section>
    <section className="admin-upload-card admin-reports-section" aria-labelledby="admin-reports-title"><h2 id="admin-reports-title">Sesizări de deranjament</h2><p>Sesizările completate pe pagina Contacte se salvează local în backend.</p><label className="admin-reports-key"><span>Cheia de administrare</span><input type="password" value={adminKey} onChange={event => setAdminKey(event.target.value)} autoComplete="off" placeholder="Introdu cheia din .env" /></label><button type="button" className="button button-secondary" onClick={loadReports} disabled={reportsLoading || !apiReady}>{reportsLoading ? 'Se încarcă…' : 'Încarcă sesizările'} <i className="fa-solid fa-inbox" aria-hidden="true"/></button>{reportsMessage && <p className="admin-message admin-message-info" role="status">{reportsMessage}</p>}{reports?.length > 0 && <div className="admin-report-list">{reports.map(report => <article className="admin-report-item" key={report.id}><header><b>{report.faultType} · {report.district}</b><time dateTime={report.submittedAt}>{new Date(report.submittedAt).toLocaleString('ro-RO')}</time></header><dl><div><dt>Nume</dt><dd>{report.fullName}</dd></div><div><dt>Adresă</dt><dd>{report.address}</dd></div><div><dt>Telefon</dt><dd>{report.phone}</dd></div><div><dt>E-mail</dt><dd>{report.email}</dd></div>{report.contractNumber && <div><dt>Contract</dt><dd>{report.contractNumber}</dd></div>}<div><dt>Detalii</dt><dd>{report.details}</dd></div></dl><footer className="admin-report-actions">{forwardedReports[report.id] ? <p className="admin-forwarded-note" role="status"><i className="fa-solid fa-circle-check" aria-hidden="true"/> Marcată ca transmisă la dispecerat (simulare).</p> : <button className="button button-primary" type="button" onClick={() => setForwardedReports(current => ({ ...current, [report.id]: true }))}><i className="fa-solid fa-paper-plane" aria-hidden="true"/> Transmite la dispecerat</button>}</footer></article>)}</div>}</section>
  </div></main>;
}
