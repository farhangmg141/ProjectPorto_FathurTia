import { useState } from 'react';

interface BucketItem {
  id: number;
  text: string;
  category: string;
  completed: boolean;
}

const INITIAL_BUCKET_LIST: BucketItem[] = [
  { id: 1, text: 'Photobooth bareng dengan outfit senada', category: 'Momen', completed: true },
  { id: 2, text: 'Cobain kuliner malam favorit berdua', category: 'Kencan', completed: true },
  { id: 3, text: 'Jalan-jalan seru berdua', category: 'Kencan', completed: true },
  { id: 4, text: 'Liburan ke luar kota bareng', category: 'Petualangan', completed: false },
  { id: 5, text: 'Ke luar negeri bareng tempat impian', category: 'Impian', completed: false },
  { id: 6, text: 'Beli barang couple lucu berdua', category: 'Momen', completed: false },
];

const CATEGORY_COLORS: Record<string, string> = {
  Momen: '#FF5C8A',
  Liburan: '#67E8F9',
  Kencan: '#C4B5FD',
  Petualangan: '#86EFAC',
  Impian: '#FFE600',
};

export function CoupleBucketList() {
  const [items, setItems] = useState<BucketItem[]>(INITIAL_BUCKET_LIST);

  const toggleItem = (id: number) => {
    setItems(prev => prev.map(item => item.id === id ? { ...item, completed: !item.completed } : item));
  };

  const completedCount = items.filter(i => i.completed).length;

  return (
    <section style={{
      width: '100%',
      maxWidth: '900px',
      margin: '0 auto',
      padding: '80px 24px 90px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      textAlign: 'center',
    }}>
      {/* Badge */}
      <span style={{
        display: 'inline-block',
        background: '#86EFAC', color: '#000',
        fontWeight: 800, fontSize: '11px',
        textTransform: 'uppercase', letterSpacing: '0.1em',
        padding: '8px 20px', borderRadius: '12px',
        border: '3px solid #000', boxShadow: '4px 4px 0px #000',
        marginBottom: '18px',
      }}>
        DAFTAR IMPIAN KITA
      </span>

      {/* Title */}
      <h2 style={{
        fontWeight: 900, color: '#000',
        fontSize: 'clamp(1.9rem, 5vw, 3rem)',
        letterSpacing: '-0.02em', lineHeight: 1.2,
        marginBottom: '16px', textAlign: 'center',
      }}>
        Our Couple Bucket List
      </h2>

      {/* Counter */}
      <span style={{
        display: 'inline-block',
        background: '#FFE600', color: '#000',
        fontWeight: 700, fontSize: '13px',
        padding: '6px 18px', borderRadius: '10px',
        border: '2px solid #000', boxShadow: '2px 2px 0px #000',
        marginBottom: '44px',
      }}>
        {completedCount} Dari {items.length} Impian Tercapai
      </span>

      {/* Grid — 2 columns on md+, 1 on mobile */}
      <div style={{
        width: '100%',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 380px), 1fr))',
        gap: '16px',
        textAlign: 'left',
      }}>
        {items.map(item => {
          const catColor = CATEGORY_COLORS[item.category] || '#FFE600';
          return (
            <div
              key={item.id}
              onClick={() => toggleItem(item.id)}
              style={{
                background: item.completed ? '#DCFCE7' : '#fff',
                borderRadius: '18px',
                border: '3px solid #000',
                boxShadow: item.completed ? '3px 3px 0px #000' : '5px 5px 0px #000',
                padding: '20px 22px',
                display: 'flex', alignItems: 'flex-start', gap: '16px',
                cursor: 'pointer',
                transition: 'box-shadow 0.15s',
              }}
            >
              {/* Checkbox */}
              <div style={{
                width: '36px', height: '36px', flexShrink: 0,
                borderRadius: '10px', border: '2px solid #000',
                boxShadow: '2px 2px 0px #000',
                background: item.completed ? '#FF5C8A' : '#FFE600',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: item.completed ? '#fff' : 'transparent',
                fontWeight: 900, fontSize: '16px',
              }}>
                ✓
              </div>

              {/* Text */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <span style={{
                  display: 'inline-block',
                  background: catColor, color: '#000',
                  fontWeight: 800, fontSize: '10px',
                  textTransform: 'uppercase', letterSpacing: '0.08em',
                  padding: '2px 10px', borderRadius: '6px',
                  border: '1px solid #000', marginBottom: '8px',
                }}>
                  {item.category}
                </span>
                <p style={{
                  fontSize: '14px', fontWeight: 700, lineHeight: 1.6,
                  color: item.completed ? '#777' : '#000',
                  textDecoration: item.completed ? 'line-through' : 'none',
                }}>
                  {item.text}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
