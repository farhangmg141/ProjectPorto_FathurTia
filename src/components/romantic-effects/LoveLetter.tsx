import { useState } from 'react';

interface LoveLetterProps {
  names: string;
}

export function LoveLetter({ names }: LoveLetterProps) {
  const [isOpen, setIsOpen] = useState(false);

  const sectionStyle: React.CSSProperties = {
    width: '100%',
    maxWidth: '900px',
    margin: '0 auto',
    padding: '80px 24px 90px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
  };

  return (
    <section style={sectionStyle}>
      {/* Header */}
      <span style={{
        display: 'inline-block',
        background: '#67E8F9', color: '#000',
        fontWeight: 800, fontSize: '11px',
        textTransform: 'uppercase', letterSpacing: '0.1em',
        padding: '8px 20px', borderRadius: '12px',
        border: '3px solid #000', boxShadow: '4px 4px 0px #000',
        marginBottom: '18px',
      }}>
        PESAN DARI HATI
      </span>

      <h2 style={{
        fontWeight: 900, color: '#000',
        fontSize: 'clamp(1.9rem, 5vw, 3rem)',
        letterSpacing: '-0.02em', lineHeight: 1.2,
        marginBottom: '40px',
        textAlign: 'center',
      }}>
        Surat Cinta Untuk Kita
      </h2>

      {/* Card wrapper — always centered */}
      <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
        {!isOpen ? (
          // Envelope card
          <div
            onClick={() => setIsOpen(true)}
            style={{
              width: '100%', maxWidth: '560px',
              background: '#FFE600', borderRadius: '24px',
              border: '4px solid #000', boxShadow: '8px 8px 0px #000',
              padding: '48px 32px', cursor: 'pointer',
              textAlign: 'center', transition: 'box-shadow 0.15s',
            }}
          >
            <h3 style={{ fontWeight: 900, fontSize: '1.4rem', color: '#000', marginBottom: '12px' }}>
              Ada Surat Spesial Untukmu
            </h3>
            <p style={{ fontSize: '14px', fontWeight: 500, color: '#333', marginBottom: '32px', lineHeight: 1.7 }}>
              Klik di sini untuk membuka pesan dan ungkapan rasa cinta kita berdua
            </p>
            <button style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              padding: '14px 32px', borderRadius: '16px',
              background: '#FF5C8A', color: '#fff',
              fontWeight: 900, fontSize: '13px',
              textTransform: 'uppercase', letterSpacing: '0.08em',
              border: '3px solid #000', boxShadow: '4px 4px 0px #000',
              cursor: 'pointer',
            }}>
              Buka Surat →
            </button>
          </div>
        ) : (
          // Opened letter
          <div style={{
            width: '100%', maxWidth: '680px',
            background: '#fff', borderRadius: '24px',
            border: '4px solid #000', boxShadow: '10px 10px 0px #000',
            padding: '36px 36px 40px',
            textAlign: 'left',
          }}>
            {/* Letter header */}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              paddingBottom: '18px', marginBottom: '22px', borderBottom: '2px solid #000',
            }}>
              <div>
                <span style={{
                  display: 'inline-block', background: '#FFE600', color: '#000',
                  fontWeight: 800, fontSize: '10px', textTransform: 'uppercase',
                  letterSpacing: '0.1em', padding: '4px 12px', borderRadius: '6px',
                  border: '1px solid #000', boxShadow: '2px 2px 0px #000',
                  marginBottom: '8px',
                }}>SURAT CINTA</span>
                <div style={{ fontWeight: 700, fontSize: '15px', color: '#000' }}>
                  Untuk: {names}
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                style={{
                  padding: '8px 16px', borderRadius: '12px',
                  background: '#FF5C8A', color: '#fff',
                  fontWeight: 800, fontSize: '12px',
                  border: '2px solid #000', boxShadow: '3px 3px 0px #000',
                  cursor: 'pointer',
                }}
              >
                Tutup ✕
              </button>
            </div>

            {/* Body */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '15px', color: '#333', lineHeight: 1.75, fontWeight: 500 }}>
              <p>
                Terima kasih sudah selalu ada di setiap langkah dan cerita hidupku. Bersamamu, hal-hal sederhana berubah menjadi kenangan yang luar biasa indah.
              </p>
              <p>
                Galeri ini adalah saksi bisu setiap tawa, canda, dan momen manis yang kita lalui bersama. Semoga setiap lembaran di masa depan selalu penuh kebahagiaan dan kasih sayang yang semakin hangat.
              </p>
              <blockquote style={{
                background: '#FFFBEB', borderRadius: '16px',
                border: '2px solid #000', boxShadow: '3px 3px 0px #000',
                padding: '18px 22px', fontStyle: 'italic',
                fontWeight: 600, color: '#000', fontSize: '14px',
                margin: '6px 0',
              }}>
                "Aku mencintaimu bukan hanya untuk siapa dirimu, tapi untuk siapa diriku saat aku bersamamu."
              </blockquote>
            </div>

            {/* Footer */}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              marginTop: '28px', paddingTop: '18px', borderTop: '2px solid #000',
            }}>
              <span style={{
                fontWeight: 800, fontSize: '10px', textTransform: 'uppercase',
                letterSpacing: '0.1em', background: '#C4B5FD',
                padding: '4px 12px', borderRadius: '6px',
                border: '1px solid #000', boxShadow: '2px 2px 0px #000',
              }}>
                SELALU & SELAMANYA
              </span>
              <span style={{ fontWeight: 700, fontSize: '14px', color: '#000' }}>
                {names}
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
