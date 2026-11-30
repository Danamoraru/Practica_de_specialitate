import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import useOutages from '../hooks/useOutages.js';
import { getDistricts } from '../services/api.js';

const PAGE_SIZE = 10;
function localDate(value) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function getStatus(item, now = new Date()) {
  const start = new Date(`${item.date}T${item.start}:00`);
  const end = new Date(`${item.date}T${item.end}:00`);
  if (now < start) return { key: 'planned', label: 'Planificat' };
  if (now < end) return { key: 'active', label: 'În desfășurare' };
  return { key: 'done', label: 'Finalizat' };
}

function displayDate(value) {
  return new Intl.DateTimeFormat('ro-RO', { day: 'numeric', month: 'long' }).format(localDate(value));
}

function OutageMap({ outages, districts, selectedDistrict, onSelectDistrict }) {
  const mapNode = React.useRef(null);
  const mapRef = React.useRef(null);

  useEffect(() => {
    if (!mapNode.current) return undefined;
    const map = L.map(mapNode.current, { scrollWheelZoom: false }).setView([47.95, 28.05], 7);
    mapRef.current = map;
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18
    }).addTo(map);
    return () => { map.remove(); mapRef.current = null; };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.eachLayer(layer => { if (layer instanceof L.CircleMarker) map.removeLayer(layer); });
    const counts = outages.reduce((result, item) => {
      result[item.districtKey] = (result[item.districtKey] || 0) + 1;
      return result;
    }, {});
    const markers = districts.map(district => {
      const count = counts[district.key] || 0;
      const selected = selectedDistrict === district.key;
      const marker = L.circleMarker([district.lat, district.lng], {
        radius: selected ? 11 : count ? Math.min(8 + count * 2, 15) : 6,
        color: count ? '#075b9e' : '#5b8db8', weight: selected ? 3 : 2,
        fillColor: count ? '#1685d2' : '#b9d2e7', fillOpacity: count ? 0.88 : 0.72, keyboard: true,
        title: `${district.name}: ${count} ${count === 1 ? 'lucrare' : 'lucrări'}`
      }).addTo(map);
      marker.bindPopup(`<strong>${district.name}</strong><br>${count ? `${count} ${count === 1 ? 'lucrare planificată' : 'lucrări planificate'}` : 'Nicio lucrare publicată'}`);
      marker.on('click', () => onSelectDistrict(district.key));
      return marker;
    });
    if (markers.length > 1) map.fitBounds(L.featureGroup(markers).getBounds().pad(0.18), { maxZoom: 8 });
    else if (markers.length === 1) map.setView(markers[0].getLatLng(), 8);
    else map.setView([47.95, 28.05], 7);
    requestAnimationFrame(() => map.invalidateSize());
  }, [outages, districts, selectedDistrict, onSelectDistrict]);

  const counts = outages.reduce((result, item) => {
    result[item.districtKey] = (result[item.districtKey] || 0) + 1;
    return result;
  }, {});
  return <section className="outage-map-section" aria-labelledby="outage-map-title">
    <div className="outage-map-heading"><div><span className="eyebrow blue">Vedere pe hartă</span><h2 id="outage-map-title">Raioanele din zona RED-Nord</h2><p>Selectează un raion de pe hartă sau din listă pentru a filtra programul. Marcajele arată centrele aproximative ale raioanelor.</p></div></div>
    <div ref={mapNode} className="outage-map" role="region" aria-label="Hartă interactivă a raioanelor cu lucrări planificate" />
    <ul className="outage-map-legend" aria-label="Zone afectate și numărul lucrărilor">
      {districts.map(district => { const count = counts[district.key] || 0; return <li key={district.key}><button type="button" onClick={() => onSelectDistrict(district.key)} aria-pressed={selectedDistrict === district.key} aria-label={`Filtrează lucrările pentru raionul ${district.name}: ${count} ${count === 1 ? 'lucrare' : 'lucrări'}`}><span className={`map-legend-dot${count ? ' has-work' : ''}`} aria-hidden="true"/><b>{district.name}</b><span>{count} {count === 1 ? 'lucrare' : 'lucrări'}</span></button></li>; })}
    </ul>
  </section>;
}

