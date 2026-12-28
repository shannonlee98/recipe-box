type IconProps = {
  className?: string;
};

export function HeartIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d="M12 20s-7.2-4.4-9.2-8.2C1.2 8.8 2.6 5.6 6 5.2c1.8-.2 3.4.7 4.2 2.1C11 5.9 12.6 5 14.4 5.2c3.4.4 4.8 3.6 3.2 6.6C19.2 15.6 12 20 12 20z"
        fill="currentColor"
      />
    </svg>
  );
}

export function SearchIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="11" cy="11" r="6.2" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <path d="M16 16.2 20.2 20.4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function ClockIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M12 8v4.4l3 1.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function LockIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <rect x="5" y="11" width="14" height="9" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8.2 11V8.4a3.8 3.8 0 0 1 7.6 0V11" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function TagIcon({ tag, className }: IconProps & { tag: string }) {
  const key = tag.toLowerCase();
  if (key === 'all') return <HeartIcon className={className} />;
  if (key.includes('bread') || key === 'focaccia' || key === 'loaf') {
    return (
      <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path
          d="M5 14.5c0-4.2 2.8-7.5 7-7.5s7 3.3 7 7.5V17a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-2.5z"
          fill="#F2DEC4"
          stroke="#7A5848"
          strokeWidth="1.6"
        />
        <path d="M8 12.2c.6-1.6 2-2.6 4-2.6" fill="none" stroke="#C4A484" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (key === 'baking' || key === 'dessert' || key.includes('cake')) {
    return (
      <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M7 11h10l-1.2 8H8.2L7 11z" fill="#F4A6A6" stroke="#7A5848" strokeWidth="1.5" />
        <path d="M8 11c0-3 1.8-5 4-5s4 2 4 5" fill="#FFF6EA" stroke="#7A5848" strokeWidth="1.5" />
        <circle cx="12" cy="6.2" r="1.3" fill="#F4A6A6" />
      </svg>
    );
  }
  if (key === 'oats' || key.includes('oat')) {
    return (
      <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M5 11h14v2.2c0 3.4-2.8 5.8-7 5.8s-7-2.4-7-5.8V11z" fill="#F2DEC4" stroke="#7A5848" strokeWidth="1.5" />
        <ellipse cx="12" cy="11" rx="7" ry="2.2" fill="#FFF6EA" stroke="#7A5848" strokeWidth="1.5" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="6.5" fill="#F2DEC4" stroke="#7A5848" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="2.2" fill="#F4A6A6" />
    </svg>
  );
}
