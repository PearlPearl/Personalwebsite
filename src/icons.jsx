const paths = {
  replay: <><path d="M4 9a8 8 0 1 1 .4 7M4 3v6h6"/></>,
  sun: <><circle cx="12" cy="12" r="3.7"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/></>,
  moon: <path d="M20.2 15.1A8.8 8.8 0 0 1 8.9 3.8 8.9 8.9 0 1 0 20.2 15.1Z"/>,
  github: <><path d="M9 20c-4.6 1.4-4.6-2.3-6.4-2.7M15 22v-3.6c0-1 .1-1.5-.5-2.1 3.5-.4 7.1-1.7 7.1-7.6 0-1.6-.5-2.9-1.5-4 .2-1 .2-2.4-.2-3.4 0 0-1.3-.4-4.2 1.6a14 14 0 0 0-7.5 0C5.3.9 4 1.3 4 1.3c-.4 1-.4 2.4-.2 3.4a5.7 5.7 0 0 0-1.5 4c0 5.9 3.6 7.2 7.1 7.6-.6.5-.7 1.3-.7 2.1V22"/></>,
  menu:<path d="M3 7h18M3 12h18M3 17h18"/>, x:<path d="m6 6 12 12M18 6 6 18"/>,
  pause:<path d="M8 5v14M16 5v14"/>, play:<path d="m8 4 11 8-11 8Z"/>,
  mouse:<><rect x="6.5" y="2" width="11" height="20" rx="5.5"/><path d="M12 6v4"/></>,
  orbit:<><circle cx="12" cy="12" r="4"/><ellipse cx="12" cy="12" rx="11" ry="5" transform="rotate(-33 12 12)"/></>,
  layers:<><path d="m3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5"/></>,
  book:<><path d="M4 4h12a3 3 0 0 1 3 3v14H6a2 2 0 0 1-2-2zM4 17h15M8 4v9"/></>,
  plus:<path d="M12 5v14m-7-7h14"/>, minus:<path d="M5 12h14"/>,
};
export function Icon({ name, size=20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
export function Mark() {
  const rows = ['1100011','1100011','0110110','0110110','0011100','0001000'];
  return <svg width="29" height="26" viewBox="0 0 28 24" fill="currentColor" aria-hidden="true">{rows.flatMap((row,y) => [...row].map((bit,x) => bit==='1' && <rect key={y*7+x} x={x*4} y={y*4} width="3.25" height="3.25"/>))}</svg>;
}
