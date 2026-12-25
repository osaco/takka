const SHARED_ROOT_ICONS: Readonly<Record<string, string>> = {
  lantern: 'icons/lantern.png',
  star: 'icons/star.png',
}

export function Icon({ name, size = 22 }: { name: string; size?: number }) {
  const rel = SHARED_ROOT_ICONS[name] ?? `icons/ui/${name}.png`
  return (
    <img
      src={`${import.meta.env.BASE_URL}${rel}`}
      alt=""
      width={size}
      height={size}
      draggable={false}
      decoding="async"
      aria-hidden="true"
      className="tk-ui-icon"
      style={{
        width: size,
        height: size,
        objectFit: 'contain',
        display: 'inline-block',
        verticalAlign: 'middle',
        flexShrink: 0,
      }}
    />
  )
}
