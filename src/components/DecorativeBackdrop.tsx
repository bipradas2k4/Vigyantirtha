import React from "react";

/**
 * Reproduces the decorative warm-cream backdrop from the reference registration sheet:
 * - Pastel pink & soft blue corner organic shapes
 * - Yellow sparkles, paper plane with dashed trail, heart & star doodles
 * - Bottom-left potted plant & books, bottom-right pencil cup & leafy stems
 * - Warm peach desk strip along the bottom edge
 */
export function DecorativeBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Top-left pastel pink organic blob */}
      <svg
        className="absolute -left-16 -top-12 h-64 w-64 opacity-80 sm:h-80 sm:w-80"
        viewBox="0 0 300 300"
        fill="none"
      >
        <path
          d="M0 0H225C205 65 180 95 140 120C95 148 75 190 45 235C22 268 8 278 0 282V0Z"
          fill="#F4B4A6"
          fillOpacity="0.68"
        />
      </svg>

      {/* Top-right soft blue organic blob */}
      <svg
        className="absolute -right-12 -top-10 h-60 w-60 opacity-75 sm:h-72 sm:w-72"
        viewBox="0 0 280 280"
        fill="none"
      >
        <path
          d="M280 0H75C95 55 135 80 175 110C215 140 245 185 280 235V0Z"
          fill="#7298B5"
          fillOpacity="0.22"
        />
      </svg>

      {/* Top-left blue dot cluster & pink star outline */}
      <svg
        className="absolute left-4 top-28 hidden h-28 w-24 md:block"
        viewBox="0 0 100 120"
        fill="none"
      >
        <circle cx="24" cy="24" r="3" fill="#7298B5" fillOpacity="0.65" />
        <circle cx="38" cy="18" r="2.2" fill="#7298B5" fillOpacity="0.5" />
        <circle cx="34" cy="34" r="2.5" fill="#7298B5" fillOpacity="0.55" />
        <circle cx="18" cy="40" r="2" fill="#7298B5" fillOpacity="0.45" />
        <circle cx="46" cy="30" r="2" fill="#7298B5" fillOpacity="0.4" />
        <path
          d="M28 74L32 84L42 86L34 93L36 103L28 97L19 103L21 93L13 86L23 84L28 74Z"
          stroke="#F4B4A6"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>

      {/* Top-right paper plane with dashed loop + yellow star */}
      <svg
        className="absolute right-3 top-24 hidden h-48 w-44 md:block"
        viewBox="0 0 180 200"
        fill="none"
      >
        <path
          d="M95 30L155 44L122 80L116 56L95 30Z"
          fill="#7298B5"
          fillOpacity="0.85"
          stroke="#14253D"
          strokeOpacity="0.25"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M116 56L155 44"
          stroke="#FFF8F0"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M126 78C144 102 152 132 132 146C112 160 98 134 114 122C130 110 156 126 168 152"
          stroke="#7298B5"
          strokeOpacity="0.65"
          strokeWidth="2"
          strokeDasharray="5 5"
          strokeLinecap="round"
        />
        <path
          d="M114 176L119 186L130 188L122 195L124 205L114 199L104 205L106 195L98 188L109 186L114 176Z"
          fill="#F3CB68"
        />
      </svg>

      {/* Right mid blue sparkle & pink heart doodle */}
      <svg
        className="absolute right-6 top-[45%] hidden h-40 w-24 lg:block"
        viewBox="0 0 100 160"
        fill="none"
      >
        <path
          d="M48 14C50 28 56 34 70 36C56 38 50 44 48 58C46 44 40 38 26 36C40 34 46 28 48 14Z"
          stroke="#7298B5"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M52 118C44 108 28 112 30 126C32 138 52 148 52 148C52 148 72 138 74 126C76 112 60 108 52 118Z"
          stroke="#F4B4A6"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Bottom warm peach desk surface */}
      <div className="absolute bottom-0 left-0 right-0 h-5 bg-[#F4D5BD]/70 border-t border-[#E8BEA0]/60 sm:h-7" />

      {/* Bottom-left leafy stems, books & potted plant */}
      <svg
        className="absolute bottom-2 left-0 hidden h-52 w-44 xl:block"
        viewBox="0 0 240 270"
        fill="none"
      >
        {/* Background tall leafy branch */}
        <path
          d="M52 245C50 180 42 120 34 65"
          stroke="#6B9B72"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <ellipse
          cx="26"
          cy="86"
          rx="14"
          ry="8"
          transform="rotate(-25 26 86)"
          fill="#6B9B72"
          fillOpacity="0.85"
        />
        <ellipse
          cx="54"
          cy="102"
          rx="15"
          ry="8"
          transform="rotate(24 54 102)"
          fill="#7AA881"
          fillOpacity="0.85"
        />
        <ellipse
          cx="25"
          cy="128"
          rx="16"
          ry="8.5"
          transform="rotate(-20 25 128)"
          fill="#5C8A63"
          fillOpacity="0.85"
        />
        <ellipse
          cx="62"
          cy="144"
          rx="15"
          ry="8"
          transform="rotate(22 62 144)"
          fill="#6B9B72"
          fillOpacity="0.8"
        />

        {/* Stack of two books */}
        <rect
          x="10"
          y="224"
          width="112"
          height="22"
          rx="5"
          fill="#E5896B"
          stroke="#14253D"
          strokeOpacity="0.2"
        />
        <rect x="20" y="228" width="88" height="14" rx="3" fill="#FFF8F0" fillOpacity="0.7" />
        <rect
          x="16"
          y="202"
          width="102"
          height="22"
          rx="5"
          fill="#7298B5"
          stroke="#14253D"
          strokeOpacity="0.2"
        />
        <rect x="26" y="206" width="82" height="14" rx="3" fill="#FFF8F0" fillOpacity="0.75" />

        {/* Little cream pot with heart on top of books */}
        <path
          d="M42 168H84L78 202H48L42 168Z"
          fill="#F5EDE4"
          stroke="#7298B5"
          strokeOpacity="0.45"
          strokeWidth="1.8"
        />
        <path
          d="M63 182C60 178 55 180 56 185C57 189 63 192 63 192C63 192 69 189 70 185C71 180 66 178 63 182Z"
          fill="#F4B4A6"
        />
        {/* Pot leaves */}
        <ellipse
          cx="52"
          cy="156"
          rx="12"
          ry="6"
          transform="rotate(-38 52 156)"
          fill="#6B9B72"
        />
        <ellipse
          cx="64"
          cy="148"
          rx="6"
          ry="13"
          fill="#5C8A63"
        />
        <ellipse
          cx="75"
          cy="156"
          rx="12"
          ry="6"
          transform="rotate(38 75 156)"
          fill="#7AA881"
        />
      </svg>

      {/* Bottom-right leafy stems & blue pencil cup */}
      <svg
        className="absolute bottom-2 right-0 hidden h-52 w-44 xl:block"
        viewBox="0 0 220 270"
        fill="none"
      >
        {/* Leafy stems behind cup */}
        <path
          d="M175 245C178 188 186 136 196 82"
          stroke="#6B9B72"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <ellipse
          cx="162"
          cy="126"
          rx="15"
          ry="7.5"
          transform="rotate(-30 162 126)"
          fill="#6B9B72"
          fillOpacity="0.8"
        />
        <ellipse
          cx="198"
          cy="118"
          rx="14"
          ry="7.5"
          transform="rotate(28 198 118)"
          fill="#7AA881"
          fillOpacity="0.85"
        />
        <ellipse
          cx="164"
          cy="160"
          rx="15"
          ry="7.5"
          transform="rotate(-24 164 160)"
          fill="#5C8A63"
          fillOpacity="0.85"
        />

        {/* Colored pencils inside cup */}
        <g transform="rotate(-14 134 195)">
          <rect x="128" y="138" width="11" height="62" rx="2" fill="#F4B4A6" />
          <polygon points="128,138 139,138 133.5,126" fill="#F6DFC6" />
          <polygon points="131.5,130 135.5,130 133.5,126" fill="#E35D5B" />
        </g>
        <g>
          <rect x="148" y="130" width="11" height="70" rx="2" fill="#F3CB68" />
          <polygon points="148,130 159,130 153.5,118" fill="#F6DFC6" />
          <polygon points="151.5,122 155.5,122 153.5,118" fill="#14253D" />
        </g>
        <g transform="rotate(14 170 195)">
          <rect x="165" y="138" width="11" height="62" rx="2" fill="#14253D" />
          <polygon points="165,138 176,138 170.5,126" fill="#F6DFC6" />
          <polygon points="168.5,130 172.5,130 170.5,126" fill="#7298B5" />
        </g>

        {/* Blue pencil cup */}
        <path
          d="M122 184H184L177 244C176.5 247.5 173.5 250 170 250H136C132.5 250 129.5 247.5 129 244L122 184Z"
          fill="#7298B5"
        />
        <ellipse cx="153" cy="184" rx="31" ry="6" fill="#5D84A2" />
      </svg>
    </div>
  );
}
