/**
 * Company logo SVG components — all inline, zero network requests.
 *
 * BMC and Tata paths sourced from simple-icons (MIT licence).
 * ZEISS, SIXT, Deloitte are brand wordmark SVGs.
 */

export const ZeissLogo = ({ className }) => (
  <svg
    viewBox="0 0 96 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="ZEISS"
    className={className}
  >
    {/*
      ZEISS wordmark — geometric, compressed uppercase
      Z: wide base and top strokes with diagonal
      E: three horizontal bars
      I: vertical bar
      S: two (mirrored) open curves
    */}
    {/* Z */}
    <path d="M2 3h13v3.2L5.8 19.8H15V23H2v-3.2L12.2 6.2H2V3z" fill="currentColor" />
    {/* E */}
    <path d="M18 3h13v3.2H21.2v4.3H30v3H21.2v5.3H31V23H18V3z" fill="currentColor" />
    {/* I */}
    <path d="M34 3h4v20h-4z" fill="currentColor" />
    {/* S (first) */}
    <path d="M42 17.8c0 1.5 1 2.6 2.8 2.6 1.6 0 2.7-.9 2.7-2.3 0-1.2-.7-1.9-2.5-2.5l-1.8-.6C40.8 14 39.4 12.4 39.4 10c0-2.9 2.2-5 5.3-5 3.2 0 5.2 1.9 5.2 4.9v.4H46.8v-.3c0-1.3-.8-2.2-2.1-2.2-1.2 0-2 .8-2 2 0 1 .6 1.7 2.2 2.3l1.9.6c2.5.9 3.7 2.3 3.7 4.9 0 3.2-2.2 5.4-5.7 5.4-3.4 0-5.6-2.1-5.6-5.4v-.4H42v.1z" fill="currentColor" />
    {/* S (second) */}
    <path d="M55 17.8c0 1.5 1 2.6 2.8 2.6 1.6 0 2.7-.9 2.7-2.3 0-1.2-.7-1.9-2.5-2.5l-1.8-.6C53.8 14 52.4 12.4 52.4 10c0-2.9 2.2-5 5.3-5 3.2 0 5.2 1.9 5.2 4.9v.4H59.8v-.3c0-1.3-.8-2.2-2.1-2.2-1.2 0-2 .8-2 2 0 1 .6 1.7 2.2 2.3l1.9.6c2.5.9 3.7 2.3 3.7 4.9 0 3.2-2.2 5.4-5.7 5.4-3.4 0-5.6-2.1-5.6-5.4v-.4H55v.1z" fill="currentColor" />
  </svg>
)

export const SixtLogo = ({ className }) => (
  <svg
    viewBox="0 0 72 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="SIXT"
    className={className}
  >
    {/* SIXT — ultra-bold condensed wordmark, brand orange */}
    {/* S */}
    <path d="M2 16.6c0 2.1 1.4 3.8 4 3.8 2.2 0 3.8-1.3 3.8-3.3 0-1.7-1-2.7-3.5-3.5L5 13.1C2.5 12.2.8 10.4.8 7.5c0-3.3 2.5-5.3 6-5.3 3.7 0 5.9 2.1 5.9 5.6v.6H9.4V8c0-1.6-1-2.7-2.6-2.7-1.4 0-2.4 1-2.4 2.4 0 1.3.8 2.1 2.8 2.9l1.3.5C11 12.1 12.3 14 12.3 17c0 4-2.9 6.8-7.3 6.8C1 23.8-1 21.6-1 17.8v-.6H2v-.6z" fill="currentColor" />
    {/* I */}
    <path d="M15 2.5h3.6v21H15z" fill="currentColor" />
    {/* X */}
    <path d="M22 2.5h4.2l3.8 7.4 3.8-7.4H38l-6 10.5 6.5 10.5h-4.4L30 16l-4.1 7.5H21.5l6.5-10.5L22 2.5z" fill="currentColor" />
    {/* T */}
    <path d="M44.5 2.5H62v3.2H55v17.8h-3.6V5.7h-6.9V2.5z" fill="currentColor" />
  </svg>
)

