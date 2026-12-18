export const bottleMarkup='<svg viewBox="0 0 76 66" aria-hidden="true"><ellipse cx="38" cy="61" rx="19" ry="3" fill="#947867" opacity=".16"/><path d="M30 17 Q31 21 28 25 C26 29 16 32 16 44 Q15 59 34 60 Q56 63 60 49 Q63 36 51 29 Q44 25 45 17Z" fill="#fff9eb" stroke="#a48982" stroke-width="1.8"/><path d="M19 40 Q27 36 38 39 T57 39 Q62 57 40 58 Q19 59 19 47Z" fill="var(--pigment)"/><path d="M22 37 Q27 30 30 30 M21 42 L21 46" fill="none" stroke="#fff" stroke-linecap="round" stroke-width="3"/><path d="M29 16 L29 10 Q38 7 46 10 L45 17Z" fill="#ceb294" stroke="#aa8b76"/><path d="M28 18 Q36 16 47 18" fill="none" stroke="#a9897c" stroke-width="2.2"/></svg>';
const sketches={
 aurora:'<circle cx="14" cy="14" r="11" fill="#d3e9f9"/><path d="M4 15Q10 6 15 14T24 12" stroke="#b588bd" stroke-width="3"/><path d="M6 18Q10 12 15 18T23 16" stroke="#67bca4"/><path d="M8 10l3-2" stroke="#fff"/>',
 glitter:'<circle cx="14" cy="14" r="11" fill="#ffdacc"/><path d="M12 6Q13 13 19 14Q13 15 12 22Q11 15 5 14Q11 13 12 6Z" fill="#fff3ab" stroke="#ab775b"/><path d="M20 7v5M17.5 9.5h5" stroke="#fff"/>',
 slime:'<circle cx="14" cy="14" r="11" fill="#dcf5cf"/><path d="M4 14Q10 10 14 15T24 13Q24 23 14 24Q5 23 4 14" fill="#87d6ad" stroke="#70b694"/><path d="M8 10l3-2M16 19h2" stroke="#fff"/>',
 heart:'<path d="M14 24C-8 10 9 -2 14 9C19 -2 36 10 14 24Z" fill="#ffd2cd"/>',
 star:'<path d="M14 2L17.5 10L26 11L19.5 17L21.5 25L14 21L6.5 25L8.5 17L2 11L10.5 10Z" fill="#ffe7a5"/>',
 cat:'<path d="M4 13L4 4L10 8Q14 7 18 8L24 4L24 13Q28 24 14 25Q0 24 4 13Z" fill="#ebd9f2"/><path d="M10 15v1M18 15v1M13 19h2"/>',
 camera:'<path d="M3 10Q3 8 6 8L9 8 11 5H17L19 8H22Q25 8 25 11V20Q25 23 22 23H6Q3 23 3 20Z" fill="#ffe1bd"/><circle cx="14" cy="15" r="5" fill="#fffaf0"/><path d="M21 11h.4"/>',
 hoop:'<circle cx="16" cy="11" r="8" fill="#fce1d4"/><path d="M11 17L5 25M12 9Q13 7 15 7"/>',
 magic:'<path d="M12 4Q13 14 22 15Q13 16 12 25Q11 16 3 15Q11 14 12 4Z" fill="#ffe1a2"/><path d="M22 3v7M19 6h6"/>',
 sound:'<path d="M4 11L9 11 15 5V23L9 17H4Z" fill="#f9c9b4"/><path d="M19 10Q23 14 19 18M22 6Q29 14 22 22"/>',
 exit:'<path d="M15 6V3H5V24H15V21M11 14H25M20 9L25 14 20 19"/>',
 lock:'<rect x="6" y="12" width="16" height="12" rx="4" fill="#ffe2bf"/><path d="M9 12V9C9 2 19 2 19 9V12M14 17v2"/>',
 bubbles:'<circle cx="11" cy="17" r="8" fill="#fce1d4"/><circle cx="21" cy="7" r="4" fill="#d8edf1"/><path d="M7 16Q8 13 10 13"/>'
};
export function sketch(name){
 return '<svg class="sketch" viewBox="0 0 28 28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+sketches[name]+'</svg>';
}
