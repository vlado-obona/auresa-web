/* /llms.txt — stručný popis štúdia pre AI nástroje (ChatGPT, Claude, Perplexity…), formát llmstxt.org.
   Generuje sa pri builde z tých istých dát ako web (site.ts, dental.ts, kolekcia realizácií),
   takže nová realizácia z Decap CMS sa sem dostane automaticky. Texty = schválené texty webu 1:1,
   žiadne nové formulácie a žiadne ceny. */
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE, SEO, VERTS } from '../data/site';
import { DENTAL_FAQ, DENTAL_SLUZBY, DENTAL_KROKY } from '../data/dental';

const STATUS: Record<string, string> = { realizacia: 'realizácia', render: 'návrh (render)', 'v-procese': 'v procese' };
const VERT_NAME: Record<string, string> = { dental: 'Dentálne kliniky', domy: 'Domy a byty', kancelarie: 'Kancelárie' };
const u = (p: string) => new URL(p, SITE.url).href;

export const GET: APIRoute = async () => {
  const real = (await getCollection('realizacie'))
    .map((e) => ({ ...e.data, slug: e.slug }))
    .sort((a, b) => b.rok - a.rok || a.nazov.localeCompare(b.nazov, 'sk'));

  const L: string[] = [];
  L.push(`# ${SITE.name}`, '');
  L.push(`> ${SEO.defaultDescription}`, '');
  L.push(
    `Autorské interiérové štúdio, ktoré vedie ${SITE.author} (zakladateľka a dizajnérka). ` +
      `Prevádzkovateľ: ${SITE.legalName}, IČO ${SITE.ico}. Štúdio pôsobí od roku ${SITE.foundingYear}.`,
    '',
  );

  L.push('## Základné fakty', '');
  L.push(`- Štúdio: ${SITE.name} (${SITE.city}, ${SITE.country})`);
  L.push(`- Autorka: ${SITE.author}`);
  L.push(`- Zameranie: dentálne kliniky a zubné ambulancie, rodinné domy a byty, kancelárie; home staging pre realitné kancelárie`);
  const kde = DENTAL_FAQ.find((f) => f.q.startsWith('Kde'));
  if (kde) L.push(`- Pôsobenie: ${kde.a}`);
  L.push('- Cena: cenník nie je verejný — ponuka sa pripravuje pre konkrétny priestor po nezáväznej konzultácii a obhliadke');
  L.push(`- Kontakt: ${SITE.email}, ${SITE.phone}`);
  L.push(`- Instagram: ${SITE.instagram}`);
  L.push(`- Facebook: ${SITE.facebook}`);
  L.push('');

  L.push('## Podstata', '');
  L.push(
    'Ambulancia nie je pracovisko zubára. Domov nie je miesto, kam sa večer vraciate. Kancelária nie je adresa, kam sa ráno presúvate. ' +
      'Sú to priestory, kde človek prežíva niečo intenzívne. Materiál, svetlo a krivka rozhodujú, či odíde s pokojom — alebo s tichým predsavzatím, ' +
      'že najbližší termín odloží. To je naša práca. Nie estetika. Tichá psychohygiena cez priestor.',
    '',
  );

  L.push('## Služby', '');
  for (const v of VERTS) {
    L.push(`### [${v.title}](${u(`/${v.slug}/`)})`, '');
    L.push(`${v.panel.perex} ${v.panel.body}`, '');
    L.push(`- Typický klient: ${v.panel.klient}`);
    L.push(`- Typická dĺžka projektu: ${v.panel.cyklus}`);
    L.push('');
    if (v.key === 'dental') {
      L.push('Čo štúdio robí pre dentálne kliniky:', '');
      for (const s of DENTAL_SLUZBY) L.push(`- ${s.label}: ${s.text}`);
      L.push('', 'Ako spolupráca prebieha:', '');
      for (const k of DENTAL_KROKY) L.push(`${Number(k.num)}. ${k.label}: ${k.text}`);
      L.push('', 'Časté otázky:', '');
      for (const f of DENTAL_FAQ) L.push(`- ${f.q} ${f.a}`);
      L.push('');
    }
  }
  L.push(`### [Home staging pre realitné kancelárie](${u('/home-staging/')})`, '');
  L.push(
    'Predaj nehnuteľnosti nie je len o metroch štvorcových a lokalite. Je aj o prvom dojme. ' +
      'Príprava bytov, domov a komerčných priestorov pred predajom alebo prenájmom. ' +
      'Pomáhame realitným kanceláriám aj majiteľom zvýrazniť potenciál nehnuteľnosti a odprezentovať ju v čo najlepšom svetle.',
    '',
  );

  L.push(`## [Realizácie](${u('/realizacie/')})`, '');
  for (const key of ['dental', 'domy', 'kancelarie']) {
    const items = real.filter((r) => r.vertikala === key);
    if (!items.length) continue;
    L.push(`### ${VERT_NAME[key]}`, '');
    for (const r of items) {
      L.push(`- [${r.nazov}](${u(`/realizacie/${r.slug}/`)}) — ${r.lokalita}, ${r.rok}, ${STATUS[r.status] ?? r.status}: ${r.perex}`);
    }
    L.push('');
  }

  L.push('## O autorke', '');
  L.push(
    `Volám sa ${SITE.author} a som zakladateľkou a dizajnérkou ${SITE.name} — sna, ktorý sa stal mojou prácou. ` +
      'Začínala som pri bytoch a rodinných domoch, neskôr pribudli kancelárie. Najviac ma však napĺňa práca pre dentálne kliniky — ' +
      'priestory, kde má dizajn skutočný úžitok. Tu nejde len o estetiku. Ide o to zbaviť pacienta strachu, priniesť pokoj a pohodu tam, kde sa to najmenej čaká.',
    '',
  );

  L.push('## Kontakt', '');
  L.push(`- [Kontaktný formulár a nezáväzná konzultácia](${u('/#kontakt')})`);
  L.push(`- E-mail: ${SITE.email}`);
  L.push(`- Telefón: ${SITE.phone}`);
  L.push('');

  L.push('## Optional', '');
  L.push(`- [Právne informácie](${u('/pravne-informacie/')})`);
  L.push(`- [Ochrana osobných údajov](${u('/ochrana-osobnych-udajov/')})`);
  L.push(`- [Mapa stránok](${u('/sitemap-index.xml')})`);
  L.push('');

  return new Response(L.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
