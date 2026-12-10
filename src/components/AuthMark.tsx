/** Context-Aware mark: nested context frames + center spark (not SLATE/Nil bars). */
export default function AuthMark() {
  return (
    <svg
      className="auth-mark"
      width={56}
      height={56}
      viewBox="0 0 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="56" height="56" rx="14" fill="url(#caMarkBg)" />
      <rect
        x="11"
        y="11"
        width="34"
        height="34"
        rx="9"
        stroke="#86EFAC"
        strokeWidth="1.5"
        opacity="0.35"
      />
      <rect
        x="15.5"
        y="15.5"
        width="25"
        height="25"
        rx="7"
        stroke="#BBF7D0"
        strokeWidth="1.75"
        opacity="0.7"
      />
      <rect
        x="20"
        y="20"
        width="16"
        height="16"
        rx="5"
        fill="url(#caMarkCore)"
      />
      <path
        d="M28 23.2v9.6M23.2 28h9.6"
        stroke="#052E16"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="41" cy="15" r="2.25" fill="url(#caMarkSpark)" />
      <circle cx="15" cy="41" r="1.75" fill="#FDE68A" opacity="0.9" />
      <defs>
        <linearGradient
          id="caMarkBg"
          x1="6"
          y1="4"
          x2="50"
          y2="52"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#166534" />
          <stop offset="1" stopColor="#052E16" />
        </linearGradient>
        <linearGradient
          id="caMarkCore"
          x1="20"
          y1="20"
          x2="36"
          y2="36"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FDE68A" />
          <stop offset="1" stopColor="#EAB308" />
        </linearGradient>
        <linearGradient
          id="caMarkSpark"
          x1="38"
          y1="13"
          x2="44"
          y2="18"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FEF9C3" />
          <stop offset="1" stopColor="#EAB308" />
        </linearGradient>
      </defs>
    </svg>
  );
}
