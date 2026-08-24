import { useState } from "react";

interface TopNavbarProps {
  coupleNames: string;
  activeSection: string;
  setActiveSection: (section: string) => void;
  onCreateAlbum?: () => void;
}

export function TopNavbar({
  coupleNames,
  activeSection,
  setActiveSection,
}: TopNavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNav = (section: string) => {
    setActiveSection(section);
    setMenuOpen(false);
  };

  const navLinks = [
    { id: "home",     label: "Beranda"      },
    { id: "albums",   label: "Album Foto"   },
    { id: "timeline", label: "Galeri Kami"  },
  ];

  return (
    <>
      <nav className="navbar">
        <div className="navbar-container">

          {/* Brand */}
          <a href="#home" className="navbar-brand font-display" onClick={() => handleNav("home")}>
            <span className="navbar-brand-text">{coupleNames}</span>
          </a>

          {/* Desktop nav links */}
          <div className="navbar-links navbar-desktop">
            {navLinks.map((link) => (
              <button
                key={link.id}
                className={`navbar-link ${activeSection === link.id ? "active" : ""}`}
                onClick={() => handleNav(link.id)}
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Hamburger — visible on mobile only */}
          <button
            className={`navbar-hamburger ${menuOpen ? "is-open" : ""}`}
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            <span className="hamburger-line" />
            <span className="hamburger-line" />
            <span className="hamburger-line" />
          </button>

        </div>
      </nav>

      {/* Mobile dropdown drawer */}
      <div className={`navbar-mobile-drawer ${menuOpen ? "drawer-open" : ""}`}>
        {navLinks.map((link) => (
          <button
            key={link.id}
            className={`navbar-mobile-link ${activeSection === link.id ? "active" : ""}`}
            onClick={() => handleNav(link.id)}
          >
            {link.label}
          </button>
        ))}
      </div>

      {/* Backdrop */}
      {menuOpen && (
        <div
          style={{ position: "fixed", inset: 0, zIndex: 98, background: "rgba(0,0,0,.2)" }}
          onClick={() => setMenuOpen(false)}
        />
      )}
    </>
  );
}