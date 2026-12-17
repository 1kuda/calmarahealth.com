interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'w-8 h-8' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Soft warm alabaster / sage halo */}
      <circle cx="20" cy="20" r="19" fill="#E6F0EA" stroke="#C5DACD" strokeWidth="1.2" />
      {/* Left cradling leaf arc */}
      <path
        d="M9.5 22.5C9.5 15.5 14.5 11.2 20 11.2C18.2 17 15.2 22.6 10.6 25.5C9.9 24.7 9.5 23.6 9.5 22.5Z"
        fill="#3B6E57"
      />
      {/* Right cradling sky-sage arc */}
      <path
        d="M30.5 22.5C30.5 15.5 25.5 11.2 20 11.2C21.8 17 24.8 22.6 29.4 25.5C30.1 24.7 30.5 23.6 30.5 22.5Z"
        fill="#5C8FA3"
        fillOpacity="0.88"
      />
      {/* Soft glowing sunrise pebble representing calm hope & connection */}
      <circle cx="20" cy="25.2" r="4.2" fill="#D58A60" />
      {/* Delicate stem grounding line */}
      <path
        d="M20 31.2V29.4"
        stroke="#2E5744"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
