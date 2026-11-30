import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';

const menuGroups = [
  { id: 'about', title: 'Despre noi', items: [
    { to: '/despre', label: 'Despre RED-Nord' },
    { to: '/cariere', label: 'Funcții vacante' }
  ] },
  { id: 'transparency', title: 'Transparență', items: [
    { to: '/tarife', label: 'Tarife și servicii' },
    { to: '/distributie', label: 'Distribuția energiei electrice' }
  ] },
  { id: 'consumers', title: 'Pentru consumatori', items: [
    { to: '/servicii', label: 'Toate serviciile' },
    { to: '/intreruperi', label: 'Întreruperi programate' },
    { to: '/intreruperi-manevra', label: 'Întreruperi de manevră' },
    { to: '/aviz-racordare', label: 'Aviz de racordare' },
    { to: '/acte-delimitare', label: 'Acte și formulare' },
    { to: '/notificari', label: 'Notificări despre lucrări' },
    { to: '/contact', label: 'Comunică un deranjament' }
  ] },
  { id: 'procurement', title: 'Achiziții', items: [
    { href: 'https://ftp.rednord.md/achizitii', label: 'Achiziții curente' },
    { href: 'https://rednord.md/plan-de-achizitii-anual', label: 'Planul anual de achiziții' },
    { href: 'https://rednord.md/contracte-atribuite', label: 'Contracte atribuite' },
    { href: 'https://rednord.md/regulament-de-achizitie', label: 'Regulamente de achiziții' }
  ] },
  { id: 'press', title: 'Centrul de presă', items: [
    { to: '/anunturi', label: 'Anunțuri și noutăți' }
  ] },
  { id: 'contacts', title: 'Contacte', items: [
    { to: '/contact', label: 'Contacte și oficii' }
  ] }
];

export default function Navbar({ dark, onTheme }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState('');
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState('');
  const navRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu('');
  }, [location.pathname]);

  useEffect(() => {
    const closeOutside = event => {
      if (!navRef.current?.contains(event.target)) setOpenMenu('');
    };
    const closeEscape = event => {
      if (event.key === 'Escape') {
        setOpenMenu('');
        setMobileOpen(false);
      }
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeEscape);
    };
  }, []);

  function submit(event) {
    event.preventDefault();
    navigate(`/?q=${encodeURIComponent(query)}`);
    setSearch(false);
    setMobileOpen(false);
  }

  const closeMenus = () => {
    setOpenMenu('');
    setMobileOpen(false);
  };

  return <header className="site-header">
    <div className="header-inner main-header" ref={navRef}>
      <NavLink to="/" className="brand" onClick={closeMenus} aria-label="RED-Nord — pagina principală">
        <img src="/images/logo-mark.png" alt=""/><span><b>RED-NORD</b><small>ENERGIA REȚELEI INTELIGENTE</small></span>
      </NavLink>
      <button className={`mobile-toggle icon-button ${mobileOpen ? 'is-open' : ''}`} aria-label={mobileOpen ? 'Închide meniul' : 'Deschide meniul'} aria-expanded={mobileOpen} aria-controls="primary-navigation" onClick={() => setMobileOpen(value => !value)}>
        <i className={`fa-solid ${mobileOpen ? 'fa-xmark' : 'fa-bars'}`}/>
      </button>
      <nav id="primary-navigation" className={`main-nav ${mobileOpen ? 'is-open' : ''}`} aria-label="Navigare principală">
        <NavLink to="/" end onClick={closeMenus} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Acasă</NavLink>
        {menuGroups.map(group => {
          const isOpen = openMenu === group.id;
          const menuId = `menu-${group.id}`;
          return <div key={group.id} className={`nav-dropdown ${isOpen ? 'is-open' : ''}`} onMouseEnter={() => { if (window.matchMedia('(hover: hover) and (min-width: 1201px)').matches) setOpenMenu(group.id); }} onMouseLeave={() => { if (window.matchMedia('(hover: hover) and (min-width: 1201px)').matches) setOpenMenu(''); }}>
            <button className="nav-link nav-dropdown-trigger" type="button" aria-expanded={isOpen} aria-haspopup="true" aria-controls={menuId} onClick={() => {
              const desktopHover = window.matchMedia('(hover: hover) and (min-width: 1201px)').matches;
              setOpenMenu(current => current === group.id && !desktopHover ? '' : group.id);
            }}>
              {group.title}<i className="fa-solid fa-chevron-down" aria-hidden="true"/>
            </button>
            {isOpen && <div className="nav-dropdown-menu" id={menuId} role="menu">
              {group.items.map((item, index) => item.href
                ? <a key={`${item.label}-${index}`} href={item.href} target="_blank" rel="noopener noreferrer" role="menuitem" className="nav-dropdown-link" onClick={closeMenus}>{item.label}<i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"/></a>
                : <NavLink key={`${item.label}-${index}`} to={item.to} role="menuitem" className={({ isActive }) => isActive ? 'nav-dropdown-link active' : 'nav-dropdown-link'} onClick={closeMenus}>{item.label}</NavLink>)}
            </div>}
          </div>;
        })}
        <button className="icon-button nav-tool" aria-label="Căutare" onClick={() => setSearch(value => !value)}><i className="fa-solid fa-magnifying-glass"/></button>
        <button className="icon-button nav-tool" aria-label={dark ? 'Activează tema luminoasă' : 'Activează tema întunecată'} onClick={onTheme}><i className={`fa-solid ${dark ? 'fa-sun' : 'fa-moon'}`}/></button>
      </nav>
      {search && <form className="search-popover" onSubmit={submit}><label htmlFor="site-search">Caută servicii și informații</label><div><input id="site-search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Ex. racordare, contoare" autoFocus/><button className="button button-primary">Caută</button></div></form>}
    </div>
  </header>;
}

Navbar.propTypes = { dark: PropTypes.bool.isRequired, onTheme: PropTypes.func.isRequired };
