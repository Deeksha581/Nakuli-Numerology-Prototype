import { useEffect, useState } from 'react';

import React from 'react';

export const Carousel: React.FC<{ images: string[]; interval?: number }> = ({ images, interval = 3000 }) => {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % images.length), interval);
    return () => clearInterval(id);
  }, [images.length, interval]);
  return (
    <div className="relative overflow-hidden rounded-2xl">
      <img src={images[index]} alt="" className="aspect-video w-full object-cover transition-opacity duration-700" />
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
        {images.map((_, i) => (
          <button key={i} onClick={() => setIndex(i)} className={`h-2 w-2 rounded-full ${i === index ? 'bg-white' : 'bg-white/40'}`} />
        ))}
      </div>
    </div>
  );
}
