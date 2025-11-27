interface LogoProps {
  variant?: 'full' | 'icon';
  className?: string;
  theme?: 'dark' | 'light';
}

export default function Logo({ className = '' }: LogoProps) {
  return (
    <div className={`flex items-center ${className}`}>
      <svg
        viewBox="0 0 800 200"
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="100" cy="100" r="80" fill="#2563EB" />

        <path
          d="M 60 120 L 100 80 L 140 120"
          stroke="white"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d="M 60 90 L 100 50 L 140 90"
          stroke="white"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        <text
          x="220"
          y="130"
          fontFamily="Arial, sans-serif"
          fontSize="90"
          fontWeight="900"
          fill="#1F2937"
          letterSpacing="8"
        >
          L.O.P.E.S
        </text>
      </svg>
    </div>
  );
}