export default function OutagesPage() {
  const { data = [], loading, error } = useOutages();
  const [districts, setDistricts] = useState([]);
  const [outagePdfs, setOutagePdfs] = useState([]);
  const [params, setParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const [selectedBranch, setSelectedBranch] = useState('');
  useEffect(() => { getDistricts().then(setDistricts).catch(() => setDistricts([])); fetch('/api/outage-pdfs', { cache: 'no-store' }).then(response => response.ok ? response.json() : []).then(items => { setOutagePdfs(items); if (items[0]) setSelectedBranch(items[0].districtKey); }).catch(() => setOutagePdfs([])); }, []);
  const selectedDistrict = params.get('raion') || '';
  const selectedMonth = params.get('data') || '';
  const mapDistricts = useMemo(() => districts.map(item => ({ ...item, key: item.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/gi, '') })), [districts]);

  const results = useMemo(() => data
    .filter(item => !selectedDistrict || item.districtKey === selectedDistrict)
    .filter(item => !selectedMonth || item.date.startsWith(selectedMonth))
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start)),
  [data, selectedDistrict, selectedMonth]);
  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = results.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function resetFilters() { setParams({}); setPage(1); }
  const selectMapDistrict = React.useCallback(key => {
    const next = new URLSearchParams(params);
    if (selectedDistrict === key) next.delete('raion'); else next.set('raion', key);
    setParams(next);
    setPage(1);
  }, [params, selectedDistrict, setParams]);
  const pdfBranches = [...new Map(outagePdfs.map(pdf => [pdf.districtKey, { key: pdf.districtKey, name: pdf.district }])).values()];
  const branches = mapDistricts.map(district => ({ key: district.key, name: district.name, hasPdf: pdfBranches.some(branch => branch.key === district.key) }));
  const selectedPdf = outagePdfs.find(pdf => pdf.districtKey === selectedBranch);

  return <main id="main-content" className="page-main"><div className="container">
    <div className="outage-page-hero"><div className="page-heading"><span className="eyebrow blue">Planifică-ți ziua</span><h1>Întreruperi programate</h1><p>Consultă programul oficial al lucrărilor planificate pentru filiala ta.</p></div><span className="outage-hero-art" aria-hidden="true"><i className="fa-solid fa-calendar-days"/></span></div>

    <section className="unplanned-outage-panel" aria-labelledby="unplanned-outage-title">
      <span className="unplanned-outage-icon" aria-hidden="true"><i className="fa-solid fa-triangle-exclamation"/></span>
      <div className="unplanned-outage-copy">
        <span className="eyebrow">Avarii și întreruperi neprogramate</span>
        <h2 id="unplanned-outage-title">Ai observat o avarie sau ai rămas fără energie?</h2>
        <p>Prototipul nu afișează în timp real avariile și starea remedierii. Pentru a anunța o problemă, contactează serviciul de deservire a consumatorilor.</p>
      </div>
      <a className="button button-emergency" href="tel:+37323124201" aria-label="Sună serviciul de deservire la numărul plus 373 231 2 42 01">
        <i className="fa-solid fa-phone" aria-hidden="true"/> Sună la (+373) 231 2-42-01
      </a>
    </section>

    <section className="official-program-download outage-archive outage-archive-top" aria-labelledby="official-program-title"><div className="official-program-copy"><span className="service-icon"><i className="fa-solid fa-file-pdf"/></span><div><span className="eyebrow blue">{selectedPdf ? `Program · ${selectedPdf.period}` : 'Program pe filiale'}</span><h2 id="official-program-title">Programul complet pe filiale</h2><p>Alege filiala pentru a deschide programul oficial în format PDF.</p></div></div><label className="official-program-select"><span>Filiala</span><select value={selectedBranch} onChange={event => setSelectedBranch(event.target.value)}><option value="">Alege filiala</option>{branches.map(branch => <option key={branch.key} value={branch.key}>{branch.name}{branch.hasPdf ? '' : ' · PDF indisponibil'}</option>)}</select></label>{selectedPdf ? <a className="button button-primary official-program-button" href={selectedPdf.url} target="_blank" rel="noopener noreferrer">Deschide programul PDF <i className="fa-solid fa-arrow-up-right-from-square"/></a> : <p className="official-program-unavailable">{selectedBranch ? 'Pentru filiala selectată nu este încărcat un PDF.' : 'Selectează o filială.'}</p>}</section>

    {!loading && !error && <OutageMap outages={results} districts={mapDistricts} selectedDistrict={selectedDistrict} onSelectDistrict={selectMapDistrict} />}

    {loading ? <div className="outage-list" aria-label="Se încarcă întreruperile" aria-busy="true"><div className="skeleton"/><div className="skeleton"/><div className="skeleton"/></div>
      : error ? <div className="inline-error" role="alert">{error}</div>
      : <>
        {results.length > 0 && <p className="results-count" aria-live="polite" aria-atomic="true">Afișăm {Math.min(PAGE_SIZE, results.length - (currentPage - 1) * PAGE_SIZE)} din {results.length} lucrări · sortate după dată și oră</p>}
        {visible.length ? <div className="outage-list">{visible.map(item => { const status = getStatus(item); return <article className="outage-card" key={item.id}>
          <div className="outage-date"><b>{localDate(item.date).getDate()}</b><span>{new Intl.DateTimeFormat('ro-RO', { month: 'short' }).format(localDate(item.date))}</span><small>{new Intl.DateTimeFormat('ro-RO', { weekday: 'short' }).format(localDate(item.date))}</small></div>
          <div className="outage-info"><div className="outage-title-row"><h2>{item.locality}</h2><span className={`status status-${status.key}`}>{status.label}</span></div><div className="outage-detail-row"><span><i className="fa-solid fa-location-dot"/> {item.district}</span>{item.sourceOffice && <span><i className="fa-regular fa-building"/> {item.sourceOffice}</span>}</div><div className="outage-work"><i className="fa-solid fa-screwdriver-wrench"/><span><small>Lucrare planificată</small><b>{item.work}</b></span></div></div>
          <div className="outage-time"><small>Interval programat</small><strong>{item.start}<span>–</span>{item.end}</strong><span className="outage-time-caption">deconectare · reconectare estimată</span></div>
        </article>; })}</div> : <div className="empty-state"><i className="fa-solid fa-calendar-check"/><p>Nu există întreruperi publicate momentan. Programul se actualizează după încărcarea documentelor oficiale.</p>{(selectedDistrict || selectedMonth) && <button className="button button-secondary" type="button" onClick={resetFilters}>Șterge filtrele</button>}</div>}
        {pageCount > 1 && <nav className="pagination" aria-label="Paginarea lucrărilor"><button type="button" aria-label="Pagina anterioară" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}><i className="fa-solid fa-chevron-left"/></button><span>Pagina {currentPage} din {pageCount}</span><button type="button" aria-label="Pagina următoare" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}><i className="fa-solid fa-chevron-right"/></button></nav>}
      </>}


    <div className="outage-help-grid"><article><span className="service-icon"><i className="fa-solid fa-envelope"/></span><h2>Vrei notificări înainte de lucrări?</h2><p>RED-Nord oferă notificări prin e-mail pentru întreruperile planificate.</p><Link to="/contact" className="text-link">Contactează grupul de deservire <i className="fa-solid fa-arrow-right"/></Link></article><article><span className="service-icon orange"><i className="fa-solid fa-phone"/></span><h2>Lipsa energiei sau avarie?</h2><p>Grupul de deservire a consumatorilor răspunde non-stop.</p><a className="phone-link" href="tel:+37323124201">(+373) 231 2-42-01</a><Link to="/contact" className="text-link">Vezi toate contactele <i className="fa-solid fa-arrow-right"/></Link></article></div>
  </div></main>;
}
