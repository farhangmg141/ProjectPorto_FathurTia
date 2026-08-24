import type { TimelineEvent } from '../../types';
import { formatDate } from '../../utils/helpers';

interface LoveTimelineProps {
  events: TimelineEvent[];
  onCreateEvent?: (data: Omit<TimelineEvent, 'id'>) => void;
  onDeleteEvent?: (id: string) => void;
}

const DEFAULT_EVENTS: TimelineEvent[] = [
  {
    id: 't-1',
    title: 'Pertama Kali Bertemu',
    description: 'Awal mula cerita manis kita — pertemuan berharga yang mengubah segalanya.',
    date: '2025-04-08',
    emoji: '',
  },
  {
    id: 't-2',
    title: 'Hari Jadi & Komitmen Bersama',
    description: 'Langkah awal di mana kami memutuskan untuk saling mendampingi dalam suka dan duka.',
    date: '2025-04-27',
    emoji: '',
  },
  {
    id: 't-3',
    title: 'Petualangan & Momen Berharga',
    description: 'Setiap perjalanan dan senyuman yang terukir menjadi kenangan abadi di galeri ini.',
    date: '2025-05-15',
    emoji: '',
  },
];

export function LoveTimeline({ events, onDeleteEvent }: LoveTimelineProps) {
  let displayEvents = events && events.length > 0 ? events : DEFAULT_EVENTS;

  // Fallback map to ensure dates are correct regardless of old local storage cache
  displayEvents = displayEvents.map(e => {
    if (e.date === '2024-06-12') return { ...e, date: '2025-04-08' };
    if (e.date === '2025-01-01') return { ...e, date: '2025-04-27' };
    if (e.date === '2025-06-15') return { ...e, date: '2025-05-15' };
    return e;
  });

  return (
    <section
      id="timeline"
      style={{
        width: '100%',
        maxWidth: '900px',
        margin: '0 auto',
        padding: '80px 24px 90px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
      }}
    >
      {/* Badge */}
      <span style={{
        display: 'inline-block',
        background: '#C4B5FD', color: '#000',
        fontWeight: 800, fontSize: '11px',
        textTransform: 'uppercase', letterSpacing: '0.1em',
        padding: '8px 20px', borderRadius: '12px',
        border: '3px solid #000', boxShadow: '4px 4px 0px #000',
        marginBottom: '18px',
      }}>
        JEJAK WAKTU KAMI
      </span>

      {/* Title */}
      <h2 style={{
        fontWeight: 900, color: '#000',
        fontSize: 'clamp(1.9rem, 5vw, 3rem)',
        letterSpacing: '-0.02em', lineHeight: 1.2,
        marginBottom: '12px', textAlign: 'center',
      }}>
        Perjalanan Cinta Kami
      </h2>

      <p style={{
        fontSize: '15px', fontWeight: 600, color: '#444',
        lineHeight: 1.7, maxWidth: '480px',
        textAlign: 'center', marginBottom: '56px',
      }}>
        Setiap momen dan lembaran berharga dalam kisah kita berdua
      </p>

      {/* Timeline list */}
      <div className="timeline-wrap" style={{ width: '100%' }}>
        {displayEvents.map((event) => (
          <div key={event.id} className="timeline-item">
            <div className="timeline-badge">♥</div>
            <div className="timeline-panel">
              <div className="timeline-panel-date">{formatDate(event.date)}</div>
              <div className="timeline-panel-title" style={{ marginTop: '8px' }}>{event.title}</div>
              <div className="timeline-panel-desc" style={{ marginTop: '8px' }}>{event.description}</div>

              {onDeleteEvent && events.length > 0 && (
                <button
                  style={{
                    marginTop: '14px', padding: '4px 14px',
                    background: '#F87171', color: '#000',
                    fontWeight: 800, fontSize: '11px',
                    borderRadius: '8px', border: '2px solid #000',
                    boxShadow: '2px 2px 0px #000', cursor: 'pointer',
                  }}
                  onClick={() => {
                    if (confirm('Hapus cerita ini?')) onDeleteEvent(event.id);
                  }}
                >
                  Hapus
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
