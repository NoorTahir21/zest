/**
 * ZEST — Flavour Data, Tabs & Line-up UI (from zest-reference.html)
 */

export const FLAVOURS = [
  {
    n: 'Sunburst',
    m: 'Orange and tangerine',
    d: 'Flowing solar ribbons, luminous citrus and warm kinetic energy.',
    c: '#ff7433',
    deep: '#7a2a0c',
    text: '#ff8a50'
  },
  {
    n: 'Berry Blast',
    m: 'Raspberry and lime',
    d: 'Voltage pink cut through with a sharp lime snap.',
    c: '#f2458b',
    deep: '#6b0f38',
    text: '#ff5c9d'
  },
  {
    n: 'Citrus Kick',
    m: 'Lemon and lime',
    d: 'Acid yellow twists and razor-sharp freshness.',
    c: '#e8f23c',
    deep: '#4c5207',
    text: '#e8f54a'
  },
  {
    n: 'Berry Pop',
    m: 'Blueberry and grape',
    d: 'Deep ultraviolet ribbons and cool studio reflections.',
    c: '#7c5cff',
    deep: '#1f1460',
    text: '#9a82ff'
  }
];

let shown = -1;

export function setFlavourText(i) {
  if (i === shown) return;
  shown = i;

  const fname = document.getElementById('fname');
  const fmix = document.getElementById('fmix');
  const fdesc = document.getElementById('fdesc');
  const tabs = document.getElementById('tabs');

  if (fname) fname.textContent = FLAVOURS[i].n;
  if (fmix) fmix.textContent = FLAVOURS[i].m;
  if (fdesc) fdesc.textContent = FLAVOURS[i].d;
  if (tabs) {
    [...tabs.children].forEach((b, j) => {
      b.setAttribute('aria-pressed', String(i === j));
    });
  }
}

export function initFlavoursUI() {
  const tabs = document.getElementById('tabs');
  const names = document.getElementById('names');
  const flavoursSection = document.getElementById('flavours');

  if (!tabs || !names) return;

  tabs.innerHTML = '';
  names.innerHTML = '';

  FLAVOURS.forEach((f, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = f.n;
    b.onclick = () => {
      if (!flavoursSection) return;
      window.scrollTo(
        0,
        flavoursSection.offsetTop +
          ((flavoursSection.offsetHeight - window.innerHeight) * (i + 0.5)) / 4
      );
    };
    tabs.append(b);

    names.insertAdjacentHTML(
      'beforeend',
      `<div><b style="color:${f.text}">${f.n}</b><span>${f.m}</span></div>`
    );
  });

  setFlavourText(0);
}
