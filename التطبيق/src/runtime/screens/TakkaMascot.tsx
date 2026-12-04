const mascots = {
  mawja: { name: 'موجة', file: 'mawja.webp' },
  filfil: { name: 'فلفل', file: 'filfil.webp' },
};

export function TakkaMascot({ character = 'mawja', named = false }: {
  character?: keyof typeof mascots;
  named?: boolean;
}) {
  const mascot = mascots[character];
  return <img
    className="takka-mascot"
    src={`${import.meta.env.BASE_URL}mascots/${mascot.file}`}
    alt={named ? mascot.name : ''}
    width={384}
    height={384}
    draggable={false}
  />;
}
