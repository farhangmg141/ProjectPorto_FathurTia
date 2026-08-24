import { useEffect, useState } from 'react';

interface Petal {
  id: number;
  left: string;
  delay: string;
  duration: string;
  size: string;
  rotate: string;
}

export function FallingPetals() {
  const [petals, setPetals] = useState<Petal[]>([]);

  useEffect(() => {
    const newPetals = Array.from({ length: 25 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}vw`,
      delay: `${Math.random() * 10}s`,
      duration: `${10 + Math.random() * 15}s`,
      size: `${8 + Math.random() * 12}px`,
      rotate: `${Math.random() * 360}deg`,
    }));
    setPetals(newPetals);
  }, []);

  return (
    <div className="petals-container">
      {petals.map((p) => (
        <div
          key={p.id}
          className="petal"
          style={{
            left: p.left,
            animationDelay: p.delay,
            animationDuration: `${p.duration}, ${2 + Math.random() * 4}s`,
            width: p.size,
            height: p.size,
            backgroundColor: 'rgba(246, 36, 64, 0.35)', // Translucent accent color for beautiful matching petals
            borderRadius: '50% 0% 50% 50%', // Elegant petal teardrop shape
            transform: `rotate(${p.rotate})`,
          }}
        />
      ))}
    </div>
  );
}
