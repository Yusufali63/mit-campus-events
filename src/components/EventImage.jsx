import React, { useState } from 'react';
import { CalendarDays } from 'lucide-react';

export default function EventImage({ src, alt, className = '', style = {} }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={className}
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: '#132554',
          color: '#cbd5e1',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          padding: 16,
          textAlign: 'center',
          ...style,
        }}
      >
        <CalendarDays size={30} color="#a78bfa" />
        <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>MIT College Event</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={style}
      onError={() => setFailed(true)}
      loading="lazy"
    />
  );
}
