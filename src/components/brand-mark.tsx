export function BrandMark({ width = 30, height = 30, color = "currentColor" }) {
  // Bar artwork from the original favicon in fecd5a0.
  return <svg className="brand-symbol" width={width} height={height} viewBox="10 8 43 44" aria-hidden="true">
    <g fill={color} transform="rotate(-24 32 32)">
      <rect x="16" y="30" width="8" height="18" rx="4"/>
      <rect x="28" y="20" width="8" height="28" rx="4"/>
      <rect x="40" y="12" width="8" height="36" rx="4"/>
    </g>
  </svg>;
}
