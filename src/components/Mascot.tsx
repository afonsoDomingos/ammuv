import React from 'react';

interface MascotProps {
  mood?: 'happy' | 'excited' | 'sad' | 'thinking' | 'wink';
  speechBubble?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Mascot: React.FC<MascotProps> = ({
  mood = 'happy',
  speechBubble,
  size = 'md'
}) => {
  const pixelSize = {
    sm: 56,
    md: 84,
    lg: 120
  }[size];

  return (
    <div className="mascot-container" style={{ display: 'flex', alignItems: 'flex-end', gap: '0.75rem' }}>
      {speechBubble && (
        <div className="mascot-speech-bubble">
          <p>{speechBubble}</p>
          <div className="bubble-tail" />
        </div>
      )}

      <div
        className={`mascot-svg-wrapper ${mood}`}
        style={{
          width: pixelSize,
          height: pixelSize,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0
        }}
      >
        <img
          src="/Mascote%20Coruja%20Verde%20Feliz.png"
          alt="Mascote MuvLern"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            filter: mood === 'sad' ? 'grayscale(0.25)' : 'none',
            transition: 'transform 0.25s ease'
          }}
        />
      </div>
    </div>
  );
};
