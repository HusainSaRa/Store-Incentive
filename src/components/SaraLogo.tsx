interface SaraLogoProps {
  className?: string;
  showWordmark?: boolean;
  light?: boolean;
}

export function SaraLogo({ className = 'w-9 h-9', showWordmark = false, light = false }: SaraLogoProps) {
  return (
    <svg
      className={className}
      viewBox={showWordmark ? '0 0 220 260' : '30 12 160 205'}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Sara Brand Emblem"
    >
      <path
        d="M122 18 C75 18, 42 42, 46 72 C50 98, 92 104, 125 112 C95 96, 65 86, 65 65 C65 44, 92 34, 122 36 C146 38, 160 52, 152 68 C146 78, 134 80, 132 72 C130 65, 138 62, 138 62 C125 56, 112 66, 116 79 C120 92, 146 92, 162 74 C178 55, 162 18, 122 18 Z"
        fill={light ? '#F8FAFC' : '#0F172A'}
      />
      <path
        d="M52 84 C95 102, 168 118, 174 162 C180 202, 132 216, 92 204 C56 193, 46 164, 64 146 C78 132, 98 140, 92 154 C88 162, 78 160, 78 160 C72 174, 86 188, 108 188 C134 188, 154 174, 150 152 C146 128, 92 108, 52 84 Z"
        fill={light ? '#818CF8' : '#4338CA'}
      />
      {showWordmark && (
        <text
          x="110"
          y="250"
          fontFamily="'Plus Jakarta Sans', sans-serif"
          fontSize="44"
          fontWeight="800"
          fontStyle="italic"
          textAnchor="middle"
          letterSpacing="5"
          fill={light ? '#F8FAFC' : '#0F172A'}
        >
          sara
        </text>
      )}
    </svg>
  );
}
