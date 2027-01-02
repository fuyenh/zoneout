/* Every icon of ZoneOut, by name. Use them only from here: <svg class="i"><use href="#i-loop"/></svg>, or draw(button,'loop').
   All are drawn on a 24 by 24 grid, in the color of the text beside them, with round ends and corners. The line is set by the
   style .i, so that it is equally thick at both sizes; a filled one has the line too. One meaning each: never use one for something else.
   The start screen cannot wait for this file, so index.html has copies of the few it needs; npm run check compares them. */
const solid=d=>`<path fill="currentColor" d="${d}"/>`,line=(...d)=>d.map(d=>`<path d="${d}"/>`).join(''),speaker='M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z',phone='<g transform="rotate(-18 12 12)"><rect x="8" y="5" width="8" height="14" rx="2"/><path d="M11.300 16.300h1.400"/></g>',SLASH='M4 4l16 16';
export const ICONS={
 settings:line('M4 7h9M17 7h3M4 17h3M11 17h9')+'<circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
 'tilt-on':phone+line('M18.500 4.500a9 9 0 0 1 2.600 5M5.500 19.500a9 9 0 0 1-2.600-5'),
 'tilt-off':phone+line(SLASH),
 'sound-on':line(speaker,'M16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11'),
 'sound-off':line(speaker,SLASH),
 'full-screen':line('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'),
 previous:solid('M18 6v12l-9-6Z')+line('M6 6v12'),
 play:solid('M8 5.500l10.500 6.500L8 18.500Z'),
 pause:solid('M7 6h2v12H7ZM15 6h2v12h-2Z'),
 next:solid('M6 6v12l9-6Z')+line('M18 6v12'),
 shuffle:line('M17 3.500l3.500 3.500L17 10.500M17 13.500l3.500 3.500-3.500 3.500M3.500 7h3.200a5 5 0 0 1 4.100 2.200l2.900 5.600a5 5 0 0 0 4.100 2.200h2.700M3.500 17h3.200a5 5 0 0 0 3.600-1.600M13.700 8.600A5 5 0 0 1 17.300 7h3.200'),
 'in-order':line('M4 5.500h15.500M4 11.500h7M4 17.500h7M15.500 10.500v8l5-4Z'),
 loop:line('M17 3l3 3-3 3M4 11.500V10a4 4 0 0 1 4-4h12M7 21l-3-3 3-3M20 12.500V14a4 4 0 0 1-4 4H4'),
 reset:line('M4 12.500a8 8 0 1 0 2.600-5.900L4 9M4 4v5h5'),
 new:'<rect x="4" y="4" width="16" height="16" rx="3.500"/>'+line('M8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01'),
 open:line('M6 15l6-6 6 6'),
 back:line('M15.500 5l-7 7 7 7'),
 delete:line('M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 12.500h9l1-12.500M10.300 10.500v5.500M13.700 10.500v5.500'),
 move:line('M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01'),
 sounds:line('M4 10v4','M8 6v12','M12 9v6','M16 4v16','M20 10v4'),
 weather:line('M8 4v1.500M3 9h1.500M4.500 5.500l1 1M11.500 5.500l-1 1M5 11a3.500 3.500 0 0 1 6-3.300M8 20h9.500a3.500 3.500 0 0 0 .3-7A5 5 0 0 0 8.300 14 3 3 0 0 0 8 20Z'),
 effects:line('M11 4l1.700 5.300L18 11l-5.300 1.700L11 18l-1.700-5.300L4 11l5.300-1.700ZM18.500 16v4M16.500 18h4'),
 'art-style':line('M12 3a9 9 0 1 0 0 18c1.600 0 2-1 1.600-2.200-.5-1.500.4-2.800 2-2.800H18a3 3 0 0 0 3-3.200C20.700 7 17 3 12 3Z','M7.500 11h.01M10.500 7.500h.01M15 8h.01'),
 world:'<circle cx="12" cy="12" r="8.500"/>'+line('M3.500 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17'),
 camera:line('M4 7.500h3.500L9 5h6l1.500 2.500H20V19H4Z')+'<circle cx="12" cy="13" r="3.300"/>',
 picture:'<rect x="3.500" y="5" width="17" height="14" rx="2"/><circle cx="15.500" cy="9.500" r="1.200"/>'+line('M4 16l4.500-4.500 4 4 2.500-2.500 5 5'),
 'wave-sine':line('M3 12c3-9 6-9 9 0s6 9 9 0'),
 'wave-triangle':line('M3 12l4.500-7 9 14 4.500-7'),
 'wave-sawtooth':line('M3 17 12 7v10l9-10v10'),
 'wave-square':line('M3 17V7h6v10h6V7h6v10'),
 objects:line('M12 3.500l7.500 4.200v8.600L12 20.500l-7.500-4.200V7.700ZM4.500 7.700 12 12l7.500-4.300M12 12v8.500'),
 add:line('M12 5v14M5 12h14'),
 save:line('M6 4h12v16.500l-6-4.500-6 4.500Z'),
 home:line('M4 11.500 12 4.500l8 7M6.500 9.500V19.500h11V9.500')
};
export const symbol=k=>`<symbol id="i-${k}" viewBox="0 0 24 24">${ICONS[k]}</symbol>`;
/* makes the whole set ready to use in a page, except what the page already has */
export function ready(d=document){const s=d.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('hidden','');s.innerHTML=Object.keys(ICONS).filter(k=>!d.getElementById('i-'+k)).map(symbol).join('');d.body.prepend(s)}
/* the icon of a button, changed for another */
export const draw=(b,k)=>b.querySelector('use').setAttribute('href','#i-'+k);
