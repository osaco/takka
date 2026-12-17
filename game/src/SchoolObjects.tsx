// Small teaching objects share the ObjectArt canvas and outline.
const shell=<><path d="M38 73 14 44Q8 29 24 29Q22 14 37 19Q46 5 57 18Q72 12 73 29Q92 28 82 47L59 73Z" fill="#ffb28b"/><path d="M44 69 24 30M47 70 37 19M52 69 57 19M55 69 73 29" fill="none"/><path d="M35 78Q45 58 62 78Z" fill="#ffdaae"/></>
const rock=<path d="M12 62Q17 28 42 25Q73 21 84 61Q73 75 45 73Q18 73 12 62Z" fill="#a5b1cb"/>
const strip=<path d="M10 37H86L78 48L86 59H10L18 48Z" fill="#eb8e77"/>
export const schoolObjects={
  'empty-tray':{label:'إطار فارغ',drawing:<rect x="10" y="16" width="76" height="64" rx="14" fill="none" strokeDasharray="9 7"/>},
  'shell-small':{label:'صدفة صغيرة',drawing:<g transform="translate(18 18) scale(.625)">{shell}</g>},
  shell:{label:'صدفة كبيرة',drawing:shell},
  'small-stone':{label:'حصاة صغيرة',drawing:<g transform="translate(16 16) scale(.66)">{rock}</g>},
  stone:{label:'حصاة',drawing:rock},
  ribbon:{label:'شريط طويل',drawing:strip},
  'ribbon-half':{label:'شريط قصير',drawing:<g transform="translate(20 0) scale(.58 1)">{strip}</g>},
  bucket:{label:'دلو',drawing:<><path d="M21 44C21 1 75 1 75 44" fill="none" strokeWidth="5"/><path d="M17 36H79L69 78Q48 87 27 78Z" fill="#85ccde"/><rect x="13" y="31" width="70" height="11" rx="5" fill="#a0e8e9"/><path d="M32 49 36 70" stroke="white" strokeWidth="5"/></>},
  pear:{label:'إجاصة',drawing:<><path d="M48 26Q47 9 58 7" fill="none" strokeWidth="4"/><path d="M49 20Q24 21 25 7Q43 4 49 20Z" fill="#5cbd84"/><path d="M33 34Q48 6 62 33Q64 45 76 55C92 94 7 95 20 56Q30 44 33 34Z" fill="#d4dd76"/><path d="M39 44 32 55" stroke="#fff7c4" strokeWidth="5"/></>},
  rod:{label:'عصا',drawing:<g transform="rotate(32 48 48)"><rect x="41" y="8" width="14" height="80" rx="6" fill="#f4b66c"/><path d="M46 17V48" stroke="#ffe4ac" strokeWidth="3"/></g>},
  bead:{label:'خرزة',drawing:<><circle cx="48" cy="48" r="29" fill="#5fc7b7"/><circle cx="48" cy="48" r="9" fill="#fffbdf"/><path d="M30 39Q34 30 44 28" stroke="#d5fff8" strokeWidth="5" fill="none"/></>},
  bell:{label:'جرس',drawing:<><circle cx="48" cy="14" r="8" fill="#ae7645"/><circle cx="48" cy="74" r="10" fill="#e49748"/><path d="M15 68Q26 55 24 41C24 9 72 9 72 41Q70 55 81 68Z" fill="#ffcc57"/><rect x="13" y="64" width="70" height="9" rx="4" fill="#ffec96"/><path d="M33 44Q31 34 42 29" fill="none" stroke="white" strokeWidth="5"/></>},
  pencil:{label:'قلم',drawing:<g transform="rotate(38 48 48)"><rect x="37" y="9" width="22" height="57" rx="3" fill="#f8c453"/><path d="M37 66 48 88 59 66Z" fill="#ffe2b1"/><path d="M44 80 48 88 52 80Z" fill="#44334e"/><path d="M37 21H59M46 28V61" fill="none"/></g>},
  bread:{label:'رغيف',drawing:<><ellipse cx="48" cy="50" rx="38" ry="30" fill="#efaa5b"/><ellipse cx="48" cy="46" rx="36" ry="27" fill="#ffd68a"/><path d="M30 44 38 34M47 49 54 39M60 56 66 48" stroke="#cf874b" strokeWidth="5"/></>},
}