export const DeloitteLogo = ({ className }) => (
  <svg
    viewBox="0 0 112 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Deloitte"
    className={className}
  >
    {/*
      deloitte. — clean humanist lowercase, signature green period
      Uses geometric approximations of the actual letterforms
    */}
    {/* d */}
    <path d="M14 0h3.2v23H14v-1.8C13 22.4 11.5 23.3 9.5 23.3c-4 0-7-3.2-7-7.8 0-4.5 3-7.7 7-7.7 2 0 3.5.8 4.5 2.1V0zm-4 20.5c2.5 0 4.2-2 4.2-5 0-3-1.7-5-4.2-5-2.4 0-4.1 2-4.1 5 0 3 1.7 5 4.1 5z" fill="currentColor" />
    {/* e */}
    <path d="M30.5 8.1c4.2 0 7 3.1 7 7.5v1H22.8c.3 2.6 2 4.2 4.4 4.2 1.8 0 3-.7 3.7-2h3.4c-1 3-3.5 4.8-7.1 4.8-4.4 0-7.5-3.1-7.5-7.7 0-4.5 3.1-7.8 7.8-7.8zm3.7 6.2c-.4-2.3-1.9-3.6-3.8-3.6-2 0-3.5 1.4-3.9 3.6H34.2z" fill="currentColor" />
    {/* l */}
    <path d="M40 0h3.2v23H40z" fill="currentColor" />
    {/* o */}
    <path d="M53 8.1c4.4 0 7.7 3.2 7.7 7.7 0 4.6-3.3 7.7-7.7 7.7-4.4 0-7.7-3.1-7.7-7.7 0-4.5 3.3-7.7 7.7-7.7zm0 12.6c2.5 0 4.3-2 4.3-4.9 0-3-1.8-5-4.3-5S48.7 12.8 48.7 15.8c0 2.9 1.8 4.9 4.3 4.9z" fill="currentColor" />
    {/* i */}
    <path d="M63 3.5c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2zm.4 4.9h3.2v15h-3.2V8.4z" fill="currentColor" />
    {/* t */}
    <path d="M76.5 8.4v2.8h-3.3v7.3c0 1.3.6 1.8 2 1.8h1.3V23H75c-2.8 0-4.8-1.2-4.8-4.2v-7.6H67.8V8.4h2.4V5h3.2v3.4h3.1z" fill="currentColor" />
    {/* t */}
    <path d="M85.5 8.4v2.8h-3.3v7.3c0 1.3.6 1.8 2 1.8h1.3V23H84c-2.8 0-4.8-1.2-4.8-4.2v-7.6h-2.4V8.4h2.4V5h3.2v3.4h3.1z" fill="currentColor" />
    {/* e */}
    <path d="M98 8.1c4.2 0 7 3.1 7 7.5v1H90.3c.3 2.6 2 4.2 4.4 4.2 1.8 0 3-.7 3.7-2h3.4c-1 3-3.5 4.8-7.1 4.8-4.4 0-7.5-3.1-7.5-7.7 0-4.5 3.1-7.8 7.8-7.8zm3.7 6.2c-.4-2.3-1.9-3.6-3.8-3.6-2 0-3.5 1.4-3.9 3.6H101.7z" fill="currentColor" />
    {/* . (signature green period) */}
    <circle cx="108" cy="21" r="3" fill="#86BC25" />
  </svg>
)

/* BMC — path from simple-icons (MIT licence), viewBox 0 0 24 24 */
export const BmcLogo = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="BMC Software"
    className={className}
  >
    <path
      d="M6.375 23.999c-.95 0-1.95-.749-1.95-2.2v-3.4c0-1.349.85-2.899 2.05-3.548l4.75-2.8-4.75-2.8C5.325 8.5 4.425 7 4.425 5.65V2.2c0-1.45 1-2.2 2.002-2.2.4 0 .849.1 1.249.35l10.7 6.35c.75.45 1.15 1.149 1.15 1.849 0 .75-.452 1.45-1.15 1.85l-2.55 1.5 2.55 1.501c.75.45 1.2 1.15 1.2 1.85 0 .75-.452 1.45-1.2 1.85L7.674 23.65c-.45.25-.85.35-1.3.35zm7.15-10.599l-5.85 3.45c-.45.25-.9 1.05-.9 1.55v3.05l10.15-6zM6.775 2.6v3.05c0 .5.45 1.3.9 1.55l5.85 3.45 3.45-2.05z"
      fill="currentColor"
    />
  </svg>
)

/* TCS — Tata group mark from simple-icons (MIT licence), viewBox 0 0 24 24 */
export const TcsLogo = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Tata Consultancy Services"
    className={className}
  >
    <path
      d="M9.774 11.568c.193-1.322.168-2.013-1.768-1.906-2.223.124-4.476.265-7.849 1.027A5.63 5.63 0 0 0 0 12c0 1.52.618 2.99 1.787 4.254 1.06 1.144 2.556 2.095 4.326 2.752a15.48 15.48 0 0 0 2.014.588c.13-.527.959-3.907 1.616-7.823l.03-.202m14.07-.88c-3.372-.762-5.624-.902-7.846-1.026-1.937-.107-1.962.584-1.768 1.906l.046.298c.65 3.848 1.458 7.16 1.598 7.72C20.595 18.508 24 15.516 24 12c0-.443-.054-.88-.157-1.311m-.491-1.324a7.163 7.163 0 0 0-1.14-1.618c-1.06-1.144-2.555-2.095-4.325-2.752-1.784-.662-3.82-1.011-5.887-1.011-2.068 0-4.103.35-5.887 1.01-1.77.658-3.266 1.61-4.326 2.753A7.17 7.17 0 0 0 .648 9.366c2.304-.557 6.245-1.293 9.904-1.37.353-.008.596.105.756.307.196.248.18 1.128.175 1.522l-.104 10.18a18.507 18.507 0 0 0 1.244 0l-.104-10.18c-.005-.394-.02-1.274.175-1.522.16-.202.403-.315.756-.308 3.658.078 7.597.813 9.902 1.37z"
      fill="currentColor"
    />
  </svg>
)
