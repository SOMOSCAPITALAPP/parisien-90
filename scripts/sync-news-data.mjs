import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { allTimePsgPlayers, allTimePsgPlayersMeta } from "../src/all-time-psg-players.js";
import { brEditorialArticles, brEditorialArticlesMeta } from "../src/br-editorial-articles.js";
import { brNewsTranslations20261010 } from "../src/br-news-translations-2026-10-10.js";
import { brNewsTranslations20261009 } from "../src/br-news-translations-2026-10-09.js";
import { brNewsTranslations20261008 } from "../src/br-news-translations-2026-10-08.js";
import { brNewsTranslations20261007 } from "../src/br-news-translations-2026-10-07.js";
import { generatedBrStoryTranslations } from "../src/generated-br-story-translations.js";
import { editorialArticles, editorialArticlesMeta } from "../src/editorial-articles.js";
import { formatBrazilFixtureTime, calendarWatchSources, currentPlayerProfiles, legendProfiles, newsFeed, newsMeta, psgSchedule2627, staffProfiles } from "../src/site-data.js";
import { articleVisualPath, generateEditorialVisuals } from "./generate-editorial-visuals.mjs";

const siteUrl = "https://parisien90.com";
const publicDir = new URL("../public/", import.meta.url);
const articleVisualDir = new URL("images/articles/", publicDir);
const newsDir = new URL("../news/", import.meta.url);
const dossiersDir = new URL("../dossiers-psg/", import.meta.url);
const playersDir = new URL("../joueurs-psg/", import.meta.url);
const legendsDir = new URL("../anciens-joueurs-psg/", import.meta.url);
const staffDir = new URL("../staff-psg/", import.meta.url);
const brDir = new URL("../br/", import.meta.url);
const calendarPagePath = new URL("../calendrier-psg/index.html", import.meta.url);
const currentDate = newsMeta.updatedAt.slice(0, 10);
const heroImage = `${siteUrl}/hero-stadium.png`;
const editorialShareImage = `${siteUrl}/social/parisien90-editorial-share.png`;

const isPublishedNews = (item) =>
  !String(item.reliability || "").toLowerCase().includes("archive") &&
  !String(item.title || "").toLowerCase().startsWith("édition du");

const publishedNewsFeed = newsFeed.filter(isPublishedNews);
const articleImage = (item) => new URL(articleVisualPath(item), siteUrl).href;
const brazilHistoryDossierVisual = {
  id: "brasileiros-psg-alma-mundial-paris",
  category: "Histoire PSG",
  title: "Brasileiros no PSG: Raí, Ronaldinho, Neymar e Marquinhos",
  date: "2026-09-06",
  dateLabel: "6 de setembro de 2026"
};

await generateEditorialVisuals({
  outputDir: articleVisualDir,
  articles: [...publishedNewsFeed, ...editorialArticles, ...brEditorialArticles, brazilHistoryDossierVisual]
});

const staticPages = [
  { path: "/", changefreq: "hourly", priority: "1.0" },
  { path: "/mercato-psg/", changefreq: "hourly", priority: "1.0" },
  { path: "/actualite-psg/", changefreq: "hourly", priority: "0.9" },
  { path: "/dossiers-psg/", changefreq: "daily", priority: "0.88" },
  { path: "/viral-psg/", changefreq: "hourly", priority: "0.88" },
  { path: "/videos-psg/", changefreq: "weekly", priority: "0.78" },
  { path: "/calendrier-psg/", changefreq: "daily", priority: "0.75" },
  { path: "/joueurs-psg/", changefreq: "daily", priority: "0.75" },
  { path: "/records-psg/", changefreq: "weekly", priority: "0.86" },
  { path: "/charte-editoriale/", changefreq: "monthly", priority: "0.65" },
  { path: "/mentions-legales/", changefreq: "monthly", priority: "0.5" },
  { path: "/confidentialite/", changefreq: "monthly", priority: "0.5" },
  { path: "/cookies/", changefreq: "monthly", priority: "0.5" },
  { path: "/contact-retrait/", changefreq: "monthly", priority: "0.5" },
  { path: "/a-propos/", changefreq: "monthly", priority: "0.6" },
  { path: "/redaction/", changefreq: "monthly", priority: "0.6" },
  { path: "/sources-psg/", changefreq: "weekly", priority: "0.7" },
  { path: "/histoire-psg/", changefreq: "weekly", priority: "0.85" },
  { path: "/anciens-joueurs-psg/", changefreq: "weekly", priority: "0.84" },
  { path: "/droits-disclaimer/", changefreq: "monthly", priority: "0.7" },
  { path: "/br/", changefreq: "daily", priority: "0.86" },
  { path: "/br/noticias-psg/", changefreq: "daily", priority: "0.82" },
  { path: "/br/calendario-psg/", changefreq: "daily", priority: "0.82" },
  { path: "/br/mercado-psg/", changefreq: "daily", priority: "0.82" },
  { path: "/br/jogadores-psg/", changefreq: "weekly", priority: "0.72" },
  { path: "/br/historia-psg/", changefreq: "weekly", priority: "0.72" },
  { path: "/br/antigos-jogadores-psg/", changefreq: "weekly", priority: "0.74" },
  { path: "/br/brasileiros-no-psg/", changefreq: "weekly", priority: "0.8" },
  { path: "/br/dossies-psg/", changefreq: "weekly", priority: "0.76" },
  { path: "/br/dossies-psg/brasileiros-psg-alma-mundial-paris/", changefreq: "monthly", priority: "0.78" },
  { path: "/br/llms.txt", changefreq: "daily", priority: "0.5" },
  { path: "/br/llms-full.txt", changefreq: "daily", priority: "0.5" },
  { path: "/br/ai-index.json", changefreq: "daily", priority: "0.5" },
  { path: "/llms.txt", changefreq: "weekly", priority: "0.5" },
  { path: "/llms-full.txt", changefreq: "weekly", priority: "0.5" }
];

const escapeHTML = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const escapeXML = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");

const safeJson = (value) => JSON.stringify(value, null, 2).replaceAll("</", "<\\/");

const slugify = (value) => {
  const slug = String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || "article-psg";
};

const parisOffset = (date, time = "00:00") => {
  const [hour = "00", minute = "00"] = String(time).split(":");
  const reference = new Date(`${date}T${hour.padStart(2, "0")}:${minute.padStart(2, "0")}:00Z`);
  const offset = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Paris",
    timeZoneName: "longOffset"
  }).formatToParts(reference).find((part) => part.type === "timeZoneName")?.value;
  return offset?.replace("GMT", "") || "+00:00";
};

// Calendar freshness follows the French match day, not the translation/feed date.
const calendarNow = new Date();
const parisMatchDate = (instant) => new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit"
}).format(instant);
const fixtureStartDate = (fixture) => fixture.kickoffISO ||
  (/^\d{2}:\d{2}$/.test(fixture.time)
    ? `${fixture.isoDate}T${fixture.time}:00${parisOffset(fixture.isoDate, fixture.time)}`
    : fixture.isoDate);
const upcomingCalendarFixtures = psgSchedule2627
  .filter((fixture) => !String(fixture.status || "").startsWith("Terminé"))
  .filter((fixture) => {
    const start = fixtureStartDate(fixture);
    return start.includes("T") ? Date.parse(start) > calendarNow.getTime() : fixture.isoDate >= parisMatchDate(calendarNow);
  })
  .sort((a, b) => fixtureStartDate(a).localeCompare(fixtureStartDate(b)));

const itemDate = (item) => {
  const date = item.date || currentDate;
  const [hour = "00", minute = "00"] = String(item.time).split(":");
  return new Date(`${date}T${hour.padStart(2, "0")}:${minute.padStart(2, "0")}:00${parisOffset(date, item.time)}`);
};

const itemDateTimeISO = (item) => {
  const date = item.date || currentDate;
  const [hour = "00", minute = "00"] = String(item.time).split(":");
  return `${date}T${hour.padStart(2, "0")}:${minute.padStart(2, "0")}:00${parisOffset(date, item.time)}`;
};

const itemPath = (item) => `/news/${slugify(item.id)}/`;
const itemUrl = (item) => `${siteUrl}${itemPath(item)}`;
const brItemPath = (item) => `/br/noticias-psg/${slugify(item.id)}/`;
const brItemUrl = (item) => `${siteUrl}${brItemPath(item)}`;
const editorialPath = (item) => `/dossiers-psg/${slugify(item.id)}/`;
const editorialUrl = (item) => `${siteUrl}${editorialPath(item)}`;
const brEditorialPath = (item) => `/br/${item.isNews ? "noticias-psg" : "dossies-psg"}/${slugify(item.id)}/`;
const brEditorialUrl = (item) => `${siteUrl}${brEditorialPath(item)}`;
const sourceUrl = (item) => new URL(item.url, siteUrl).href;
const currentPlayerPath = (profile) => `/joueurs-psg/${slugify(profile.id)}/`;
const currentPlayerUrl = (profile) => `${siteUrl}${currentPlayerPath(profile)}`;
const legendPath = (profile) => `/anciens-joueurs-psg/${slugify(profile.id)}/`;
const legendUrl = (profile) => `${siteUrl}${legendPath(profile)}`;
const staffPath = (profile) => `/staff-psg/${slugify(profile.id)}/`;
const staffUrl = (profile) => `${siteUrl}${staffPath(profile)}`;
const brCurrentPlayerPath = (profile) => `/br/jogadores-psg/${slugify(profile.id)}/`;
const brCurrentPlayerUrl = (profile) => `${siteUrl}${brCurrentPlayerPath(profile)}`;
const brLegendProfilePath = (profile) => `/br/antigos-jogadores-psg/${slugify(profile.id)}/`;
const brLegendProfileUrl = (profile) => `${siteUrl}${brLegendProfilePath(profile)}`;
const assetUrl = (path) => new URL(path, siteUrl).href;
const normalizeKey = (value) =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const splitCountries = (countries) =>
  String(countries || "")
    .split(",")
    .map((country) => country.trim())
    .filter(Boolean);

const countryKey = (country) => normalizeKey(country);

const getTopicPath = (item) => {
  const category = String(item.category || "").toLowerCase();
  const title = String(item.title || "").toLowerCase();
  if (category.includes("mercato") || title.includes("mercato")) return "/mercato-psg/";
  if (category.includes("transfert") || title.includes("transfert")) return "/mercato-psg/";
  if (category.includes("calendrier") || category.includes("match") || category.includes("europe")) return "/calendrier-psg/";
  if (category.includes("effectif") || category.includes("staff") || category.includes("joueur")) return "/joueurs-psg/";
  if (category.includes("histoire") || category.includes("ancien")) return "/histoire-psg/";
  return "/actualite-psg/";
};

const priorityReadingLinks = [
  {
    path: "/mercato-psg/",
    kicker: "Marché",
    title: "Mercato PSG",
    text: "Rumeurs, confirmations et degrés de fiabilité pour suivre Paris sans confondre bruit et information."
  },
  {
    path: "/calendrier-psg/",
    kicker: "Agenda",
    title: "Calendrier PSG",
    text: "Ligue 1, Europe, amicaux et coupes avec dates, statuts et lecture de la rotation."
  },
  {
    path: "/records-psg/",
    kicker: "Histoire",
    title: "Records PSG",
    text: "Buteurs, passeurs, joueurs les plus capés, grands scores et repères chiffrés du club."
  }
];

const makePriorityReadingGrid = (preferredPath = "/actualite-psg/") => {
  const ordered = [
    ...priorityReadingLinks.filter((link) => link.path === preferredPath),
    ...priorityReadingLinks.filter((link) => link.path !== preferredPath)
  ];

  return `<div class="topic-grid">
              ${ordered
                .map((link) => `<a class="topic-card" href="${escapeHTML(link.path)}"><span>${escapeHTML(link.kicker)}</span><h3>${escapeHTML(link.title)}</h3><p>${escapeHTML(link.text)}</p></a>`)
                .join("\n              ")}
            </div>`;
};

const mergePriorityInternalLinks = (links = []) => {
  const seen = new Set();
  const merged = [];
  [...links, ...priorityReadingLinks.map((link) => ({ label: link.title, url: link.path }))].forEach((link) => {
    if (!link?.url || seen.has(link.url)) return;
    seen.add(link.url);
    merged.push(link);
  });
  return merged;
};

const freshnessSummary = publishedNewsFeed
  .slice(0, 5)
  .map((item) => item.title)
  .join(" ; ");

const syncCalendarQuickAnswer = async () => {
  const nextFixture = upcomingCalendarFixtures[0];
  if (!nextFixture) {
    const calendarPage = await readFile(calendarPagePath, "utf8");
    const description = "Calendrier, résultats et horaires du PSG en Ligue 1, Ligue des champions et Coupe de France.";
    await writeFile(calendarPagePath, calendarPage
      .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/, `$1${description}`)
      .replace(/(<meta property="og:description" content=")[^"]*/, `$1${description}`)
      .replace(/<!-- CALENDAR_QUICK_ANSWER:START -->[\s\S]*?<!-- CALENDAR_QUICK_ANSWER:END -->/,
        "<!-- CALENDAR_QUICK_ANSWER:START --><!-- CALENDAR_QUICK_ANSWER:END -->"), "utf8");
    return;
  }

  const dayLabel = `${nextFixture.day.charAt(0).toUpperCase()}${nextFixture.day.slice(1)}`;
  const timeLabel = nextFixture.time === "À confirmer" ? "horaire à confirmer" : `${nextFixture.time}`;
  const shortTeamName = (team) => team === "Paris Saint-Germain" ? "PSG" : team;
  const matchLabel = `${shortTeamName(nextFixture.home)} - ${shortTeamName(nextFixture.away)}`;
  const calendarTitle = "Calendrier PSG 2026-2027 : prochain match, résultats et horaires";
  const calendarDescription = `Prochain match du PSG : ${matchLabel}, ${nextFixture.day} ${nextFixture.dateLabel} à ${timeLabel}. Calendrier, résultats et horaires en Ligue 1, Ligue des champions et Coupe de France.`;
  const startDate = fixtureStartDate(nextFixture);
  const block = `<!-- CALENDAR_QUICK_ANSWER:START -->
      <section class="calendar-quick-answer" aria-labelledby="next-psg-match-title" itemscope itemtype="https://schema.org/SportsEvent">
        <div>
          <span class="section-kicker">Prochain match du PSG</span>
          <h2 id="next-psg-match-title" itemprop="name">${escapeHTML(matchLabel)}</h2>
          <p><strong><time itemprop="startDate" datetime="${escapeHTML(startDate)}">${escapeHTML(dayLabel)} ${escapeHTML(nextFixture.dateLabel)} · ${escapeHTML(timeLabel)}</time></strong> · <span itemprop="description">${escapeHTML(nextFixture.competition)}</span> · <span itemprop="location">${escapeHTML(nextFixture.venue)}</span></p>
        </div>
        <a class="primary-action compact-action" href="#calendrier-complet">Voir tous les matchs</a>
      </section>
      <!-- CALENDAR_QUICK_ANSWER:END -->`;
  const calendarPage = await readFile(calendarPagePath, "utf8");
  const updatedPage = calendarPage
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHTML(calendarTitle)}</title>`)
    .replace(/<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/, `<meta name="description" content="${escapeHTML(calendarDescription)}" />`)
    .replace(/<meta property="og:title" content="[\s\S]*?"\s*\/>/, `<meta property="og:title" content="${escapeHTML(calendarTitle)}" />`)
    .replace(/<meta property="og:description" content="[\s\S]*?"\s*\/>/, `<meta property="og:description" content="${escapeHTML(calendarDescription)}" />`)
    .replace(
      /<!-- CALENDAR_QUICK_ANSWER:START -->[\s\S]*?<!-- CALENDAR_QUICK_ANSWER:END -->/,
      block
    );
  await writeFile(calendarPagePath, updatedPage, "utf8");
};

const getArticleAngle = (item) => {
  const category = String(item.category || "").toLowerCase();
  const title = String(item.title || "").toLowerCase();

  if (category.includes("mercato") || title.includes("transfert")) {
    return {
      label: "Mercato PSG",
      pillar: "/mercato-psg/",
      stakes: "Dans un mercato PSG, la vraie information n'est pas seulement le nom du joueur. C'est le degré d'avancement, la source, la logique sportive et ce que le mouvement changerait dans la rotation de Luis Enrique.",
      watch: "Le prochain signal fiable sera une confirmation club, un accord entre clubs, une visite médicale ou une prise de parole suffisamment attribuée. Tant que ce palier n'est pas franchi, Parisien 90 classe le dossier avec prudence."
    };
  }

  if (category.includes("calendrier") || category.includes("match") || category.includes("europe")) {
    return {
      label: "Calendrier PSG",
      pillar: "/calendrier-psg/",
      stakes: "Un match du PSG ne se lit pas seulement par son score. Il raconte l'état physique du groupe, les arbitrages de rotation et la manière dont Paris gère son statut dans une saison où chaque adversaire veut marquer son coup.",
      watch: "Les horaires, lieux, diffuseurs et statuts de compétition doivent rester vérifiés, car les calendriers peuvent bouger après décision de la LFP, de l'UEFA ou des clubs concernés."
    };
  }

  if (category.includes("effectif") || category.includes("staff") || category.includes("groupe") || category.includes("joueur")) {
    return {
      label: "Effectif PSG",
      pillar: "/joueurs-psg/",
      stakes: "L'effectif du PSG est une bataille permanente entre hiérarchie, temps de jeu, statut des cadres et place donnée aux jeunes. Une information de groupe peut donc peser plus lourd qu'elle n'en a l'air.",
      watch: "Les fiches joueurs et staff doivent être reliées aux sources officielles dès que le club actualise numéros, statuts, blessures ou composition du groupe."
    };
  }

  if (category.includes("histoire") || category.includes("ancien")) {
    return {
      label: "Histoire PSG",
      pillar: "/histoire-psg/",
      stakes: "L'actualité parisienne prend plus de sens quand elle est reliée à la mémoire du club : grands joueurs, choix de direction, ruptures sportives et cycles qui ont façonné l'identité du PSG.",
      watch: "Les anciens joueurs doivent être traités avec la même rigueur que l'actualité : période PSG, situation actuelle, statut public et sources recoupables."
    };
  }

  return {
    label: "Actualité PSG",
    pillar: "/actualite-psg/",
    stakes: "Une information PSG peut modifier la lecture d'un match, d'une hiérarchie ou d'un dossier de mercato. Le contexte sportif permet de mesurer ce qui change vraiment pour Paris.",
    watch: "Les prochaines annonces du club, les groupes retenus et les décisions des compétitions permettront de confirmer ou de faire évoluer ce dossier."
  };
};

const makeArticleSections = (item) => {
  const angle = getArticleAngle(item);
  const source = escapeHTML(item.source);
  const title = escapeHTML(item.title);
  const summary = escapeHTML(item.summary);
  const reliability = escapeHTML(item.reliability);

  return `<h2>Ce qui est établi</h2>
            <p>${summary}</p>
            <p>Le point important, ici, est la nature du signal : il est daté du ${escapeHTML(item.dateLabel || newsMeta.displayDate)} à ${escapeHTML(item.time)} et classé <strong>${reliability}</strong>. Cette qualification permet de ne pas mettre sur le même plan une annonce officielle, une rumeur de marché, une analyse maison ou une reprise à confirmer.</p>
            <figure class="article-visual article-visual--inline">
              <img src="${escapeHTML(articleVisualPath(item))}" alt="Illustration éditoriale : ${title}" loading="lazy" decoding="async" />
              <figcaption>Une image originale pour accompagner le rythme du sujet.</figcaption>
            </figure>
            <h2>Pourquoi cette info compte pour le PSG</h2>
            <p>${escapeHTML(angle.stakes)}</p>
            <p>Pour les supporters, ${title} n'est donc pas une simple ligne de fil d'actualité. C'est une pièce du récit parisien : effectif, rythme de saison, rapport de force du mercato, statut des cadres ou crédibilité sportive du projet.</p>
            <h2>Le débat parisien</h2>
            <p>Le fait du jour ouvre une question sportive concrète : comment le PSG ajuste-t-il son effectif, sa rotation ou ses ambitions après cette séquence ? Les réponses se construiront sur le terrain et dans les prochaines annonces officielles.</p>
            <p>${escapeHTML(angle.watch)}</p>
            <h2>Ce que les supporters doivent surveiller</h2>
            <p>La suite dépendra souvent d'un détail concret : une nouvelle convocation, un communiqué, une programmation, une évolution de prix, une image d'entraînement, un changement de groupe ou une confirmation d'instance. C'est précisément ce type de signal que Parisien 90 relie au fil live et aux dossiers de fond.</p>
            <h2>À lire ensuite sur Parisien 90</h2>
            <p>Pour prolonger cette info, le plus utile est de passer du signal chaud aux grands repères du site : marché, mouvements, calendrier et mémoire chiffrée du club.</p>
            ${makePriorityReadingGrid(angle.pillar)}
            <h2>Source</h2>
            <p>Information vérifiable : <strong>${source}</strong>. Parisien 90 publie une synthèse originale et renvoie vers la source citée.</p>`;
};

const makeArticlePage = (item) => {
  const url = itemUrl(item);
  const dateTime = itemDateTimeISO(item);
  const related = publishedNewsFeed
    .filter((candidate) => candidate.id !== item.id && candidate.category === item.category)
    .slice(0, 4);
  const title = `${item.title} | Parisien 90`;
  const description = `${item.summary} Source : ${item.source}.`;
  const topicPath = getTopicPath(item);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "NewsArticle",
        "@id": `${url}#article`,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        headline: item.title,
        description: item.summary,
        image: [articleImage(item)],
        datePublished: dateTime,
        dateModified: newsMeta.updatedAt,
        inLanguage: "fr-FR",
        articleSection: item.category,
        keywords: ["PSG", "Paris Saint-Germain", "actualité PSG", "transfert PSG", "mercato PSG", "calendrier PSG", "records PSG", "Ronaldinho PSG", item.category],
        wordCount: 680,
        isAccessibleForFree: true,
        author: { "@type": "Organization", name: "Parisien 90", url: siteUrl },
        publisher: {
          "@type": "NewsMediaOrganization",
          name: "Parisien 90",
          url: siteUrl,
          logo: { "@type": "ImageObject", url: heroImage }
        },
        copyrightHolder: { "@type": "Organization", name: "Parisien 90" },
        isBasedOn: { "@type": "CreativeWork", name: item.source, url: sourceUrl(item) },
        about: { "@type": "SportsTeam", name: "Paris Saint-Germain" }
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: "Actualité PSG", item: `${siteUrl}/actualite-psg/` },
          { "@type": "ListItem", position: 3, name: item.title, item: url }
        ]
      }
    ]
  };

  return `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHTML(title)}</title>
    <meta name="description" content="${escapeHTML(description)}" />
    <meta name="robots" content="max-image-preview:large" />
    <link rel="canonical" href="${escapeHTML(url)}" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <link rel="apple-touch-icon" href="/icons/parisien-90-app-icon.svg" />
    <meta name="theme-color" content="#071426" />
    <meta property="og:type" content="article" />
    <meta property="og:title" content="${escapeHTML(item.title)}" />
    <meta property="og:description" content="${escapeHTML(item.summary)}" />
    <meta property="og:url" content="${escapeHTML(url)}" />
    <meta property="og:image" content="${escapeHTML(articleImage(item))}" />
    <meta property="article:published_time" content="${escapeHTML(dateTime)}" />
    <meta property="article:modified_time" content="${escapeHTML(newsMeta.updatedAt)}" />
    <meta property="article:section" content="${escapeHTML(item.category)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHTML(item.title)}" />
    <meta name="twitter:description" content="${escapeHTML(item.summary)}" />
    <meta name="twitter:image" content="${escapeHTML(articleImage(item))}" />
    <script type="application/ld+json">${safeJson(jsonLd)}</script>
    <link rel="stylesheet" href="/src/styles.css" />
  </head>
  <body>
    <header class="site-header">
      <a class="brand" href="/" aria-label="Parisien 90">
        <span class="brand-mark">P90</span>
        <span><strong>Parisien 90</strong><small>PSG live desk</small></span>
      </a>
      <nav class="main-nav" aria-label="Navigation principale">
        <a href="/mercato-psg/">Mercato et transferts PSG</a>
        <a href="/actualite-psg/">Actualité PSG</a>
        <a href="/dossiers-psg/">Dossiers</a>
        <a href="/viral-psg/">Viral</a>
        <a href="/videos-psg/">Vidéos</a>
        <a href="/calendrier-psg/">Calendrier</a>
        <a href="/joueurs-psg/">Joueurs</a>
        <a href="/records-psg/">Records</a>
        <a href="/histoire-psg/">Histoire</a>
        <a href="/sources-psg/">Sources</a>
      </nav>
    </header>
    <main>
      <nav class="breadcrumb" aria-label="Fil d'Ariane">
        <a href="/">Accueil</a><span>/</span><a href="/actualite-psg/">Actualité PSG</a><span>/</span><span>${escapeHTML(item.category)}</span>
      </nav>
      <article class="article-page" data-share-title="${escapeHTML(item.title)}" data-share-url="${escapeHTML(itemPath(item))}">
        <div class="article-hero">
          <div class="item-tags">
            <span>${escapeHTML(item.category)}</span>
            <span>${escapeHTML(item.reliability)}</span>
            <span>Viral ${escapeHTML(item.viral)}</span>
          </div>
          <time datetime="${escapeHTML(dateTime)}">${escapeHTML(item.dateLabel || newsMeta.displayDate)} · ${escapeHTML(item.time)}</time>
          <h1>${escapeHTML(item.title)}</h1>
          <p>${escapeHTML(item.summary)}</p>
        </div>
        <div class="article-layout">
          <div class="article-body">
            ${makeArticleSections(item)}
            <div class="source-box">
              <span>Source citée</span>
              <a href="${escapeHTML(sourceUrl(item))}" rel="noopener noreferrer">${escapeHTML(item.source)}</a>
            </div>
          </div>
          <aside class="article-sidebar">
            <span class="section-kicker">Guides PSG à lire ensuite</span>
            <a href="${escapeHTML(topicPath)}">Guide prioritaire de ce dossier</a>
            <a href="/mercato-psg/">Mercato et transferts PSG : arrivées, départs et rumeurs</a>
            <a href="/dossiers-psg/">Dossiers PSG : analyses originales et histoire</a>
            <a href="/calendrier-psg/">Calendrier PSG complet 2026-2027</a>
            <a href="/joueurs-psg/">Joueurs PSG : effectif, fiches et staff</a>
            <a href="/records-psg/">Records PSG : buteurs, capés et chiffres forts</a>
            <a href="/anciens-joueurs-psg/ronaldinho/">Ronaldinho PSG : fiche star mondiale</a>
            <a href="/sources-psg/">Sources PSG : vérification et droits</a>
          </aside>
        </div>
      </article>
      <section class="content-section">
        <div class="section-heading">
          <div>
            <span class="section-kicker">Même dossier</span>
            <h2>Articles liés</h2>
          </div>
        </div>
        <div class="hot-grid">${related
            .map(
              (candidate) => `<article class="news-card" data-share-title="${escapeHTML(candidate.title)}" data-share-url="${escapeHTML(itemPath(candidate))}">
            <time class="news-date" datetime="${escapeHTML(itemDateTimeISO(candidate))}">${escapeHTML(candidate.dateLabel || newsMeta.displayDate)} · ${escapeHTML(candidate.time)}</time>
            <div class="news-topline"><span>${escapeHTML(candidate.category)}</span><strong>Viral ${escapeHTML(candidate.viral)}</strong></div>
            <h3><a href="${escapeHTML(itemPath(candidate))}">${escapeHTML(candidate.title)}</a></h3>
            <p>${escapeHTML(candidate.summary)}</p>
            <a href="${escapeHTML(itemPath(candidate))}">Lire l'article</a>
          </article>`
            )
            .join("")}</div>
      </section>
    </main>
    <footer class="site-footer">
      <p>Parisien 90 - média indépendant consacré au Paris Saint-Germain.</p>
      <a href="/sitemap.xml">Sitemap</a>
      <a href="/rss.xml">RSS</a>
      <a href="/droits-disclaimer/">Droits & disclaimer</a>
    </footer>
    <script type="module" src="/src/site.js"></script>
  </body>
</html>
`;
};

const makeEditorialArticlePage = (item) => {
  const path = editorialPath(item);
  const url = editorialUrl(item);
  const dateTime = item.dateTime || `${item.date}T${String(item.time || "09:00").padStart(5, "0")}:00+02:00`;
  const socialImage = articleImage(item);
  const sourceItems = (item.sources || []).map((source) => ({
    "@type": "CreativeWork",
    name: source.name,
    url: new URL(source.url, siteUrl).href
  }));
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        headline: item.title,
        description: item.description,
        image: [socialImage],
        datePublished: dateTime,
        dateModified: editorialArticlesMeta.updatedAt,
        inLanguage: "fr-FR",
        articleSection: item.category,
        keywords: item.keywords,
        author: { "@type": "Organization", name: item.author || "Rédaction Parisien 90", url: siteUrl },
        publisher: {
          "@type": "NewsMediaOrganization",
          name: "Parisien 90",
          url: siteUrl,
          logo: { "@type": "ImageObject", url: heroImage }
        },
        isAccessibleForFree: true,
        copyrightHolder: { "@type": "Organization", name: "Parisien 90" },
        about: { "@type": "SportsTeam", name: "Paris Saint-Germain" },
        isBasedOn: sourceItems
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: "Dossiers PSG", item: `${siteUrl}/dossiers-psg/` },
          { "@type": "ListItem", position: 3, name: item.title, item: url }
        ]
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: (item.faq || []).map((entry) => ({
          "@type": "Question",
          name: entry.question,
          acceptedAnswer: { "@type": "Answer", text: entry.answer }
        }))
      }
    ]
  };
  const sections = (item.sections || [])
    .map(
      (section, index) => `<section class="records-section">
              <h2>${escapeHTML(section.heading)}</h2>
              ${section.paragraphs.map((paragraph) => `<p>${escapeHTML(paragraph)}</p>`).join("\n              ")}
            </section>${index === 0 ? `<figure class="article-visual article-visual--inline"><img src="${escapeHTML(articleVisualPath(item))}" alt="Illustration éditoriale : ${escapeHTML(item.title)}" loading="lazy" decoding="async" /><figcaption>Illustration éditoriale originale Parisien 90.</figcaption></figure>` : ""}`
    )
    .join("\n");
  const sourceLinks = (item.sources || [])
    .map((source) => `<li><a href="${escapeHTML(new URL(source.url, siteUrl).href)}" rel="noopener noreferrer">${escapeHTML(source.name)}</a><span>${escapeHTML(source.note)}</span></li>`)
    .join("\n");
  const internalLinks = mergePriorityInternalLinks(item.internalLinks || [])
    .map((link) => `<a href="${escapeHTML(link.url)}">${escapeHTML(link.label)}</a>`)
    .join("\n");
  const faqMarkup = (item.faq || [])
    .map((entry, index) => `<details${index === 0 ? " open" : ""}>
                <summary>${escapeHTML(entry.question)}</summary>
                <p>${escapeHTML(entry.answer)}</p>
              </details>`)
    .join("\n");

  return `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHTML(item.title)} | Parisien 90</title>
    <meta name="description" content="${escapeHTML(item.description)}" />
    <meta name="robots" content="max-image-preview:large" />
    <link rel="canonical" href="${escapeHTML(url)}" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <link rel="apple-touch-icon" href="/icons/parisien-90-app-icon.svg" />
    <meta name="theme-color" content="#071426" />
    <meta property="og:type" content="article" />
    <meta property="og:title" content="${escapeHTML(item.title)}" />
    <meta property="og:description" content="${escapeHTML(item.description)}" />
    <meta property="og:url" content="${escapeHTML(url)}" />
    <meta property="og:site_name" content="Parisien 90" />
    <meta property="og:locale" content="fr_FR" />
    <meta property="og:image" content="${escapeHTML(socialImage)}" />
    <meta property="article:published_time" content="${escapeHTML(dateTime)}" />
    <meta property="article:modified_time" content="${escapeHTML(editorialArticlesMeta.updatedAt)}" />
    <meta property="article:section" content="${escapeHTML(item.category)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHTML(item.title)}" />
    <meta name="twitter:description" content="${escapeHTML(item.description)}" />
    <meta name="twitter:image" content="${escapeHTML(socialImage)}" />
    <script type="application/ld+json">${safeJson(jsonLd)}</script>
    <link rel="stylesheet" href="/src/styles.css" />
  </head>
  <body>
    <header class="site-header">
      <a class="brand" href="/" aria-label="Parisien 90">
        <span class="brand-mark">P90</span>
        <span><strong>Parisien 90</strong><small>PSG live desk</small></span>
      </a>
      <nav class="main-nav" aria-label="Navigation principale">
        <a href="/mercato-psg/">Mercato et transferts PSG</a>
        <a href="/actualite-psg/">Actualité PSG</a>
        <a href="/dossiers-psg/" aria-current="page">Dossiers</a>
        <a href="/viral-psg/">Viral</a>
        <a href="/videos-psg/">Vidéos</a>
        <a href="/calendrier-psg/">Calendrier</a>
        <a href="/joueurs-psg/">Joueurs</a>
        <a href="/records-psg/">Records</a>
        <a href="/histoire-psg/">Histoire</a>
        <a href="/sources-psg/">Sources</a>
      </nav>
    </header>
    <main>
      <nav class="breadcrumb" aria-label="Fil d'Ariane"><a href="/">Accueil</a><span>/</span><a href="/dossiers-psg/">Dossiers PSG</a><span>/</span><span>${escapeHTML(item.category)}</span></nav>
      <article class="article-page records-page" data-share-title="${escapeHTML(item.title)}" data-share-url="${escapeHTML(path)}">
        <div class="article-hero">
          <div class="item-tags"><span>${escapeHTML(item.category)}</span><span>${escapeHTML(item.angle)}</span><span>${escapeHTML(item.readingTime)}</span></div>
          <time datetime="${escapeHTML(dateTime)}">${escapeHTML(item.dateLabel)} · ${escapeHTML(item.time)}</time>
          <h1>${escapeHTML(item.title)}</h1>
          <p>${escapeHTML(item.deck)}</p>
        </div>
        <div class="article-layout">
          <div class="article-body">
            ${sections}
            <section class="records-section">
              <h2>FAQ</h2>
              <div class="faq-list">
                ${faqMarkup}
              </div>
            </section>
            <section class="source-box">
              <span>Sources</span>
              <p>${escapeHTML(editorialArticlesMeta.rightsNote)}</p>
              <ul class="source-credit-list">
                ${sourceLinks}
              </ul>
            </section>
          </div>
          <aside class="article-sidebar">
            <figure class="profile-photo-card">
              <img src="${escapeHTML(articleVisualPath(item))}" alt="Illustration éditoriale abstraite : ${escapeHTML(item.title)}" loading="eager" decoding="async" />
              <figcaption>Illustration éditoriale originale Parisien 90, sans portrait ni signe de club.</figcaption>
            </figure>
            <span class="section-kicker">À lire aussi</span>
            ${internalLinks}
            <a href="/dossiers-psg/">Tous les dossiers PSG</a>
            <a href="/sources-psg/">Sources PSG</a>
            <a href="/droits-disclaimer/">Droits & disclaimer</a>
          </aside>
        </div>
      </article>
    </main>
    <footer class="site-footer">
      <p>Parisien 90 - dossiers originaux PSG, analyses et histoire du Paris Saint-Germain.</p>
      <a href="/dossiers-psg/">Dossiers PSG</a>
      <a href="/charte-editoriale/">Charte éditoriale</a>
      <a href="/mentions-legales/">Mentions légales</a>
      <a href="/contact-retrait/">Contact</a>
      <a href="/droits-disclaimer/">Droits & disclaimer</a>
    </footer>
    <script type="module" src="/src/site.js"></script>
  </body>
</html>
`;
};

const makeEditorialIndexPage = () => {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${siteUrl}/dossiers-psg/#page`,
        url: `${siteUrl}/dossiers-psg/`,
        name: "Dossiers PSG",
        description: "Articles de fond originaux sur le PSG : anciens joueurs, effectif, histoire, mercato et débats.",
        inLanguage: "fr-FR",
        dateModified: editorialArticlesMeta.updatedAt,
        about: { "@type": "SportsTeam", name: "Paris Saint-Germain" },
        publisher: { "@type": "NewsMediaOrganization", name: "Parisien 90", url: siteUrl }
      },
      {
        "@type": "ItemList",
        name: "Dossiers PSG originaux",
        itemListElement: editorialArticles.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: item.title,
          url: editorialUrl(item)
        }))
      }
    ]
  };
  const cards = editorialArticles
    .map(
      (item) => `<article class="news-card" data-share-title="${escapeHTML(item.title)}" data-share-url="${escapeHTML(editorialPath(item))}">
            <time class="news-date" datetime="${escapeHTML(item.dateTime || `${item.date}T${item.time}:00+02:00`)}">${escapeHTML(item.dateLabel)} · ${escapeHTML(item.time)}</time>
            <div class="news-topline"><span>${escapeHTML(item.category)}</span><strong>${escapeHTML(item.angle)}</strong></div>
            <h3><a href="${escapeHTML(editorialPath(item))}">${escapeHTML(item.title)}</a></h3>
            <p>${escapeHTML(item.deck)}</p>
            <a href="${escapeHTML(editorialPath(item))}">Lire le dossier</a>
          </article>`
    )
    .join("\n");

  return `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Dossiers PSG : analyses, histoire, joueurs et grands débats</title>
    <meta name="description" content="Les dossiers Parisien 90 sur le PSG : portraits de joueurs, histoire du club, analyses de matchs, mercato et grands débats parisiens." />
    <link rel="canonical" href="https://parisien90.com/dossiers-psg/" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <link rel="apple-touch-icon" href="/icons/parisien-90-app-icon.svg" />
    <meta name="theme-color" content="#071426" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="Dossiers PSG : analyses, histoire, joueurs et grands débats" />
    <meta property="og:description" content="Portraits, histoire, matchs, mercato et grands débats autour du PSG." />
    <meta property="og:url" content="https://parisien90.com/dossiers-psg/" />
    <meta property="og:site_name" content="Parisien 90" />
    <meta property="og:locale" content="fr_FR" />
    <meta property="og:image" content="${editorialShareImage}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="Dossiers PSG : analyses, histoire, joueurs et grands débats" />
    <meta name="twitter:description" content="Portraits, histoire, matchs, mercato et grands débats autour du PSG." />
    <meta name="twitter:image" content="${editorialShareImage}" />
    <script type="application/ld+json">${safeJson(jsonLd)}</script>
    <link rel="stylesheet" href="/src/styles.css" />
  </head>
  <body>
    <header class="site-header">
      <a class="brand" href="/" aria-label="Parisien 90"><span class="brand-mark">P90</span><span><strong>Parisien 90</strong><small>PSG live desk</small></span></a>
      <nav class="main-nav" aria-label="Navigation principale">
        <a href="/mercato-psg/">Mercato et transferts PSG</a>
        <a href="/actualite-psg/">Actualité PSG</a>
        <a href="/dossiers-psg/" aria-current="page">Dossiers</a>
        <a href="/viral-psg/">Viral</a>
        <a href="/videos-psg/">Vidéos</a>
        <a href="/calendrier-psg/">Calendrier</a>
        <a href="/joueurs-psg/">Joueurs</a>
        <a href="/records-psg/">Records</a>
        <a href="/histoire-psg/">Histoire</a>
        <a href="/sources-psg/">Sources</a>
      </nav>
    </header>
    <main>
      <nav class="breadcrumb" aria-label="Fil d'Ariane"><a href="/">Accueil</a><span>/</span><span>Dossiers PSG</span></nav>
      <section class="page-hero">
        <span class="section-kicker">Articles de fond · ${escapeHTML(editorialArticlesMeta.displayDate)}</span>
        <h1>Dossiers PSG : analyses originales pour supporters exigeants</h1>
        <p>
          Des articles de fond pour les supporters qui veulent aller plus loin : anciens joueurs, effectif actuel,
          histoire, mercato, débats et récits qui donnent du relief à l'actualité parisienne.
        </p>
      </section>
      <section class="content-section">
        <span class="section-kicker">Ligne éditoriale</span>
        <h2>Original, sourcé, utile et partageable</h2>
        <p>
          Ces dossiers ne recopient pas Wikipedia, les médias ou les fiches officielles. Ils utilisent des sources
          factuelles citées, puis ajoutent un angle Parisien 90 : lecture sportive, débat, contexte historique et
          liens vers les grands dossiers du site.
        </p>
        <div class="method-list">
          <article><strong>Historique</strong><p>Anciennes stars, grands joueurs, records, nationalités et mémoire du club.</p></article>
          <article><strong>Actuel</strong><p>Joueurs, staff, rotation, calendrier, blessures, concurrence et conséquences mercato.</p></article>
          <article><strong>Opinion</strong><p>Sujets qui font discuter sans brouiller la frontière entre fait, analyse et polémique.</p></article>
        </div>
      </section>
      <section class="content-section">
        <span class="section-kicker">Repères PSG</span>
        <h2>Les parcours à garder ouverts pendant la saison</h2>
        <p>
          Un dossier prend plus de valeur quand il se relie au reste de la saison : marché des joueurs, mouvements officiels,
          calendrier des grands matches et chiffres historiques qui replacent chaque débat dans la mémoire parisienne.
        </p>
        ${makePriorityReadingGrid("/mercato-psg/")}
      </section>
      <section class="content-section">
        <div class="section-heading">
          <div><span class="section-kicker">Légende mondiale</span><h2>Ronaldinho au PSG : la porte d'entrée vers les années 2001-2003</h2></div>
          <a class="primary-action compact-action" href="/anciens-joueurs-psg/ronaldinho/">Voir la fiche Ronaldinho</a>
        </div>
        <p>Avant le Ballon d'Or et le FC Barcelone, Ronaldinho a révélé une partie de son génie à Paris. Sa fiche centrale relie son histoire au PSG, les dossiers de fond et la version destinée aux lecteurs brésiliens.</p>
        <div class="topic-grid">
          <a class="topic-card" href="/anciens-joueurs-psg/ronaldinho/"><span>Fiche complète</span><h3>Ronaldinho au PSG</h3><p>Ses années parisiennes, son style, son héritage et les sources utilisées.</p></a>
          <a class="topic-card" href="/dossiers-psg/ronaldinho-psg-genie-trop-tot-arrive/"><span>Analyse</span><h3>Le génie arrivé trop tôt ?</h3><p>Un dossier original sur ce que Paris a vu, gagné et laissé partir.</p></a>
          <a class="topic-card" href="/br/antigos-jogadores-psg/ronaldinho/"><span>Português BR</span><h3>Ronaldinho no PSG</h3><p>A história parisiense de Ronaldinho para o público brasileiro.</p></a>
        </div>
      </section>
      <section class="content-section">
        <div class="section-heading">
          <div>
            <span class="section-kicker">À lire aujourd'hui</span>
            <h2>Les derniers dossiers PSG</h2>
          </div>
          <span class="freshness">${escapeHTML(editorialArticles.length)} dossiers publiés</span>
        </div>
        <div class="hot-grid">
          ${cards}
        </div>
      </section>
    </main>
    <footer class="site-footer"><p>Parisien 90 - dossiers originaux PSG.</p><a href="/actualite-psg/">Actualité PSG</a><a href="/charte-editoriale/">Charte éditoriale</a><a href="/mentions-legales/">Mentions légales</a><a href="/contact-retrait/">Contact</a><a href="/droits-disclaimer/">Droits & disclaimer</a></footer>
    <script type="module" src="/src/site.js"></script>
  </body>
</html>
`;
};

const makeProfilePage = ({ profile, type, path, url, parentPath, parentName }) => {
  const isPlayer = type === "player";
  const isLegend = type === "legend";
  const profileImage = profile.image ? assetUrl(profile.image.url) : heroImage;
  const ronaldinhoSeo = isLegend && profile.id === "ronaldinho"
    ? {
        title: "Ronaldinho PSG (2001-2003) : parcours, matchs et héritage",
        heading: "Ronaldinho au PSG : 2001-2003, matchs et héritage",
        description: "Ronaldinho au PSG de 2001 à 2003 : ses années parisiennes, ses matchs marquants, son style et l'héritage d'une future légende mondiale."
      }
    : null;
  const title = ronaldinhoSeo?.title || (isPlayer
    ? `${profile.name} PSG : fiche joueur, poste, statut et source | Parisien 90`
    : isLegend
      ? `${profile.name} PSG : ancien joueur, histoire et situation actuelle | Parisien 90`
      : `${profile.name} PSG : fiche staff, rôle et mission | Parisien 90`);
  const description = ronaldinhoSeo?.description || (isPlayer
    ? `${profile.name}, ${profile.position} du PSG : numéro ${profile.number}, rôle, statut, point à surveiller et source de mise à jour.`
    : isLegend
      ? `${profile.name}, ancien du PSG : période parisienne, rôle, statut public, situation actuelle et importance dans l'histoire du club.`
      : `${profile.name}, ${profile.role} du staff PSG : mission, statut, point de vigilance et source.`);
  const tags = [
    profile.number ? `N° ${profile.number}` : null,
    profile.position,
    profile.role,
    profile.line,
    profile.status,
    profile.lifeStatus,
    profile.psgPeriod
  ].filter(Boolean);
  const facts = [
    ["Nom", profile.name],
    ["Statut", profile.status || profile.lifeStatus],
    ["Poste", profile.position],
    ["Rôle", profile.role],
    ["Ligne", profile.line],
    ["Numéro", profile.number],
    ["Période PSG", profile.psgPeriod],
    ["Vie actuelle", profile.currentLife],
    ["Point à surveiller", profile.watch],
    ["Requêtes associées", Array.isArray(profile.aliases) ? profile.aliases.join(", ") : profile.aliases],
    ["Photo", profile.image ? `${profile.image.credit} - ${profile.image.license}` : null],
    ["Dernière mise à jour", profile.updatedAt],
    ["Source", profile.source || "Synthèse éditoriale Parisien 90"]
  ].filter(([, value]) => value);
  const photoMarkup = profile.image
    ? `<figure class="profile-photo-card">
              <img src="${escapeHTML(profile.image.url)}" alt="${escapeHTML(profile.image.alt || profile.name)}" loading="eager" decoding="async" />
              <figcaption>
                Photo : <a href="${escapeHTML(profile.image.sourceUrl)}" rel="noopener noreferrer">${escapeHTML(profile.image.credit)}</a>,
                <a href="${escapeHTML(profile.image.licenseUrl)}" rel="noopener noreferrer">${escapeHTML(profile.image.license)}</a>.
                Usage éditorial, aucune affiliation suggérée.
              </figcaption>
            </figure>`
    : "";
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${url}#profile`,
        url,
        name: title,
        description,
        dateModified: newsMeta.updatedAt,
        inLanguage: "fr-FR",
        primaryImageOfPage: profile.image ? { "@type": "ImageObject", url: profileImage, creditText: profile.image.credit, license: profile.image.licenseUrl } : undefined,
        about: {
          "@type": "Person",
          name: profile.name,
          jobTitle: profile.role || profile.position,
          alternateName: Array.isArray(profile.aliases) ? profile.aliases.map(brValue) : brValue(profile.aliases),
          image: profile.image ? profileImage : undefined,
          memberOf: { "@type": "SportsTeam", name: "Paris Saint-Germain" }
        },
        publisher: { "@type": "NewsMediaOrganization", name: "Parisien 90", url: siteUrl }
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: parentName, item: `${siteUrl}${parentPath}` },
          { "@type": "ListItem", position: 3, name: profile.name, item: url }
        ]
      }
    ]
  };
  if (Array.isArray(profile.faq) && profile.faq.length) {
    jsonLd["@graph"].push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: profile.faq.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer }
      }))
    });
  }
  const editorialFocusMarkup = Array.isArray(profile.editorialFocus) && profile.editorialFocus.length
    ? `<h2>${escapeHTML(profile.editorialFocusTitle || `${profile.name} PSG : pourquoi cette fiche compte`)}</h2>
            ${profile.editorialFocus.map((paragraph) => `<p>${escapeHTML(paragraph)}</p>`).join("\n            ")}`
    : "";
  const faqMarkup = Array.isArray(profile.faq) && profile.faq.length
    ? `<h2>FAQ ${escapeHTML(profile.name)} PSG</h2>
            <div class="faq-list">
              ${profile.faq.map((item, index) => `<details${index === 0 ? " open" : ""}>
                <summary>${escapeHTML(item.question)}</summary>
                <p>${escapeHTML(item.answer)}</p>
              </details>`).join("\n              ")}
            </div>`
    : "";

  return `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHTML(title)}</title>
    <meta name="description" content="${escapeHTML(description)}" />
    <link rel="canonical" href="${escapeHTML(url)}" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <link rel="apple-touch-icon" href="/icons/parisien-90-app-icon.svg" />
    <meta name="theme-color" content="#071426" />
    <meta property="og:type" content="profile" />
    <meta property="og:title" content="${escapeHTML(title)}" />
    <meta property="og:description" content="${escapeHTML(description)}" />
    <meta property="og:url" content="${escapeHTML(url)}" />
    <meta property="og:image" content="${escapeHTML(profileImage)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:image" content="${escapeHTML(profileImage)}" />
    <script type="application/ld+json">${safeJson(jsonLd)}</script>
    <link rel="stylesheet" href="/src/styles.css" />
  </head>
  <body>
    <header class="site-header">
      <a class="brand" href="/" aria-label="Parisien 90">
        <span class="brand-mark">P90</span>
        <span><strong>Parisien 90</strong><small>PSG live desk</small></span>
      </a>
      <nav class="main-nav" aria-label="Navigation principale">
        <a href="/mercato-psg/">Mercato et transferts PSG</a>
        <a href="/actualite-psg/">Actualité PSG</a>
        <a href="/dossiers-psg/">Dossiers</a>
        <a href="/viral-psg/">Viral</a>
        <a href="/videos-psg/">Vidéos</a>
        <a href="/calendrier-psg/">Calendrier</a>
        <a href="/joueurs-psg/"${isPlayer || type === "staff" ? ' aria-current="page"' : ""}>Joueurs</a>
        <a href="/records-psg/">Records</a>
        <a href="/histoire-psg/"${isLegend ? ' aria-current="page"' : ""}>Histoire</a>
        <a href="/sources-psg/">Sources</a>
      </nav>
    </header>
    <main>
      <nav class="breadcrumb" aria-label="Fil d'Ariane"><a href="/">Accueil</a><span>/</span><a href="${escapeHTML(parentPath)}">${escapeHTML(parentName)}</a><span>/</span><span>${escapeHTML(profile.name)}</span></nav>
      <article class="profile-page article-page" data-share-title="${escapeHTML(title)}" data-share-url="${escapeHTML(path)}">
        <div class="article-hero">
          <div class="item-tags">${tags.map((tag) => `<span>${escapeHTML(tag)}</span>`).join("")}</div>
          <time datetime="${escapeHTML(newsMeta.updatedAt)}">Mis à jour le ${escapeHTML(profile.updatedAt || newsMeta.displayDate)}</time>
          <h1>${escapeHTML(ronaldinhoSeo?.heading || profile.name)}</h1>
          <p>${escapeHTML(profile.profile || profile.whyMatters || description)}</p>
        </div>
        <div class="article-layout">
          <div class="article-body">
            <h2>Fiche synthèse</h2>
            <dl class="profile-facts is-page">
              ${facts.map(([label, value]) => `<div><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></div>`).join("")}
            </dl>
            <h2>Pourquoi cette fiche compte</h2>
            <p>${escapeHTML(profile.whyMatters || profile.watch || "Cette fiche sert de repère stable pour suivre le rôle public de ce profil dans l'écosystème du Paris Saint-Germain.")}</p>
            <p>Parisien 90 maintient cette page comme une fiche évolutive : elle peut être enrichie par les sources officielles, les communiqués de club, les archives publiques et les informations recoupées.</p>${ronaldinhoSeo ? `
            <section class="profile-answer" aria-labelledby="ronaldinho-reponse"><span class="section-kicker">Réponse rapide</span><h2 id="ronaldinho-reponse">Quand Ronaldinho a-t-il joué au PSG ?</h2><p><strong>Ronaldinho a porté le maillot du PSG de 2001 à 2003.</strong> Paris a accueilli le meneur brésilien avant sa consécration mondiale. Retrouvez aussi <a href="/dossiers-psg/ronaldinho-psg-genie-trop-tot-arrive/">le dossier sur ses années parisiennes</a>, <a href="/dossiers-psg/bresiliens-psg-rai-ronaldinho-neymar-marquinhos/">l'histoire des Brésiliens du PSG</a> et <a href="/br/antigos-jogadores-psg/ronaldinho/" hreflang="pt-BR">la fiche en portugais du Brésil</a>.</p></section>` : ""}
            ${editorialFocusMarkup}
            ${faqMarkup}
            <h2>Sources et mise à jour</h2>
            <p>Cette fiche est actualisée à partir de sources publiques et d'archives vérifiables. Elle se limite aux éléments utiles pour comprendre le parcours du joueur ou du membre du staff au PSG.</p>
          </div>
          <aside class="article-sidebar">
            ${photoMarkup}
            <span class="section-kicker">Continuer</span>
            <a href="/joueurs-psg/">Effectif PSG</a>
            <a href="/mercato-psg/">Mercato et transferts PSG</a>
            <a href="/calendrier-psg/">Calendrier PSG</a>
            <a href="/records-psg/">Records PSG</a>
            <a href="/dossiers-psg/">Dossiers PSG</a>
            <a href="/histoire-psg/">Histoire du PSG</a>
            <a href="/actualite-psg/">Actualité PSG</a>
            <a href="/sources-psg/">Sources utilisées</a>
            <a href="/contact-retrait/">Signaler une correction</a>
          </aside>
        </div>
      </article>
    </main>
    <footer class="site-footer">
      <p>Parisien 90 - fiche PSG indépendante.</p>
      <a href="/charte-editoriale/">Charte éditoriale</a>
      <a href="/droits-disclaimer/">Droits & disclaimer</a>
      <a href="/contact-retrait/">Contact</a>
    </footer>
    <script type="module" src="/src/site.js"></script>
  </body>
  </html>
`;
};

const getProfilePositionGroup = (profile) => {
  const value = `${profile.position || ""} ${profile.role || ""} ${profile.line || ""}`.toLowerCase();
  if (value.includes("gardien")) return "Gardien";
  if (value.includes("défenseur") || value.includes("defenseur") || value.includes("latéral") || value.includes("central")) return "Défenseur";
  if (value.includes("milieu")) return "Milieu";
  if (value.includes("attaquant") || value.includes("ailier") || value.includes("avant-centre")) return "Attaquant";
  return "Joueur de champ";
};

const editorialCountryByName = new Map(
  [
    ["Achraf Hakimi", "Maroc"],
    ["Alain Roche", "France"],
    ["Alex", "Brésil"],
    ["Alphonse Areola", "France"],
    ["Ángel Di María", "Argentine"],
    ["Bernard Lama", "France"],
    ["Blaise Matuidi", "France"],
    ["Carlos Bianchi", "Argentine"],
    ["Christopher Nkunku", "France"],
    ["Claude Makélélé", "France"],
    ["Dani Alves", "Brésil"],
    ["Daniel Bravo", "France"],
    ["David Beckham", "Angleterre"],
    ["David Ginola", "France"],
    ["David Luiz", "Brésil"],
    ["Dominique Baratelli", "France"],
    ["Dominique Bathenay", "France"],
    ["Dominique Rocheteau", "France"],
    ["Edinson Cavani", "Uruguay"],
    ["Ezequiel Lavezzi", "Argentine"],
    ["George Weah", "Liberia"],
    ["Gianluigi Buffon", "Italie"],
    ["Gianluigi Donnarumma", "Italie"],
    ["Guillaume Hoarau", "France"],
    ["Hatem Ben Arfa", "France"],
    ["Javier Pastore", "Argentine"],
    ["Jean-Marc Pilorget", "France"],
    ["Jérémy Ménez", "France"],
    ["Jérôme Rothen", "France"],
    ["Joël Bats", "France"],
    ["Jay-Jay Okocha", "Nigeria"],
    ["Kevin Gameiro", "France"],
    ["Keylor Navas", "Costa Rica"],
    ["Kingsley Coman", "France"],
    ["Kylian Mbappé", "France"],
    ["Laurent Fournier", "France"],
    ["Leandro Paredes", "Argentine"],
    ["Leonardo", "Brésil"],
    ["Lionel Messi", "Argentine"],
    ["Luis Fernandez", "France"],
    ["Lucas Moura", "Brésil"],
    ["Marco Verratti", "Italie"],
    ["Marquinhos", "Brésil"],
    ["Mamadou Sakho", "France"],
    ["Mauro Icardi", "Argentine"],
    ["Maxwell", "Brésil"],
    ["Mikel Arteta", "Espagne"],
    ["Mustapha Dahleb", "Algérie"],
    ["Nenê", "Brésil"],
    ["Neymar", "Brésil"],
    ["Nicolas Anelka", "France"],
    ["Osvaldo Ardiles", "Argentine"],
    ["Ousmane Dembélé", "France"],
    ["Pauleta", "Portugal"],
    ["Paul Le Guen", "France"],
    ["Presnel Kimpembe", "France"],
    ["Raí", "Brésil"],
    ["Ronaldinho Gaúcho", "Brésil"],
    ["Safet Susic", "Bosnie-Herzégovine"],
    ["Salvatore Sirigu", "Italie"],
    ["Sergio Ramos", "Espagne"],
    ["Sylvain Armand", "France"],
    ["Thiago Motta", "Italie"],
    ["Thiago Silva", "Brésil"],
    ["Valdo", "Brésil"],
    ["Vincent Guérin", "France"],
    ["Vitinha", "Portugal"],
    ["Warren Zaïre-Emery", "France"],
    ["Youri Djorkaeff", "France"],
    ["Zlatan Ibrahimovic", "Suède"],
    ["Zoumana Camara", "France"]
  ].map(([name, country]) => [normalizeKey(name), country])
);

const buildAllTimePlayerIndex = (profilePages) => {
  const rows = [];
  const byKey = new Map();

  const addRow = (row) => {
    const key = normalizeKey(row.name);
    if (!key || byKey.has(key)) return;
    byKey.set(key, rows.length);
    rows.push(row);
  };

  allTimePsgPlayers.forEach((player) => {
    addRow({
      ...player,
      profilePath: null,
      profileUrl: null,
      profileType: null,
      sourceName: allTimePsgPlayersMeta.sourceName
    });
  });

  profilePages
    .filter((page) => page.type === "legend" || page.type === "player")
    .forEach((page) => {
      const profile = page.profile;
      const keys = [profile.name, ...(profile.aliases || [])].map(normalizeKey).filter(Boolean);
      const existingIndex = keys.map((key) => byKey.get(key)).find((index) => Number.isInteger(index));
      const existing = Number.isInteger(existingIndex) ? rows[existingIndex] : null;
      const editorialCountry = keys.map((key) => editorialCountryByName.get(key)).find(Boolean);
      const merged = {
        id: slugify(profile.id),
        name: profile.name,
        period: profile.psgPeriod || profile.status || "Période à vérifier",
        positionGroup: getProfilePositionGroup(profile),
        countries: profile.countries || editorialCountry || existing?.countries || "Pays à vérifier",
        source: profile.source || "Synthèse éditoriale Parisien 90",
        sourceName: profile.source || "Parisien 90",
        profilePath: page.path,
        profileUrl: page.url,
        profileType: page.type
      };

      if (Number.isInteger(existingIndex)) {
        rows[existingIndex] = { ...rows[existingIndex], ...merged, source: rows[existingIndex].source };
        keys.forEach((key) => byKey.set(key, existingIndex));
        return;
      }

      addRow(merged);
      const newIndex = rows.length - 1;
      keys.forEach((key) => byKey.set(key, newIndex));
    });

  return rows.sort((a, b) => a.name.localeCompare(b.name, "fr", { sensitivity: "base" }));
};

const makeAllTimePlayersPage = (players) => {
  const profiledCount = players.filter((player) => player.profilePath).length;
  const positions = ["Tous", "Gardien", "Défenseur", "Milieu", "Attaquant", "Joueur de champ", "Poste à vérifier"];
  const countryCounts = new Map();
  players.forEach((player) => {
    splitCountries(player.countries).forEach((country) => {
      const key = countryKey(country);
      if (!key) return;
      const existing = countryCounts.get(key) || { label: country, count: 0 };
      existing.count += 1;
      countryCounts.set(key, existing);
    });
  });
  const countries = Array.from(countryCounts.values()).sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    return a.label.localeCompare(b.label, "fr", { sensitivity: "base" });
  });
  const countryOptions = [{ label: "Tous", value: "all", count: players.length }, ...countries];
  const getCountryCount = (label) => countryCounts.get(countryKey(label))?.count || 0;
  const rows = players
    .map((player) => {
      const sourceLink = String(player.source || "").startsWith("http")
        ? `<a href="${escapeHTML(player.source)}" rel="noopener noreferrer">Wikidata</a>`
        : escapeHTML(player.sourceName || player.source || "Parisien 90");
      const profileLink = player.profilePath
        ? `<a class="table-action" href="${escapeHTML(player.profilePath)}">Fiche longue</a>`
        : sourceLink;
      const rawSearchText = `${player.name} ${player.period} ${player.positionGroup} ${player.countries}`;
      const searchText = `${rawSearchText} ${normalizeKey(rawSearchText)}`.toLowerCase();
      const countryKeys = splitCountries(player.countries).map(countryKey).filter(Boolean);

      return `<tr data-all-time-row data-position="${escapeHTML(player.positionGroup)}" data-profile="${player.profilePath ? "yes" : "no"}" data-country="${escapeHTML(countryKeys.join("|"))}" data-search="${escapeHTML(searchText)}">
                  <td><strong>${escapeHTML(player.name)}</strong></td>
                  <td>${escapeHTML(player.period)}</td>
                  <td>${escapeHTML(player.positionGroup)}</td>
                  <td>${escapeHTML(player.countries)}</td>
                  <td>${profileLink}</td>
                </tr>`;
    })
    .join("\n");
  const itemList = players.slice(0, 300).map((player, index) => ({
    "@type": "ListItem",
    position: index + 1,
    item: {
      "@type": "Person",
      name: player.name,
      url: player.profileUrl || player.source || `${siteUrl}/anciens-joueurs-psg/`
    }
  }));
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${siteUrl}/anciens-joueurs-psg/#collection`,
        url: `${siteUrl}/anciens-joueurs-psg/`,
        name: "Anciens joueurs PSG : liste complète A-Z",
        description: "Index ouvert et enrichi des joueurs passés par le Paris Saint-Germain, avec fiches longues pour les grands noms.",
        inLanguage: "fr-FR",
        dateModified: newsMeta.updatedAt,
        about: { "@type": "SportsTeam", name: "Paris Saint-Germain" },
        publisher: { "@type": "NewsMediaOrganization", name: "Parisien 90", url: siteUrl }
      },
      {
        "@type": "ItemList",
        "@id": `${siteUrl}/anciens-joueurs-psg/#liste-joueurs`,
        name: "Liste des joueurs passés par le PSG",
        numberOfItems: players.length,
        itemListElement: itemList
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${siteUrl}/anciens-joueurs-psg/#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: "Histoire PSG", item: `${siteUrl}/histoire-psg/` },
          { "@type": "ListItem", position: 3, name: "Anciens joueurs PSG", item: `${siteUrl}/anciens-joueurs-psg/` }
        ]
      }
    ]
  };

  return `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Anciens joueurs PSG : liste complète et fiches des légendes</title>
    <meta name="description" content="Recherchez plus de 500 anciens joueurs du PSG et consultez les fiches de Ronaldinho, Messi, Neymar, Mbappé, Zlatan, Beckham, Raí et Pauleta." />
    <link rel="canonical" href="${siteUrl}/anciens-joueurs-psg/" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <link rel="apple-touch-icon" href="/icons/parisien-90-app-icon.svg" />
    <meta name="theme-color" content="#071426" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="Anciens joueurs PSG : liste complète A-Z | Parisien 90" />
    <meta property="og:description" content="Index ouvert des joueurs passés par le PSG, enrichi avec des fiches longues et des repères historiques." />
    <meta property="og:url" content="${siteUrl}/anciens-joueurs-psg/" />
    <meta property="og:image" content="${heroImage}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:image" content="${heroImage}" />
    <script type="application/ld+json">${safeJson(jsonLd)}</script>
    <link rel="stylesheet" href="/src/styles.css" />
  </head>
  <body>
    <header class="site-header">
      <a class="brand" href="/" aria-label="Parisien 90">
        <span class="brand-mark">P90</span>
        <span><strong>Parisien 90</strong><small>PSG live desk</small></span>
      </a>
      <nav class="main-nav" aria-label="Navigation principale">
        <a href="/mercato-psg/">Mercato et transferts PSG</a>
        <a href="/actualite-psg/">Actualité PSG</a>
        <a href="/dossiers-psg/">Dossiers</a>
        <a href="/viral-psg/">Viral</a>
        <a href="/videos-psg/">Vidéos</a>
        <a href="/calendrier-psg/">Calendrier</a>
        <a href="/joueurs-psg/">Joueurs</a>
        <a href="/records-psg/">Records</a>
        <a href="/histoire-psg/" aria-current="page">Histoire</a>
        <a href="/sources-psg/">Sources</a>
      </nav>
    </header>
    <main>
      <nav class="breadcrumb" aria-label="Fil d'Ariane"><a href="/">Accueil</a><span>/</span><a href="/histoire-psg/">Histoire PSG</a><span>/</span><span>Anciens joueurs PSG</span></nav>
      <section class="content-section all-time-index-page">
        <div class="section-heading">
          <div>
            <span class="section-kicker">Mémoire PSG</span>
            <h1>Anciens joueurs PSG : la liste complète A-Z</h1>
          </div>
          <span class="freshness">${escapeHTML(players.length)} entrées</span>
        </div>
        <p>
          La base Parisien 90 combine les fiches longues éditoriales et une extraction ouverte Wikidata sous licence CC0.
          Elle couvre les recherches Messi PSG, Neymar PSG, Mbappé PSG, Ronaldinho PSG, Zlatan PSG, Beckham PSG et les noms moins visibles qui font l'épaisseur historique du club.
          Pour les chiffres d'histoire, consultez aussi la page <a href="/records-psg/">records PSG</a>. Pour relier ces noms au présent,
          ouvrez aussi <a href="/mercato-psg/">mercato et transferts PSG</a> et
          <a href="/calendrier-psg/">calendrier PSG</a>.
        </p>
        <div class="metric-strip all-time-metrics">
          <article><strong>${escapeHTML(players.length)}</strong><span>joueurs indexés</span></article>
          <article><strong>${escapeHTML(profiledCount)}</strong><span>fiches longues liées</span></article>
          <article><strong>${escapeHTML(getCountryCount("Brésil"))}</strong><span>Brésiliens repérés</span></article>
          <article><strong>${escapeHTML(getCountryCount("Argentine"))}</strong><span>Argentins repérés</span></article>
          <article><strong>${escapeHTML(getCountryCount("France"))}</strong><span>Français repérés</span></article>
          <article><strong>CC0</strong><span>base ouverte Wikidata</span></article>
        </div>
        <div class="interactive-toolbar all-time-toolbar">
          <label class="control-field">Recherche
            <input type="search" placeholder="Messi, Neymar, Mbappé, Rai..." data-all-time-search />
          </label>
          <label class="control-field">Poste
            <select data-all-time-position>
              ${positions.map((position) => `<option value="${escapeHTML(position)}">${escapeHTML(position)}</option>`).join("")}
            </select>
          </label>
          <label class="control-field">Pays
            <select data-all-time-country>
              ${countryOptions.map((country) => `<option value="${escapeHTML(country.value || countryKey(country.label))}">${escapeHTML(country.label)}${country.count ? ` (${escapeHTML(country.count)})` : ""}</option>`).join("")}
            </select>
          </label>
          <label class="control-field">Fiches
            <select data-all-time-profile>
              <option value="all">Tous</option>
              <option value="yes">Avec fiche longue</option>
              <option value="no">À enrichir</option>
            </select>
          </label>
          <span class="freshness" data-all-time-count>${escapeHTML(players.length)} joueurs affichés</span>
        </div>
        <div class="table-scroll all-time-table-wrap">
          <table class="all-time-table" data-all-time-table>
            <caption>Index Parisien 90 des joueurs passés par le PSG</caption>
            <thead>
              <tr>
                <th>Joueur</th>
                <th>Période PSG</th>
                <th>Poste</th>
                <th>Pays</th>
                <th>Source / fiche</th>
              </tr>
            </thead>
            <tbody>
${rows}
            </tbody>
          </table>
        </div>
        <p class="source-note">
          Source ouverte : <a href="${escapeHTML(allTimePsgPlayersMeta.sourceUrl)}" rel="noopener noreferrer">${escapeHTML(allTimePsgPlayersMeta.sourceName)}</a>, licence ${escapeHTML(allTimePsgPlayersMeta.sourceLicense)}.
          Les compteurs par pays sont calculés depuis les nationalités publiques de la base ; un joueur à double nationalité peut donc apparaître dans plusieurs filtres.
          Les périodes et statuts sont consolidés progressivement avec PSG.fr, HistoireduPSG et les archives publiques ; les fiches longues sont des synthèses originales Parisien 90.
        </p>
      </section>
    </main>
    <footer class="site-footer">
      <p>Parisien 90 est un média indépendant consacré au PSG. Aucun lien officiel avec le Paris Saint-Germain.</p>
      <nav>
        <a href="/mentions-legales/">Mentions légales</a>
        <a href="/confidentialite/">Confidentialité</a>
        <a href="/cookies/">Cookies</a>
        <a href="/contact-retrait/">Contact / retrait</a>
        <a href="/droits-disclaimer/">Droits & disclaimer</a>
      </nav>
    </footer>
    <script type="module" src="/src/site.js"></script>
  </body>
</html>
`;
};

const brDateLabel = (label) =>
  String(label || "")
    .replace(/^1er\s+/, "1 ")
    .replace("janvier", "janeiro")
    .replace("février", "fevereiro")
    .replace("mars", "março")
    .replace("avril", "abril")
    .replace("mai", "maio")
    .replace("juin", "junho")
    .replace("juillet", "julho")
    .replace("août", "agosto")
    .replace("septembre", "setembro")
    .replace("octobre", "outubro")
    .replace("novembre", "novembro")
    .replace("décembre", "dezembro")
    .replace(/^(\d{1,2}) ([a-zç]+) (\d{4})$/i, "$1 de $2 de $3");

const brStatusLabel = (value) =>
  String(value || "")
    .replace("Terminé", "Encerrado")
    .replace("Programmé", "Marcado")
    .replace("Horaire à confirmer", "Horário a confirmar")
    .replace("Tirage à venir", "Sorteio a definir")
    .replace("Si qualification", "Se o PSG se classificar")
    .replace("À confirmer", "A confirmar");

const brCompetitionLabel = (value) =>
  String(value || "")
    .replace("Entraîneurs", "Treinadores")
    .replace("Féminines", "Feminino")
    .replace("Sélections", "Seleções")
    .replace("Transferts", "Transferências")
    .replace("Vérification", "Verificação")
    .replace("Formation", "Base")
    .replace("Supporters", "Torcedores")
    .replace("Histoire", "História")
    .replace("Jeunes", "Jovens")
    .replace("Santé", "Saúde")
    .replace("Anciens", "Ídolos")
    .replace("Analyse", "Análise")
    .replace("Joueurs", "Jogadores")
    .replace("Tactique", "Tática")
    .replace("Économie", "Economia")
    .replace("Rumeurs", "Rumores")
    .replace("Groupe", "Grupo")
    .replace("Match", "Jogo")
    .replace("Europe", "Europa")
    .replace("Calendrier", "Calendário")
    .replace("Effectif", "Elenco")
    .replace("Staff", "Comissão")
    .replace("Joueur", "Jogador")
    .replace("Ancien", "Ídolo")
    .replace("Mercato", "Mercado")
    .replace("Amical", "Amistoso")
    .replace("Ligue des champions", "Liga dos Campeões")
    .replace("Supercoupe de l'UEFA", "Supercopa da UEFA")
    .replace("Trophée des Champions", "Troféu dos Campeões")
    .replace("Coupe de France", "Copa da França");

const brPlaceLabel = (value) =>
  String(value || "")
    .replace("Domicile", "Casa")
    .replace("Extérieur", "Fora")
    .replace("Neutre", "Neutro")
    .replace("À confirmer", "A confirmar");

const brReliabilityLabel = (value) =>
  String(value || "")
    .replace("Analyse Parisien 90 — calendrier officiel", "Análise Parisien 90 — calendário oficial")
    .replace("Analyse Parisien 90 — source officielle", "Análise Parisien 90 — fonte oficial")
    .replace("Officiel — calendrier Ligue 1", "Oficial — calendário da Ligue 1")
    .replace("Officiel — calendrier européen", "Oficial — calendário europeu")
    .replace("Officiel — calendrier", "Oficial — calendário")
    .replace("Officiel — résultat", "Oficial — resultado")
    .replace("Chiffres officiels et estimations externes attribuées", "Números oficiais e estimativas externas atribuídas")
    .replace("Sources officielles CBF, Santos et PSG", "Fontes oficiais da CBF, do Santos e do PSG")
    .replace("Fait officiel, analyse prudente", "Fato oficial, análise prudente")
    .replace("Programme officiel, analyse", "Programação oficial, análise")
    .replace("Effectif officiel, analyse", "Elenco oficial, análise")
    .replace("Correction datée", "Correção datada")
    .replace("Analyse externe — source citée", "Análise externa — fonte citada")
    .replace("Analyse, aucune négociation affirmée", "Análise, nenhuma negociação afirmada")
    .replace("Tableau de suivi — statuts à vérifier dossier par dossier", "Painel de acompanhamento — status verificado caso a caso")
    .replace("Très fort", "Muito forte")
    .replace("Rumeur recoupée", "Rumor verificado")
    .replace("À suivre", "Acompanhar")
    .replace("À vérifier", "Verificar")
    .replace("Analyse", "Análise")
    .replace("Officiel", "Oficial")
    .replace("officiel", "oficial")
    .replace("conférence", "coletiva")
    .replace("Conférence", "Coletiva")
    .replace("Rumeur solide", "Rumor consistente")
    .replace("rumeur solide", "rumor consistente")
    .replace("à confirmer", "a confirmar")
    .replace("attendue", "esperada")
    .replace("attendu", "esperado");

const brSourceLabel = (value) =>
  String(value || "")
    .replace("Parisien 90 — analyse économique sourcée", "Parisien 90 — análise econômica com fontes")
    .replace("Parisien 90 — analyse sourcée", "Parisien 90 — análise com fontes")
    .replace("Parisien 90 — dossier sourcé", "Parisien 90 — dossiê com fontes");

const brStoryTranslations = [
  ...generatedBrStoryTranslations,
  ...brNewsTranslations20261010,
  ...brNewsTranslations20261009,
  ...brNewsTranslations20261008,
  ...brNewsTranslations20261007,
  {
    id: "luis-enrique-psg-semaine-le-mans-city-gestion-reprise-octobre-2026",
    title: "Luis Enrique diante da semana-armadilha: preparar o Le Mans sem jogar antes contra o Manchester City",
    summary: "Três treinos fechados, coletiva na sexta-feira e dois jogos em quatro dias: o PSG precisa reconstruir seu coletivo depois da Data Fifa sem tratar a Ligue 1 como simples preparação europeia.",
    sections: [
      {
        title: "Uma retomada organizada longe do barulho",
        paragraphs: [
          "A programação oficial do Paris Saint-Germain estabelece três treinos fechados nos dias 6, 7 e 8 de outubro. Luis Enrique falará na sexta-feira, 9 de outubro, às 13h, antes de uma atividade com os primeiros quinze minutos abertos à imprensa às 17h. No sábado, dia 10, o PSG receberá o Le Mans às 20h45 no Parc des Princes. O desenho da semana é claro: primeiro trabalhar, depois comunicar e, por fim, voltar à competição diante da torcida.",
          "Não é necessário transformar cada sessão fechada em um segredo tático. Treinos sem acesso público são comuns no futebol de alto nível. Nesta semana, o ponto principal é reunir um elenco espalhado pelas seleções. Os atletas retornam com diferentes cargas de minutos, viagens, fusos e níveis de recuperação. Antes de escolher a escalação, a comissão precisa avaliar cada jogador, reconstruir relações em campo e entender quem está pronto para começar, entrar durante o jogo ou apenas avançar no processo de recuperação."
        ]
      },
      {
        title: "Le Mans vale três pontos, não é um treino para a Champions",
        paragraphs: [
          "O Manchester City aparece no calendário apenas quatro dias depois do Le Mans. Mesmo assim, os pontos da Ligue 1 não perdem valor porque uma grande noite europeia está próxima. O PSG retorna de uma pausa internacional e precisa recuperar ritmo no Parc diante de um adversário que pode explorar qualquer distração. Luis Enrique terá de alcançar intensidade competitiva sem exigir que todos os titulares atuem como se o jogo de sábado já fosse uma decisão de Liga dos Campeões.",
          "A melhor preparação para a Inglaterra é uma atuação nacional séria. Paris deve circular a bola com velocidade, pressionar em bloco e proteger as perdas sem deixar o campo aberto. Esses princípios podem ser levados para Manchester, mesmo que o adversário, a pressão e a velocidade sejam diferentes. Se o PSG depender apenas de uma jogada individual para vencer o Le Mans, o placar poderá esconder problemas. O desempenho mostrará se as distâncias coletivas sobreviveram à Data Fifa."
        ]
      },
      {
        title: "Como montar um time com retornos desiguais",
        paragraphs: [
          "Um jogador que volta de uma longa viagem pode estar liberado pelo departamento médico sem ter a condição ideal para iniciar. Outro, que permaneceu no Campus PSG, pode apresentar mais frescor físico, mas menos ritmo de jogo. A gestão não consiste em separar titulares cansados e reservas descansados. Ela precisa combinar diferentes níveis de disponibilidade e preservar uma base capaz de sustentar a equipe: goleiro, defesa central e meio-campo podem garantir continuidade ao redor de peças utilizadas por períodos diferentes.",
          "Luis Enrique também pode dividir responsabilidades. Um titular pode atuar por uma hora, um jovem pode começar cercado de experiência e um atacante pode entrar quando os espaços aumentarem. Essa flexibilidade não deve virar rotação automática. O placar, a qualidade da pressão e a capacidade de controlar o jogo precisam orientar as substituições. A gestão mais inteligente responde ao que acontece no gramado, em vez de obedecer a um roteiro fechado elaborado vários dias antes."
        ]
      },
      {
        title: "A primeira escolha será o ritmo da partida",
        paragraphs: [
          "Paris terá de decidir se pressiona alto desde o início ou se reconstrói o controle progressivamente por meio da posse. As duas ideias podem coexistir, desde que todos reconheçam os mesmos sinais. Uma corrida isolada do centroavante não forma uma pressão eficiente; ela apenas abre uma linha de passe atrás dele. Quando o ataque sobe junto, apoiado pelos meio-campistas e por uma defesa compacta, o time encurta o campo, recupera mais perto do gol e reduz o desgaste provocado por perseguições longas.",
          "A posse também precisa ter objetivo. Trocar passes diante de um bloco parado não prepara ninguém para enfrentar o City. O PSG deve atrair um marcador, fixar uma linha e encontrar o jogador entre setores ou liberar o lateral no momento certo. Contra o Le Mans, será possível observar a velocidade das decisões e a ocupação da área. Esses detalhes parecem menos espetaculares do que uma mudança de esquema, mas formam a base do trabalho cotidiano de Luis Enrique."
        ]
      },
      {
        title: "O City obriga Paris a pensar antes de perder a bola",
        paragraphs: [
          "A visita a Manchester em 14 de outubro exigirá uma proteção muito forte das próprias jogadas ofensivas. O City tem qualidade para escapar de uma pressão incompleta e atacar o espaço deixado pelos laterais. Por isso, o PSG precisa organizar a cobertura já contra o Le Mans. Quando um lado avança, o meio-campista oposto e os zagueiros devem estar posicionados para atrasar uma transição. Essa prevenção não reduz a ambição ofensiva; ela permite atacar com mais segurança e repetir movimentos sem medo.",
          "O erro seria alterar todo o plano de sábado para tentar imitar o jogo da Champions. Le Mans e Manchester City apresentarão contextos diferentes, e nenhum adversário pode ser reproduzido. Luis Enrique pode, porém, cobrar os mesmos hábitos: reação imediata à perda, fechamento do corredor central, comunicação entre lateral e ponta e saída limpa quando houver pressão. O treinador não prepara somente uma escalação para a Europa. Ele prepara respostas coletivas que precisam funcionar contra vários estilos."
        ]
      },
      {
        title: "A coletiva de sexta dará referências, não a escalação",
        paragraphs: [
          "A entrevista de 9 de outubro poderá esclarecer o estado de espírito do elenco e talvez oferecer informações sobre a disponibilidade dos jogadores. Ela não deve ser tratada como exercício de adivinhação. Luis Enrique costuma proteger suas escolhas, e os dados médicos pertencem primeiro ao clube. Uma observação genérica sobre cansaço ou concorrência não confirma presença entre os titulares. As referências definitivas serão a lista de relacionados e, depois, a escalação oficial.",
          "O discurso ainda será importante para entender a prioridade da semana. O treinador pode lembrar que o Le Mans tem peso completo na tabela, destacar a energia da volta ao Parc ou abordar a recuperação dos atletas convocados. Esses temas ajudam a compreender sua preparação mental. Qualquer declaração precisa ser apresentada com palavras e contexto corretos, sem transformar uma resposta prudente em anúncio de uma decisão que ele não tomou publicamente."
        ]
      },
      {
        title: "O que observar em campo contra o Le Mans",
        paragraphs: [
          "Mais do que procurar pistas sobre o onze de Manchester, vale observar comportamentos. O PSG consegue pressionar com três linhas próximas? Os laterais sobem ao mesmo tempo ou alternam? Quem protege o centro quando Vitinha ou João Neves avança? Quantos jogadores chegam à área quando a bola entra pelo lado? Essas perguntas revelam o funcionamento do time. Uma resposta repetida durante noventa minutos vale mais do que um lance bonito isolado ou uma formação registrada apenas no início.",
          "Também será necessário analisar a reação às dificuldades. Se o Le Mans escapar da primeira pressão, Paris recompõe ou continua perseguindo individualmente? Se o adversário fechar o centro, o time acelera pelos lados ou cruza sem preparação? Se o gol demora, os jogadores preservam a estrutura ou ocupam todos a mesma zona? A maturidade de um grande clube aparece quando o plano enfrenta resistência e continua produzindo soluções sem virar ansiedade."
        ]
      },
      {
        title: "A leitura do Parisien 90 Brasil",
        paragraphs: [
          "O debate público se concentrará nos jogadores poupados e nos titulares escolhidos. O trabalho de Luis Enrique deve ser avaliado de maneira mais ampla. O PSG precisa vencer o Le Mans, recuperar seus automatismos e chegar a Manchester com energia suficiente para defender sua identidade. Cumprir apenas um desses objetivos deixaria um problema: ganhar sem jogar bem mantém dúvidas; pensar no City e negligenciar a Ligue 1 seria um erro; preservar todos poderia retirar o ritmo necessário para a Champions.",
          "A semana oferece um teste direto do método parisiense. A comissão possui vários dias no Campus, um elenco numeroso e uma partida em casa antes da viagem à Inglaterra. A questão não é escolher entre Le Mans e City, mas construir continuidade entre os dois compromissos. Se Paris mostrar organização no sábado e conseguir elevar a intensidade na quarta-feira, a retomada terá alcançado o equilíbrio esperado de um clube que disputa todas as competições para vencer."
        ]
      }
    ]
  },
  {
    id: "valorisation-psg-marque-entreprise-chiffre-affaires-2026",
    title: "Valor do PSG: 1,5 bilhão, 5 bilhões ou 837 milhões? O que cada número realmente mede",
    summary: "A Brand Finance avalia a marca PSG em 1,5 bilhão de euros, a Forbes estima a empresa em cerca de 5 bilhões e o clube anuncia receita de 837 milhões. Os três indicadores respondem a perguntas diferentes.",
    sections: [
      {
        title: "Três números que não medem a mesma coisa",
        paragraphs: [
          "O debate sobre o valor do PSG costuma colocar 837 milhões de euros, 1,5 bilhão de euros e aproximadamente 5 bilhões de euros lado a lado, como se fossem estimativas concorrentes. Não são. Os 837 milhões correspondem à receita anunciada pelo clube para a temporada 2024-2025. O 1,5 bilhão mede o valor de marca estimado pela Brand Finance em 2026. Os cerca de 5 bilhões representam a avaliação empresarial publicada pela Forbes.",
          "O primeiro indicador mostra quanto a atividade gerou durante um período. O segundo tenta isolar a força econômica ligada ao nome, à reputação e à capacidade comercial da marca. O terceiro estima o conjunto esportivo e empresarial segundo uma metodologia externa. Somar esses valores não faria sentido. Compará-los só é útil quando definição, data e fonte permanecem claramente identificadas."
        ]
      },
      {
        title: "837 milhões de euros: a receita gerada pelo clube",
        paragraphs: [
          "O PSG anunciou receita recorde de 837 milhões de euros para 2024-2025. O comunicado detalha 367 milhões em receitas comerciais e 175 milhões provenientes dos dias de jogo. Também destaca que o faturamento cresceu mais de oito vezes desde 2011, quando estava em 99 milhões de euros. Esse número mede a atividade anual e não o preço pelo qual o clube poderia ser vendido.",
          "O clube informa ainda que a folha salarial ficou abaixo de 65% da receita. A proporção ajuda a observar o peso dos salários na operação, mas não resume a rentabilidade. Para avaliar toda a saúde financeira, seria necessário conhecer despesas, amortizações, resultado líquido e fluxo de caixa. O comunicado oficial é uma fonte sólida sobre os números divulgados pelo PSG, mas não substitui demonstrações financeiras completas."
        ]
      },
      {
        title: "1,5 bilhão de euros: o valor da marca PSG",
        paragraphs: [
          "A Brand Finance estima a marca Paris Saint-Germain em 1,5 bilhão de euros em 2026, uma alta de 10%, e coloca o clube na quinta posição mundial entre as marcas do futebol. A consultoria avalia um ativo intangível: a capacidade do nome PSG de sustentar receitas, patrocínios, preferência do público e visibilidade internacional. Estádio, contratos dos atletas e caixa não são sinônimos desse valor.",
          "O indicador ajuda a entender por que os resultados em campo são apenas parte da equação. Audiência global, distribuição de produtos, parceiros e relevância cultural fortalecem a marca. A Brand Finance também aponta uma vantagem muito grande do PSG sobre os demais clubes franceses. Ainda assim, trata-se de uma modelagem dependente de premissas. Não é um preço garantido nem uma proposta de compra."
        ]
      },
      {
        title: "Cerca de 5 bilhões de euros: a estimativa empresarial",
        paragraphs: [
          "A Forbes classificou o PSG como o quinto clube mais valioso do mundo em 2026, com avaliação de 5,8 bilhões de dólares, aproximadamente 5 bilhões de euros na conversão apresentada. O veículo associa essa estimativa a uma receita de 837 milhões de euros e a um resultado operacional estimado em 73 milhões. Aqui, o objetivo é medir o conjunto da empresa esportiva, e não somente a marca.",
          "Uma avaliação empresarial pode considerar força das receitas, perspectivas, propriedade intelectual, ativos e ambiente competitivo, além da dívida conforme a metodologia. A Forbes menciona uma relação dívida-valor de 1%. Como em qualquer ranking externo, o termo correto é estimativa. Somente uma negociação real, com condições e perímetro definidos, produziria um preço efetivamente pago."
        ]
      },
      {
        title: "Por que a força comercial pesa tanto",
        paragraphs: [
          "Os 367 milhões de euros em receitas comerciais anunciados pelo PSG formam uma base decisiva. Patrocínios, licenciamento, lojas e ações internacionais reduzem a dependência exclusiva dos direitos de transmissão. Essa diversificação ajuda a explicar como um clube francês se aproxima das maiores potências econômicas europeias, apesar de atuar em um mercado doméstico menos remunerador do que a Premier League.",
          "A força comercial precisa continuar ligada à credibilidade esportiva. Grandes campanhas europeias ampliam exposição, bilheteria e interesse de patrocinadores. Uma temporada decepcionante pode enfraquecer o crescimento se a marca não preservar sua atração. O modelo parisiense tenta transformar resultados em uma relação duradoura com os torcedores, e não em um pico de visibilidade limitado a algumas semanas."
        ]
      },
      {
        title: "Parc des Princes e a receita dos dias de jogo",
        paragraphs: [
          "O clube anuncia 175 milhões de euros em receitas de dias de jogo e uma longa sequência de partidas com ingressos esgotados. O desempenho mostra a força da demanda em torno do PSG, mas também expõe uma limitação estrutural: capacidade e exploração do estádio determinam o número de bilhetes, áreas de hospitalidade e serviços disponíveis. O debate sobre infraestrutura é, portanto, diretamente econômico.",
          "Aumentar receitas não significa apenas elevar preços. Experiência, recepção, tempo de permanência e ofertas corporativas também contam. Qualquer evolução precisa preservar acesso e identidade popular. Um estádio mais rentável, mas distante de sua torcida, poderia enfraquecer justamente a marca que pretende valorizar. O desafio é desenvolver o ativo sem transformar o torcedor apenas em uma linha de faturamento."
        ]
      },
      {
        title: "A leitura do Parisien 90 Brasil",
        paragraphs: [
          "Os três indicadores concordam em um ponto: o PSG pertence ao primeiro grupo econômico do futebol mundial. Eles não permitem afirmar que o clube possui 837 milhões de euros em caixa, que sua marca poderia ser vendida isoladamente por 1,5 bilhão ou que um comprador pagaria automaticamente 5 bilhões. Cada número segue uma metodologia e deve permanecer ligado à sua fonte.",
          "A melhor maneira de acompanhar a economia parisiense é observar tendências: evolução da receita, participação comercial, folha salarial, bilheteria e avaliações externas ao longo de vários anos. Uma alta isolada chama atenção; crescimento contínuo demonstra um modelo. Em 2026, Paris possui marca global e receita recorde. O próximo teste será transformar essa escala em estabilidade financeira e esportiva sem perder o vínculo com sua cidade e sua torcida."
        ]
      },
      {
        title: "Fontes e caminhos para continuar a leitura",
        paragraphs: [
          "Os dados de receita, receitas comerciais, dias de jogo e folha salarial vêm do comunicado econômico oficial do Paris Saint-Germain, disponível também em português. A avaliação de marca pertence à Brand Finance. A estimativa empresarial é da Forbes. São fontes diferentes, com objetivos diferentes, e essa atribuição precisa acompanhar qualquer reprodução dos números.",
          "Para entender como a economia se conecta ao projeto esportivo, o leitor pode consultar o mercado do PSG, o calendário completo, o elenco atual e a história do clube na edição brasileira. Esses caminhos ajudam a relacionar investimento, desempenho e construção de marca sem confundir rumor, opinião e informação confirmada."
        ]
      }
    ]
  },
  {
    id: "composition-psg-le-mans-repetition-manchester-city-octobre-2026",
    title: "PSG x Le Mans: o ensaio tático ideal antes do Manchester City?",
    summary: "Quatro dias antes de enfrentar o City, o PSG precisa recuperar a saída de bola, a pressão coordenada e a proteção dos laterais. O Le Mans será um jogo real de Ligue 1 e o primeiro teste tático de outubro.",
    sections: [
      {
        title: "O calendário traz dois jogos, não um jogo e um treino",
        paragraphs: [
          "O Paris Saint-Germain recebe o Le Mans em 10 de outubro e visita o Manchester City no dia 14. A proximidade entre as partidas convida a tratar a primeira como uma preparação para a segunda, mas esse seria o erro inicial. Paris volta de uma Data Fifa, reencontra atletas em momentos diferentes e precisa recuperar seus automatismos diante da própria torcida. Os pontos da Ligue 1 têm valor completo, assim como a qualidade da atuação.",
          "Luis Enrique pode, ao mesmo tempo, usar o encontro para reconstruir princípios que serão necessários na Inglaterra: oferecer três linhas de passe na saída, fechar o corredor central depois de perder a bola e conservar amplitude para esticar a primeira pressão. Os nomes e a intensidade do adversário serão diferentes, mas as distâncias entre os parisienses devem permanecer reconhecíveis. A melhor preparação para o City será uma atuação séria, e não uma escalação montada apenas para enviar sinais."
        ]
      },
      {
        title: "A saída de bola precisa responder a dois cenários",
        paragraphs: [
          "Diante do Le Mans, o PSG pode encontrar um bloco médio que escolhe quando avançar. O Manchester City tende a perseguir a primeira construção com mais agressividade e a transformar um passe ruim perto da área em finalização. Paris precisa responder aos dois cenários com uma estrutura comum: zagueiros abertos, um meio-campista disponível atrás da primeira linha rival e o goleiro integrado como opção real. Circular devagar, sem provocar nenhum movimento, não basta.",
          "A posição do volante mais recuado será decisiva. Quando ele desce entre os zagueiros, a equipe protege a primeira fase, mas pode perder uma solução mais alta. Quando permanece por dentro, atrai um marcador e libera um defensor, aceitando um controle mais arriscado. O duelo com o Le Mans oferece repetições para essa escolha. Contra o City, qualquer hesitação pode ser punida, porque a pressão transforma uma orientação corporal ruim em chance clara em poucos segundos."
        ]
      },
      {
        title: "Os laterais precisam atacar sem abrir duas avenidas",
        paragraphs: [
          "Achraf Hakimi e Nuno Mendes dão ao PSG uma potência rara pelos lados. Suas projeções podem empurrar o Le Mans para trás e criar superioridade perto da área. O problema aparece quando os dois avançam ao mesmo tempo e a bola é perdida no centro. A proteção precisa existir antes do passe ofensivo: um meio-campista cobre, um zagueiro antecipa e o ponta do lado oposto fica pronto para atrasar a transição.",
          "Contra o Manchester City, essa disciplina será ainda mais importante. O adversário procura o espaço abandonado com jogadores capazes de conduzir ou acertar uma inversão longa. Paris não precisa retirar a ambição de seus laterais. Precisa decidir quem avança, quem equilibra e como o desenho muda atrás da jogada. O jogo de 10 de outubro pode transformar essas coberturas em hábitos, para que elas não dependam de uma ordem gritada quando a velocidade aumentar."
        ]
      },
      {
        title: "A escalação deve misturar ritmo e recuperação",
        paragraphs: [
          "A volta dos convocados impede que exista, desde já, um onze indiscutível. Os jogadores que atuaram na Europa, na América do Sul e na África não terão as mesmas viagens nem a mesma carga. Uma equipe formada apenas por quem está descansado pode perder entrosamento. Um time repleto de titulares cansados prepararia mal a semana. Luis Enrique terá de misturar os dois grupos, manter uma coluna vertebral e entregar responsabilidades verdadeiras às opções de rotação.",
          "O banco também terá função tática. Alguns titulares podem entrar durante meia hora para recuperar referências coletivas. Jovens podem começar e terminar cercados por experiência. A ordem das substituições deve responder ao placar, e não a um roteiro imutável. Se o PSG estiver na frente, será possível testar o controle sem recuar. Se o jogo permanecer fechado, os reservas precisarão aumentar o ritmo sem transformar a equipe em uma soma desorganizada de atacantes."
        ]
      },
      {
        title: "Pressionar o Le Mans como Paris deseja pressionar o City",
        paragraphs: [
          "A pressão não depende do tamanho do adversário. Ela nasce de sinais reconhecidos por todos: passe para um jogador de costas, domínio orientado para a lateral ou bola alta difícil de controlar. Contra o Le Mans, o PSG precisa recuperar essa coordenação desde os primeiros minutos. Um atacante correndo sozinho abre uma saída simples nas suas costas. Três jogadores avançando juntos encurtam o campo e permitem que a defesa permaneça perto do meio.",
          "O City oferecerá menos gatilhos evidentes e possui mais atletas capazes de escapar do primeiro duelo. Por isso, a repetição deve avaliar a reação coletiva, não apenas o número de recuperações. Onde fica o meio-campista do lado oposto? Quem bloqueia o passe interior? Até que altura a defesa acompanha? Essas respostas definem se a pressão parisiense será uma arma ou um convite para o rival atacar o espaço vazio."
        ]
      },
      {
        title: "A posse precisa terminar com presença na área",
        paragraphs: [
          "O PSG pode dominar a bola e produzir pouco se todos os atacantes vierem recebê-la no pé. Contra uma defesa baixa, a amplitude só cria perigo quando alguém ataca a zona de finalização. Movimentos cruzados, presença no segundo poste e chegada de um meio-campista devem acompanhar os dribles. A ocupação da área será um indicador mais útil do que a contagem bruta de chutes contra o Le Mans.",
          "O mesmo princípio prepara o jogo na Inglaterra. Paris provavelmente terá menos posses e precisará valorizar cada ataque instalado no campo rival. Uma linha ofensiva distribuída em alturas diferentes pode conservar a bola, sofrer uma falta ou concluir a jogada. Se todos ocuparem a mesma faixa, a pressão fica mais simples. A comissão técnica deve buscar uma divisão clara: um jogador fixa, outro conecta e um terceiro ataca o espaço."
        ]
      },
      {
        title: "Uma escalação de princípios, não uma previsão fechada",
        paragraphs: [
          "Sem os dados físicos da comissão técnica e antes do encerramento completo da janela internacional, apresentar uma escalação como certeza seria artificial. A lógica sugere um time misto: goleiro participando da construção, zagueiros complementares, pelo menos um lateral oferecendo amplitude, um organizador no meio, um jogador de corrida e um ataque capaz de combinar criação com ocupação da área. Os nomes dependerão da recuperação observada no Campus PSG.",
          "Nossa leitura é que o Le Mans deve ser o ensaio dos comportamentos, nunca uma cópia antecipada dos onze titulares. Paris ganhará tempo se reservas e titulares falarem o mesmo idioma tático. Saída sob pressão, cobertura dos laterais e pressão coordenada são os três pontos para acompanhar. Se eles aparecerem em 10 de outubro, o PSG chegará a Manchester não apenas descansado, mas novamente conectado como equipe."
        ]
      },
      {
        title: "O que o torcedor brasileiro deve observar",
        paragraphs: [
          "O primeiro sinal estará nos cinco minutos depois de cada perda de bola. Se o PSG recuperar rapidamente ou obrigar o adversário a jogar longo, a estrutura estará funcionando. O segundo será a posição dos laterais quando a jogada acontece no lado oposto. O terceiro será a quantidade de jogadores que entram na área sem abandonar a proteção. Esses detalhes ajudam a ler a partida para além do placar.",
          "Também será importante separar fato de projeção. O calendário de Le Mans e Manchester City está confirmado pelas fontes oficiais; a escalação ainda não. Qualquer discussão sobre titulares deve permanecer como análise até a publicação do grupo e do onze. Essa prudência não enfraquece o debate. Ela permite discutir tática com profundidade sem transformar uma hipótese em notícia."
        ]
      }
    ]
  },
  {
    id: "jeunes-psg-doue-zaire-emery-mayulu-dro-minutes-2026",
    title: "Jovens do PSG: Doué, Zaïre-Emery, Mayulu e Dro terão minutos suficientes?",
    summary: "O elenco oficial reúne quatro jovens que já estão perto do time titular, mas vivem etapas diferentes. A maratona de outubro precisa oferecer funções claras e minutos de qualidade, não apenas participações dispersas.",
    sections: [
      {
        title: "Quatro jovens, quatro caminhos diferentes",
        paragraphs: [
          "Désiré Doué, Warren Zaïre-Emery, Senny Mayulu e Dro Fernández costumam aparecer juntos quando se fala da juventude do PSG. A etiqueta, porém, esconde situações muito diferentes. Doué já decide ações em jogos grandes. Zaïre-Emery deixou de ser apenas uma promessa da base. Mayulu tenta transformar entradas em responsabilidade contínua. Dro ainda aprende a velocidade e o risco exigidos de um meio-campista em Paris.",
          "A lista oficial do elenco confirma que todos fazem parte do grupo principal em 2026-2027. Isso não garante desenvolvimento automático. Um jovem evolui quando entende onde deve receber, qual espaço precisa proteger e como sua função muda com o adversário. Entrar vinte minutos em uma posição diferente a cada rodada pode ajudar o time, mas nem sempre constrói uma identidade. Luis Enrique precisa usar a versatilidade sem transformar talento em improviso permanente."
        ]
      },
      {
        title: "Doué precisa transformar liberdade em influência constante",
        paragraphs: [
          "Doué oferece a variedade mais ofensiva do grupo. Ele conduz em espaço curto, muda de ritmo, recebe entre as linhas e cria perto da área. Por isso, disputa minutos tanto com pontas quanto com meio-campistas ofensivos. A multiplicidade abre portas, mas também pode impedir que ele domine uma zona específica. O próximo passo é ser reconhecido por uma ou duas funções que o time realmente não queira perder.",
          "Nos jogos europeus, sua resistência à pressão e a capacidade de eliminar um marcador podem ser decisivas. Contra blocos baixos na Ligue 1, o desafio muda: atacar a área, repetir movimentos sem bola e reagir imediatamente depois da perda. A evolução não aparece apenas em dribles bonitos. Ela se confirma quando o jogador controla o ritmo e mantém impacto mesmo em partidas menos abertas, com pouco espaço e sem a energia emocional de uma grande noite."
        ]
      },
      {
        title: "Zaïre-Emery já compete como jogador pronto",
        paragraphs: [
          "Warren Zaïre-Emery não pode mais ser avaliado somente como símbolo da formação parisiense. Sua concorrência inclui Vitinha, João Neves, Fabián Ruiz e outros jogadores de alto nível. A força para percorrer grandes espaços, proteger corredores e chegar à frente continua valiosa. Ao mesmo tempo, o meio-campo do PSG exige decisões rápidas, orientação corporal correta e segurança para receber de costas diante de pressão intensa.",
          "Seus minutos precisam nascer de uma vantagem tática real, não de um gesto institucional com a base. Contra equipes rápidas, sua potência pode fechar transições. Diante de uma defesa baixa, as infiltrações e a presença na área ganham peso. Essa capacidade de responder a cenários diferentes pode recolocá-lo no centro do projeto. Para isso, o papel deve permanecer compreensível, sem mudanças tão frequentes que apaguem seus melhores automatismos."
        ]
      },
      {
        title: "Mayulu precisa de sequências longas, não só de entradas",
        paragraphs: [
          "O PSG anunciou oficialmente a renovação de Senny Mayulu até 2031. O contrato representa confiança e protege o futuro do jogador, mas não resolve a questão mais importante: como transformar potencial em experiência. Um jovem pode acumular muitas entradas curtas sem aprender a administrar uma partida inteira, atravessar um período ruim, reagir a uma mudança tática do adversário ou manter concentração depois de cometer um erro.",
          "A sequência de outubro oferece oportunidades. Le Mans, Strasbourg e Le Havre não devem ser tratados como presentes, e sim como responsabilidades. Uma titularidade cercada por jogadores experientes pode valer mais do que várias aparições sem estrutura. Mayulu também precisa de alguma estabilidade posicional. Ser capaz de ocupar diferentes zonas ajuda Luis Enrique, mas a formação do atleta pede referências repetidas, parceiros conhecidos e volume de bola suficiente para que ele participe de todas as fases do jogo."
        ]
      },
      {
        title: "Dro deve ser protegido sem ficar escondido",
        paragraphs: [
          "A escalação de Dro contra o Slovan Bratislava mostrou que a comissão técnica já o considera capaz de começar uma noite de Liga dos Campeões. É um sinal importante, mas não uma conclusão definitiva. Um jovem meio-campista precisa aprender a receber com um adversário nas costas, fechar linhas de passe e escolher até onde pode arriscar. Contra Manchester City ou Barcelona, cada detalhe mal executado pode virar uma oportunidade clara do outro lado.",
          "Proteger Dro não significa reservá-lo apenas a partidas simples. Significa colocá-lo em um ambiente funcional, com uma estrutura estável, instruções objetivas e companheiros disponíveis para a saída de bola. Escondê-lo atrasaria o aprendizado; expô-lo sem apoio transformaria cada erro em debate público. O caminho equilibrado alterna treino exigente, titularidades preparadas e entradas em contextos nos quais ele possa competir sem carregar sozinho o peso do resultado."
        ]
      },
      {
        title: "Outubro abre espaço, mas exige planejamento",
        paragraphs: [
          "O PSG disputará seis jogos entre 10 e 30 de outubro. A quantidade cria minutos, mas não garante minutos de qualidade. Se os quatro jovens forem utilizados sempre juntos, o time pode perder referências e a avaliação de cada um ficará injusta. A melhor solução é distribuí-los ao redor de uma base experiente: Doué com um meio-campo organizado, Mayulu com um atacante que fixe a defesa, Dro protegido por Vitinha e Zaïre-Emery ao lado de alguém que controle o ritmo.",
          "A volta das seleções acrescenta outra variável. Alguns titulares chegarão com viagens longas e jogos completos, o que pode abrir espaço já contra o Le Mans. Luis Enrique precisa antecipar essas janelas, e não apenas reagir ao cansaço. Uma política de formação verdadeira define etapas: quem se prepara para City, quem começa em Strasbourg e quem pode terminar contra o Barcelona. Sem um plano, a rotação vira acaso e a concorrência produz frustração em vez de progresso."
        ]
      },
      {
        title: "A leitura do Parisien 90 Brasil",
        paragraphs: [
          "Contar minutos é necessário, mas insuficiente. Doué precisa aumentar sua influência ofensiva. Zaïre-Emery busca continuidade em uma função exigente. Mayulu necessita de períodos mais longos em campo. Dro precisa de exposições controladas. O mesmo total de minutos pode, portanto, esconder quatro experiências completamente distintas. O PSG deve desenvolver jogadores que resolvam problemas reais, e não apenas exibir jovens na súmula.",
          "Nossa leitura é positiva: o calendário oferece espaço para todos sem sacrificar os resultados. O risco seria guardar os jovens para partidas menos prestigiadas e fechar completamente a hierarquia nas grandes noites. Eles precisam atuar ao lado dos titulares, enfrentar adversários fortes e ter o direito de corrigir erros. É assim que o elenco ganha profundidade verdadeira para a primavera europeia. Para o torcedor brasileiro, acompanhar função, contexto e parceiro de cada jovem será mais útil do que olhar apenas a quantidade bruta de aparições."
        ]
      }
    ]
  },
  {
    id: "psg-octobre-2026-calendrier-city-barcelone-rotation",
    title: "Outubro do PSG: City, Barcelona e seis jogos para testar todo o elenco",
    summary: "O calendário oficial marca seis partidas entre 10 e 30 de outubro: Le Mans, Manchester City, Strasbourg, Barcelona, Lyon e Le Havre. A sequência mistura quatro rodadas da Ligue 1 e duas noites de Liga dos Campeões, exigindo rotação sem perda de identidade.",
    sections: [
      {
        title: "Seis jogos em vinte dias mudam o ritmo da temporada",
        paragraphs: [
          "O PSG volta da pausa internacional para uma sequência que vale mais do que uma simples soma de partidas. Entre 10 e 30 de outubro, Paris enfrenta Le Mans, Manchester City, Strasbourg, Barcelona, Lyon e Le Havre. O calendário oficial do clube confirma quatro compromissos pela Ligue 1 e dois pela Liga dos Campeões. É o primeiro bloco da temporada em que Luis Enrique precisará alternar preparação curta, viagens, recuperação e decisões de escalação quase sem espaço para corrigir erros no treinamento.",
          "A densidade não é igual em todos os momentos. Há quatro dias entre Le Mans e City, apenas três até Strasbourg e mais três até o Barcelona. Depois, o elenco ganha cinco dias antes do Lyon e outros cinco até Le Havre. Isso significa que o trecho central, entre 10 e 20 de outubro, concentra o maior risco físico. O PSG não poderá tratar os jogos nacionais como intervalo da Europa, porque pontos perdidos agora aumentariam a pressão sobre novembro e dezembro."
        ]
      },
      {
        title: "Le Mans é o começo, não um aquecimento descartável",
        paragraphs: [
          "A partida contra o Le Mans, no Parc des Princes, abre o mês competitivo do PSG. No papel, o favoritismo parisiense é evidente. Na prática, o jogo chega logo depois de uma janela de seleções que espalhou muitos atletas pelo mundo. Alguns voltam com minutos acumulados, outros com viagens longas, e poucos terão uma semana completa de trabalho coletivo. Esse contexto transforma uma estreia aparentemente confortável em teste de concentração e de profundidade do elenco.",
          "Luis Enrique pode usar a partida para distribuir minutos, mas rotação não deve significar improvisação. O time precisa manter pressão coordenada, boa ocupação dos corredores e proteção contra contra-ataques. Uma vitória controlada permitiria chegar a Manchester com confiança e pernas mais frescas. Uma atuação desorganizada obrigaria os titulares a jogar mais do que o previsto e criaria dúvidas antes da primeira grande viagem europeia do mês."
        ]
      },
      {
        title: "Manchester City mede a capacidade de sobreviver sem abandonar a bola",
        paragraphs: [
          "O duelo no Etihad Stadium, em 14 de outubro, é a primeira prova mundial da sequência. Contra o Manchester City, o PSG será pressionado na saída, terá menos tempo para decidir e precisará escolher os momentos de acelerar. Não basta defender perto da própria área. A equipe parisiense foi construída para disputar o controle do jogo, e esse princípio será colocado sob tensão por um adversário acostumado a recuperar a bola rapidamente e atacar com muitos jogadores.",
          "O ponto central será a qualidade do meio-campo. Vitinha e João Neves precisam oferecer linhas de passe, enquanto os laterais devem equilibrar coragem e proteção. Perder a bola por dentro pode abrir transições perigosas; recuar cedo demais pode deixar Paris preso. A partida também testará o ataque sem espaço. Dembélé, Doué, Kvaratskhelia e os demais jogadores ofensivos terão de transformar poucas situações em oportunidades reais, não apenas em conduções bonitas longe do gol."
        ]
      },
      {
        title: "Strasbourg é a armadilha colocada entre duas noites europeias",
        paragraphs: [
          "Três dias depois de City, o PSG visita o Strasbourg na Meinau. Esse tipo de partida costuma revelar a maturidade de um elenco. A intensidade emocional da Liga dos Campeões já passou, mas a recuperação ainda não terminou e o Barcelona aparece no horizonte. Se a cabeça viajar antes do corpo, Paris pode perder duelos, chegar atrasado às segundas bolas e oferecer ao adversário a sensação de que o jogo está aberto.",
          "A rotação será necessária, porém deve preservar uma espinha dorsal. Trocar oito ou nove jogadores pode reduzir os automatismos; insistir no mesmo onze aumenta o risco físico. O equilíbrio passa por combinar titulares descansados, atletas que precisam de ritmo e jovens preparados para funções claras. Strasbourg não deve servir como laboratório sem consequência. Cada ponto na Ligue 1 conta, e uma equipe campeã precisa ganhar também quando o calendário parece pedir apenas sobrevivência."
        ]
      },
      {
        title: "Barcelona no Parc é a noite de maior exposição",
        paragraphs: [
          "Em 20 de outubro, o Barcelona chega ao Parc des Princes. É uma partida que mobiliza públicos muito além da França e da Espanha, inclusive no Brasil. A história recente entre os clubes, a quantidade de estrelas que passaram pelos dois lados e o peso da Liga dos Campeões transformam a noite em evento global. Para o PSG, a exposição aumenta a importância do resultado, mas também a necessidade de não jogar apenas com emoção.",
          "Paris terá de controlar as zonas interiores e impedir que o Barcelona encontre recepções livres entre meio-campo e defesa. Com a bola, a equipe precisa atrair a pressão sem entregar perdas fáceis. A amplitude de Nuno Mendes e Hakimi pode ser decisiva, desde que a cobertura esteja organizada. No ataque, a eficiência terá peso enorme. Jogos desse tamanho raramente oferecem dez chances claras; aproveitar duas pode valer mais do que dominar a posse sem ferir o adversário."
        ]
      },
      {
        title: "Lyon e Le Havre decidem se a Europa terá custo no campeonato",
        paragraphs: [
          "Depois do Barcelona, o PSG recebe o Lyon em 25 de outubro e visita o Le Havre no dia 30. O intervalo maior reduz a desculpa da fadiga imediata, mas não elimina o desgaste acumulado. A comissão técnica terá dados de carga, avaliações médicas e sinais do treinamento para decidir quem continua. O objetivo é simples: impedir que uma grande noite europeia seja seguida por perda de foco na competição nacional.",
          "O Lyon exige atenção pela qualidade e pela rivalidade esportiva. O Le Havre apresenta outro desafio: manter intensidade diante de um adversário que pode proteger espaços e esperar um erro. Esses jogos mostram por que profundidade não é apenas ter nomes no banco. Profundidade significa poder trocar jogadores sem perder pressão, circulação, presença na área e segurança defensiva. Outubro dirá se o elenco parisiense possui essa continuidade ou se ainda depende demais de poucos titulares."
        ]
      },
      {
        title: "Os jogadores brasileiros também entram no centro da gestão",
        paragraphs: [
          "Para o público brasileiro, Marquinhos e Lucas Beraldo oferecem uma leitura particular da sequência. Marquinhos carrega liderança, experiência e responsabilidade na organização da linha defensiva. Beraldo representa uma alternativa técnica que pode ganhar minutos quando o calendário exige mudança. A utilização dos dois ajudará a entender se Luis Enrique pretende preservar o capitão em partidas específicas ou manter sua presença como ponto de estabilidade.",
          "A análise não deve transformar toda ausência em crise. Um jogador pode ficar no banco por gestão física, escolha tática ou adaptação ao adversário. O que importa é observar a sequência: minutos, função, parceiro de defesa e comportamento com a bola. Parisien 90 Brasil acompanhará esses sinais conectando as notícias às fichas dos jogadores, ao calendário completo e à história dos brasileiros no PSG, sempre com a fonte original identificada."
        ]
      },
      {
        title: "A leitura final: outubro não permite separar titulares e reservas",
        paragraphs: [
          "O PSG entra em outubro com um elenco forte, mas a força só existe se puder ser repetida. Manchester City e Barcelona medirão o teto competitivo; Le Mans, Strasbourg, Lyon e Le Havre avaliarão a consistência. Vencer apenas os jogos mais visíveis não basta para uma equipe que disputa todos os títulos. O mês exige a mesma seriedade em contextos diferentes, do Parc lotado em noite europeia ao trabalho paciente contra um bloco baixo.",
          "Nossa leitura é que Luis Enrique precisa administrar funções, não apenas minutos. Cada substituto deve saber como pressionar, onde receber e que espaço proteger. Se a rotação conservar essas referências, Paris sairá de outubro mais confiável e menos dependente. Se cada troca mudar completamente o comportamento coletivo, o mercado de janeiro voltará ao debate. A resposta será dada no campo, partida por partida, com o calendário oficial como guia e sem transformar expectativa em informação confirmada."
        ]
      }
    ]
  },
  {
    id: "psg-oh-louvain-campus-ligue-champions-feminine-octobre-2026",
    title: "PSG-OH Leuven: Paris recebe a campeã belga em noite europeia no Campus",
    summary: "O PSG feminino enfrenta o OH Leuven nesta quinta-feira, às 21h, pela segunda rodada da Liga dos Campeões. Depois do empate no campo do Real Madrid, Paris tenta transformar o primeiro ponto europeu em impulso diante da torcida, no Campus PSG.",
    sections: [
      {
        title: "Uma oportunidade para dar peso ao empate em Madri",
        paragraphs: [
          "O ponto conquistado fora de casa na estreia só ganha força se Paris souber confirmá-lo no Campus. Contra a campeã belga, o PSG tem a oportunidade de assumir o jogo diante da própria torcida e transformar uma campanha ainda em construção em uma sequência europeia consistente.",
          "O horário está confirmado para 21h, e o contexto é claro: trata-se da segunda rodada da Liga dos Campeões feminina. A partida não decide a competição, mas já mede a capacidade parisiense de controlar uma adversária que chega com confiança e hábito de vencer em seu campeonato."
        ]
      },
      {
        title: "O desafio tático: atacar sem oferecer transições",
        paragraphs: [
          "A expectativa é de um PSG com mais posse e iniciativa. Isso aumenta a importância da circulação rápida, da ocupação da área e da reação imediata à perda da bola. Permitir contra-ataques limpos seria a maneira mais perigosa de deixar o OH Leuven confortável.",
          "Mais do que acumular finalizações, Paris precisa criar ocasiões de qualidade. A noite será um teste de paciência: acelerar quando o espaço aparecer, mas evitar que a vontade de marcar cedo desorganize a equipe."
        ]
      },
      {
        title: "O que uma vitória mudaria",
        paragraphs: [
          "Vencer colocaria o primeiro jogo em perspectiva e daria ao grupo uma base concreta para a sequência continental. Também reforçaria a confiança de uma equipe que precisa fazer do Campus um lugar difícil para qualquer visitante.",
          "Para o torcedor brasileiro, o ponto de atenção é simples: observar se o PSG consegue unir domínio e eficiência. É essa combinação, mais do que uma atuação vistosa isolada, que separa uma promessa europeia de uma candidatura capaz de durar."
        ]
      }
    ]
  },
  {
    id: "psg-monaco-defaite-marquinhos-nazinho-idumbo-septembre-2026",
    title: "PSG-Monaco: Paris cai no Parc e acende o primeiro alerta",
    summary: "O PSG abriu o placar com Marquinhos, mas levou a virada do Monaco. Para o torcedor brasileiro, é o tipo de derrota que coloca lupa na defesa, na rotação e no apetite do time."
  },
  {
    id: "psg-monaco-groupe-dembele-neves-digne-septembre-2026",
    title: "Dembélé e João Neves voltam, Lucas Digne fica fora do grupo",
    summary: "Luis Enrique ganha dois retornos fortes, mas a ausência de Digne muda a leitura do corredor esquerdo. É notícia de grupo, mas com cheiro de recado esportivo."
  },
  {
    id: "psg-ligue-champions-calendrier-phase-ligue-uefa-2026",
    title: "Liga dos Campeões: o caminho do PSG está definido, e promete faísca",
    summary: "O calendário europeu coloca Paris diante de noites grandes logo cedo. Barcelona, City e Roma dão ao PSG uma temporada com cara de prova mundial."
  },
  {
    id: "luis-enrique-mercato-exceptionnel-psg-monaco-2026",
    title: "Luis Enrique fecha o mercado: Paris assume um verão de força",
    summary: "O treinador coloca ponto final no mercado e assume a ambição do elenco. A pergunta que fica: o PSG comprou equilíbrio ou criou uma briga por minutos?"
  }
];

const getBrLatestStories = () =>
  brStoryTranslations
    .map((story) => ({ ...story, item: publishedNewsFeed.find((item) => item.id === story.id) }))
    .filter((story) => story.item);

const brProfileCopy = {
  marquinhos: "Capitão, recordista e elo vivo entre várias eras do Paris Saint-Germain.",
  "lucas-beraldo": "Zagueiro brasileiro canhoto, sereno na saída e ainda com margem real de crescimento.",
  "ousmane-dembele": "A peça de caos controlado do ataque: aceleração, ambidestria e talento para virar jogos.",
  vitinha: "O meio-campista que dá ritmo, limpa a pressão e organiza o PSG por dentro.",
  "joao-neves": "Pressão, volume e coragem com a bola: perfil perfeito para a intensidade de Luis Enrique.",
  "desire-doue": "Criatividade jovem, condução curta e potencial para ganhar noites grandes.",
  "khvicha-kvaratskhelia": "Drible, improviso e agressividade pelo lado esquerdo.",
  "warren-zaire-emery": "O rosto formado em casa dentro de um projeto global."
};

const brLegendCopy = {
  rai: "O capitão eterno da Recopa europeia de 1996 e um dos maiores pontes afetivas entre Paris e Brasil.",
  ronaldinho: "Dois anos de magia antes do estouro mundial: o PSG teve Ronaldinho quando o planeta ainda descobria o gênio.",
  neymar: "O jogador que mudou a escala midiática do clube, entre brilho absoluto, lesões e debate permanente.",
  marquinhos: "Brasileiro de longa duração, capitão, símbolo de fidelidade e recordista do clube.",
  "thiago-silva": "O Monstro deu autoridade europeia ao PSG moderno e marcou uma geração de torcedores.",
  "lucas-moura": "Arrancadas, promessa gigante e memória viva da primeira fase QSI.",
  leonardo: "Elegância como jogador e papel enorme nos bastidores do PSG moderno.",
  nene: "Canhota, gols e personalidade: um dos símbolos técnicos da virada pré-QSI/QSI.",
  maxwell: "Sobriedade, inteligência e títulos: o luxo tranquilo da lateral esquerda.",
  alex: "Força, bola parada e segurança no primeiro PSG da era QSI.",
  "dani-alves": "Vencedor nato, experiência de vestiário grande e conexão direta com a era Neymar.",
  "david-luiz": "Carisma, risco e personalidade gigante em uma defesa que nunca passou despercebida.",
  valdo: "Antes e ao lado de Raí, deu ao PSG uma assinatura brasileira refinada."
};

const brCurrentProfileIds = new Set([
  "marquinhos",
  "lucas-beraldo",
  "ousmane-dembele",
  "vitinha",
  "joao-neves",
  "desire-doue",
  "khvicha-kvaratskhelia",
  "warren-zaire-emery"
]);
const brLegendProfileIds = new Set([
  "rai",
  "ronaldinho",
  "neymar",
  "marquinhos",
  "thiago-silva",
  "lucas-moura",
  "leonardo",
  "nene",
  "maxwell",
  "alex",
  "dani-alves",
  "david-luiz",
  "valdo",
  "lionel-messi",
  "kylian-mbappe"
]);

const brProfileDetails = {
  marquinhos: {
    kicker: "Capitão",
    intro: "Marquinhos é mais do que um zagueiro do PSG: é a linha contínua entre o clube das grandes estrelas, o projeto vencedor e a obrigação de estabilidade.",
    paragraphs: [
      "Chegou jovem, atravessou ciclos, viu treinadores, astros e pressões mudarem, mas permaneceu como referência. Para o público brasileiro, sua história é especial porque mistura regularidade europeia, liderança silenciosa e uma identificação rara com Paris.",
      "No campo, Marquinhos vale pela leitura defensiva, pela capacidade de cobrir espaços grandes e pela autoridade em jogos de tensão. Fora dele, pesa como símbolo: quando o PSG busca maturidade, o capitão vira termômetro.",
      "A questão para a temporada é física e emocional. Paris precisa de Marquinhos forte nos grandes jogos, mas também bem gerido em uma defesa que se renova."
    ],
    focusTitle: "Por que Marquinhos é uma página central do PSG no Brasil?",
    focus: "Porque ele junta tudo que interessa ao torcedor brasileiro: longevidade, braçadeira, títulos, ligação afetiva e uma presença ainda ativa no elenco.",
    faq: [
      ["Marquinhos ainda joga no PSG?", "Sim. Na base de dados Parisien 90, Marquinhos aparece como capitão e jogador do elenco 2026-2027."],
      ["Qual é o papel de Marquinhos no PSG?", "Ele é tratado como zagueiro central, líder de vestiário e referência histórica do grupo."],
      ["Por que Marquinhos importa para os brasileiros do PSG?", "Porque é um dos brasileiros mais duradouros e identificados com Paris, ao lado de nomes como Raí, Ronaldinho, Neymar e Thiago Silva."]
    ]
  },
  neymar: {
    kicker: "Ícone global",
    intro: "Neymar no PSG é uma história impossível de reduzir: houve gênio, lesão, fascínio mundial, irritação, recorde simbólico e debate permanente.",
    paragraphs: [
      "A chegada de Neymar mudou a escala do Paris Saint-Germain. O clube deixou de ser apenas candidato europeu rico para virar tema planetário diário, especialmente no Brasil.",
      "Sua passagem por Paris foi feita de noites de brilho absoluto e de frustrações profundas. Para alguns, faltou a sequência física nos momentos decisivos. Para outros, o talento foi tão alto que a cobrança virou quase impossível de satisfazer.",
      "Neymar continua sendo uma das portas de entrada mais fortes para o público brasileiro entender o PSG moderno: ambição, espetáculo, marketing, pressão e a fronteira delicada entre estrela e projeto coletivo."
    ],
    focusTitle: "Neymar PSG: brilho ou ferida aberta?",
    focus: "A pergunta ainda divide torcedores porque Neymar deu visibilidade mundial ao PSG, mas também deixou a sensação de que Paris nunca viu a versão inteira do seu melhor futebol por tempo suficiente.",
    faq: [
      ["Quando Neymar jogou no PSG?", "Neymar jogou pelo Paris Saint-Germain entre 2017 e 2023."],
      ["Por que Neymar é tão importante na história do PSG?", "Porque sua contratação mudou o patamar midiático do clube e aproximou ainda mais o PSG do público brasileiro."],
      ["A página usa informações privadas?", "Não. A ficha limita-se ao interesse esportivo, histórico e público."]
    ]
  },
  ronaldinho: {
    kicker: "Fantasia pura",
    intro: "Ronaldinho Gaúcho no PSG é o capítulo perfeito para quem ama futebol antes da planilha: Paris teve o gênio quando o planeta ainda descobria o tamanho dele.",
    paragraphs: [
      "Entre 2001 e 2003, Ronaldinho ofereceu ao Parc des Princes uma amostra do jogador que depois encantaria o mundo. Dribles, improviso, sorriso, pausa e explosão: tudo já estava ali.",
      "O PSG não teve Ronaldinho por muito tempo, mas teve Ronaldinho em estado de descoberta. Isso dá ao clube uma história rara: Paris foi palco de formação pública de uma lenda global.",
      "Para o leitor brasileiro, é uma ficha emocional. Ronaldinho não é apenas um antigo jogador do PSG; é a prova de que o clube já falava a língua do futebol arte antes de se tornar potência mundial."
    ],
    focusTitle: "Ronaldinho PSG: por que esse período fascina tanto?",
    focus: "Porque une nostalgia, Brasil, futebol espetáculo e a sensação de ter visto uma obra-prima antes do reconhecimento universal.",
    faq: [
      ["Quando Ronaldinho jogou no PSG?", "Ronaldinho Gaúcho jogou no Paris Saint-Germain entre 2001 e 2003."],
      ["Existe foto utilizável de Ronaldinho?", "Esta ficha usa somente imagem com licença aberta já creditada, quando disponível no banco do site."],
      ["Ronaldinho virou estrela mundial depois do PSG?", "Sim. Seu período parisiense antecede a consagração global que viria depois, especialmente no futebol espanhol e na seleção brasileira."]
    ]
  },
  alex: {
    kicker: "Zagueiro brasileiro",
    intro: "Alex no PSG é a história de um defensor forte, experiente e útil para entender a primeira fase do clube na era QSI.",
    paragraphs: [
      "Entre 2012 e 2014, Alex representou uma mudança importante: Paris queria brilho, mas também precisava de peso defensivo para competir com autoridade.",
      "Sua passagem não viveu do marketing. Viveu de duelo, bola aérea, presença física e uma cobrança de falta pesada que marcou sua imagem entre os torcedores.",
      "Para o público brasileiro, Alex entra em uma linha de zagueiros e líderes que ajudaram a fazer do PSG um clube mundial: Thiago Silva, Marquinhos, David Luiz e Lucas Beraldo prolongam essa conversa."
    ],
    focusTitle: "Por que Alex PSG merece uma ficha própria?",
    focus: "Porque ele mostra que a construção do PSG moderno também passou por defensores experientes, não apenas por atacantes de cartaz.",
    faq: [
      ["Quando Alex jogou no PSG?", "Alex jogou no Paris Saint-Germain de 2012 a 2014."],
      ["Qual era a posição de Alex no PSG?", "Ele era zagueiro, reconhecido pela força física, jogo aéreo e potência na bola parada."],
      ["Alex faz parte da história brasileira do PSG?", "Sim. Ele é uma peça importante da presença brasileira em Paris, especialmente no início da era QSI."]
    ]
  },
  valdo: {
    kicker: "Elegância brasileira",
    intro: "Valdo no PSG lembra que a ligação entre Paris e Brasil começou muito antes de Neymar e Ronaldinho virarem manchete diária.",
    paragraphs: [
      "Entre 1991 e 1995, Valdo trouxe técnica, pausa e leitura de jogo a um PSG que começava a construir uma identidade mais internacional.",
      "Seu nome interessa porque ele pertence a uma memória menos barulhenta, mas muito rica: a dos anos 1990, do Parc vibrante e de um clube que crescia pela qualidade dos seus jogadores.",
      "Falar de Valdo é falar de futebol brasileiro em Paris com profundidade. Ele prepara o terreno afetivo para Raí, Ronaldinho, Neymar e todos os brasileiros que transformaram o PSG em assunto também no Brasil."
    ],
    focusTitle: "Valdo PSG: por que o torcedor brasileiro deve olhar para trás?",
    focus: "Porque Valdo ajuda a entender a raiz técnica e afetiva da relação entre o PSG e o futebol brasileiro.",
    faq: [
      ["Quando Valdo jogou no PSG?", "Valdo jogou pelo Paris Saint-Germain de 1991 a 1995."],
      ["Qual era a função de Valdo?", "Era um meio-campista ofensivo técnico, ligado à criação e à inteligência de jogo."],
      ["Por que Valdo é importante para a memória do PSG?", "Porque representa uma fase decisiva da abertura internacional do clube e da presença brasileira em Paris."]
    ]
  },
  "ousmane-dembele": {
    kicker: "Ataque atual",
    intro: "Ousmane Dembélé no PSG é o tipo de jogador que muda o humor de um jogo: aceleração, ambidestria e desequilíbrio imediato.",
    paragraphs: [
      "No PSG de Luis Enrique, Dembélé não é apenas um ponta de drible. Ele abre espaços, prende defensores, acelera o ritmo e cria vantagens onde o jogo parecia fechado.",
      "O interesse em torno dele também vem da tensão permanente entre brilho e gestão física. Por isso, Parisien 90 Brasil trata qualquer notícia de lesão, retorno ou ausência com data, fonte e prudência.",
      "Para o torcedor brasileiro, Dembélé é uma porta de entrada para entender o PSG atual: um time coletivo, mas ainda capaz de depender de uma faísca individual nos grandes jogos."
    ],
    focusTitle: "Dembélé PSG: por que acompanhar de perto?",
    focus: "Porque seu papel ofensivo, sua condição física e sua influência nas noites grandes podem alterar rapidamente a leitura da temporada parisiense.",
    faq: [
      ["Dembélé joga no PSG atual?", "Sim. Esta ficha acompanha Dembélé como jogador do elenco atual do PSG, com atualização baseada em fontes públicas."],
      ["Qual é o estilo de Dembélé?", "Ele é um atacante criativo, ambidestro, forte no drible e capaz de acelerar o jogo pelos lados."],
      ["Como acompanhar notícias físicas sobre Dembélé?", "Com prudência: a página privilegia comunicações oficiais do PSG, seleção francesa e registros de jogo antes de tratar uma informação como confirmada."]
    ]
  },
  rai: {
    kicker: "Capitão eterno",
    intro: "Raí é a ponte afetiva mais nobre entre o Paris Saint-Germain e o Brasil: liderança, elegância e título europeu no mesmo personagem.",
    paragraphs: [
      "Nos anos 90, Raí ajudou o PSG a ganhar densidade internacional. Não era apenas um craque brasileiro em Paris; era um capitão com presença, técnica e autoridade.",
      "A Recopa europeia de 1996 colocou seu nome no centro da memória parisiense. Para muitos torcedores, Raí representa uma era em que o PSG se descobria grande sem perder certo romantismo.",
      "No Brasil, sua imagem pública também carrega causas sociais e educativas, o que reforça uma dimensão que ultrapassa o campo sem transformar a ficha em vida privada."
    ],
    focusTitle: "Raí PSG: o brasileiro que virou memória institucional",
    focus: "Raí é decisivo porque oferece ao PSG uma ligação brasileira baseada em liderança e conquista, não apenas em brilho individual.",
    faq: [
      ["Quando Raí jogou no PSG?", "Raí atuou pelo Paris Saint-Germain entre 1993 e 1998."],
      ["Qual título europeu marca Raí no PSG?", "Ele é associado à campanha da Recopa europeia conquistada pelo PSG em 1996."],
      ["Por que Raí é amado em Paris?", "Pela combinação de técnica, liderança e papel simbólico em uma era fundadora da ambição europeia do clube."]
    ]
  },
  "thiago-silva": {
    kicker: "O Monstro",
    intro: "Thiago Silva deu ao PSG moderno uma coisa que dinheiro sozinho não compra: autoridade defensiva reconhecida por todos.",
    paragraphs: [
      "Na primeira grande coluna vertebral do projeto QSI, Thiago Silva foi a peça que estabilizou a defesa e elevou a percepção europeia do clube.",
      "Capitão, zagueiro elegante e líder técnico, ele representou uma forma brasileira menos carnavalesca e mais cirúrgica: leitura, timing, antecipação e comando.",
      "Sua saída marcou também uma discussão recorrente em Paris: até que ponto o clube sabe encerrar ciclos sem perder experiência nos grandes jogos?"
    ],
    focusTitle: "Thiago Silva PSG: liderança que ainda pesa",
    focus: "Seu nome continua forte porque ajuda a comparar as defesas atuais do PSG com a primeira grande era de ambição europeia do clube.",
    faq: [
      ["Quando Thiago Silva jogou no PSG?", "Thiago Silva jogou no Paris Saint-Germain entre 2012 e 2020."],
      ["Qual era o papel de Thiago Silva no PSG?", "Era zagueiro central, capitão e referência defensiva do projeto moderno."],
      ["Por que era chamado de O Monstro?", "O apelido se ligou à sua autoridade defensiva, regularidade e leitura de jogo."]
    ]
  },
  "lionel-messi": {
    kicker: "Ícone absoluto",
    intro: "Lionel Messi no PSG foi curto, discutido e planetário: duas temporadas suficientes para mudar a visibilidade do clube em todos os continentes.",
    paragraphs: [
      "A passagem de Messi por Paris não se resume ao rendimento em campo. Ela colocou o PSG no centro de uma conversa global diária, com torcedores que talvez nunca acompanhassem a Ligue 1.",
      "A leitura esportiva segue dividida. Houve talento, gols, passes e estatuto lendário, mas também a sensação de encaixe incompleto com aquilo que Paris esperava nas noites europeias.",
      "Mesmo assim, poucos nomes carregam tanto peso histórico. Ter Messi na lista de antigos jogadores transforma o PSG em capítulo obrigatório da biografia do maior imaginário futebolístico moderno."
    ],
    focusTitle: "Messi PSG: passagem curta, impacto enorme",
    focus: "O interesse segue alto porque une o maior nome de sua geração a uma experiência parisiense intensa, discutida e global.",
    faq: [
      ["Quando Messi jogou no PSG?", "Lionel Messi jogou pelo Paris Saint-Germain entre 2021 e 2023."],
      ["A passagem de Messi pelo PSG foi consensual?", "Não. Ela segue debatida entre impacto estatístico, visibilidade global e expectativas europeias."],
      ["Por que manter uma ficha Messi PSG?", "Porque sua passagem é uma referência mundial para entender a era das superestrelas do clube."]
    ]
  },
  "kylian-mbappe": {
    kicker: "Recordista",
    intro: "Kylian Mbappé é um caso central na história do PSG: maior goleador, superstar francesa, rosto do projeto e capítulo de ruptura.",
    paragraphs: [
      "No PSG, Mbappé virou máquina de gols e rosto mundial do projeto. A velocidade, a finalização e a obsessão pelos grandes jogos redefiniram o teto individual parisiense.",
      "Sua história com Paris continua poderosa porque mistura identificação francesa, ambição europeia, recordes e uma separação muito comentada.",
      "Para o público brasileiro, Mbappé interessa também como rival narrativo de Neymar, parceiro de Messi e símbolo de um PSG que tentou reunir individualidades gigantes do futebol moderno."
    ],
    focusTitle: "Mbappé PSG: recordes, poder e ruptura",
    focus: "Sua ficha segue indispensável porque nenhum atacante marcou tão fortemente o PSG moderno em números, exposição e debate.",
    faq: [
      ["Quando Mbappé jogou no PSG?", "Kylian Mbappé jogou no Paris Saint-Germain entre 2017 e 2024."],
      ["Qual é a marca mais forte de Mbappé no PSG?", "Ele é apresentado na base Parisien 90 como o maior goleador histórico do clube."],
      ["Por que Mbappé interessa ao público brasileiro?", "Porque sua história cruza Neymar, Messi, Champions League, França e a construção global do PSG."]
    ]
  }
};

const brValueTranslations = [
  ["Alex défenseur PSG", "Alex zagueiro PSG"],
  ["Vivant", "Vivo"],
  ["Période à vérifier", "Período a verificar"],
  ["Poste à vérifier", "Posição a verificar"],
  ["Effectif provisoire PSG 2026-2027", "Elenco provisório PSG 2026-2027"],
  ["Gardien de but", "Goleiro"],
  ["Gardiens", "Goleiros"],
  ["Défenseurs", "Defensores"],
  ["Milieux", "Meio-campistas"],
  ["Attaquants", "Atacantes"],
  ["Capitaine et recordman", "Capitão e recordista"],
  ["Cadre majeur", "Titular importante"],
  ["Cadre polyvalent", "Referência versátil"],
  ["Titulaire majeur", "Titular importante"],
  ["Prolongé jusqu'en 2031", "Contrato renovado até 2031"],
  ["Prolongé jusqu'en 2028 (+1 an en option)", "Contrato renovado até 2028 (+1 ano opcional)"],
  ["Talent premium", "Talento de elite"],
  ["Symbole du projet", "Símbolo do projeto"],
  ["Cerveau du jeu", "Cérebro do jogo"],
  ["Menace offensive majeure", "Ameaça ofensiva importante"],
  ["Star du cycle Luis Enrique", "Estrela do ciclo Luis Enrique"],
  ["Jeune offensif", "Jovem atacante"],
  ["Milieu de terrain", "Meio-campista"],
  ["Défenseur central, leader de vestiaire", "Zagueiro, líder do vestiário"],
  ["Défenseur central gaucher", "Zagueiro canhoto"],
  ["Défenseur central ou latéral gauche", "Zagueiro ou lateral esquerdo"],
  ["Défenseur central", "Zagueiro"],
  ["Défenseur", "Defensor"],
  ["Latéral droit offensif", "Lateral direito ofensivo"],
  ["Latéral gauche explosif", "Lateral esquerdo explosivo"],
  ["Attaquant créateur", "Atacante criativo"],
  ["Ailier ou milieu offensif", "Ponta ou meia-atacante"],
  ["Ailier gauche", "Ponta esquerda"],
  ["Attaquant", "Atacante"],
  ["Meneur offensif", "Meia-atacante"],
  ["Ailier créateur", "Ponta criativo"],
  ["Ailier", "Ponta"],
  ["Milieu organisateur", "Meio-campista organizador"],
  ["Milieu box-to-box", "Meio-campista box-to-box"],
  ["Milieu intense et organisateur", "Meio-campista intenso e organizador"],
  ["Meneur de jeu", "Meia armador"],
  ["Gardien", "Goleiro"],
  ["Milieu", "Meio-campista"],
  ["Meio-campista offensif", "Meia-atacante"],
  ["Minutes gagnées face à la concurrence centrale.", "Minutos conquistados diante da concorrência na zaga."],
  ["Gestion physique et rôle dans une défense rajeunie.", "Gestão física e papel em uma defesa rejuvenescida."],
  ["Influence dans les matchs verrouillés.", "Influência em jogos fechados."],
  ["Gestion de la fatigue sur une saison longue.", "Gestão do desgaste em uma temporada longa."],
  ["Leadership et régularité offensive.", "Liderança e regularidade ofensiva."],
  ["Relation avec Nuno Mendes et efficacité dans les zones décisives.", "Relação com Nuno Mendes e eficiência nas zonas decisivas."],
  ["Leadership offensif et constance devant le but.", "Liderança ofensiva e constância diante do gol."],
  ["Choix dans le dernier geste et gestion de l'exposition médiatique.", "Escolhas no último gesto e gestão da exposição midiática."],
  ["Repère historique du groupe, symbole de continuité entre plusieurs cycles parisiens.", "Referência histórica do grupo e símbolo de continuidade entre vários ciclos de Paris."],
  ["Relance propre, calme sous pression et marge de progression encore réelle.", "Saída limpa, calma sob pressão e margem real de crescimento."],
  ["Ambidextrie, vitesse et chaos contrôlé : il peut retourner un match en deux accélérations.", "Ambidestria, velocidade e caos controlado: pode virar um jogo em duas acelerações."],
  ["Le joueur qui règle le tempo, résiste au pressing et accélère quand Paris veut étouffer.", "O jogador que dita o ritmo, resiste à pressão e acelera quando Paris quer sufocar o rival."],
  ["Pressing, qualité sous pression et volume : le type de joueur qui fait respirer tout un bloc.", "Pressão, qualidade sob marcação e volume: o tipo de jogador que faz todo o bloco respirar."],
  ["Créativité, conduite de balle et polyvalence dans les demi-espaces.", "Criatividade, condução de bola e versatilidade nos meios-espaços."],
  ["Dribble, imprévisibilité et prise de risque permanente.", "Drible, imprevisibilidade e tomada de risco permanente."],
  ["Puissance, maturité et identité parisienne : il incarne la passerelle entre formation et très haut niveau.", "Potência, maturidade e identidade parisiense: ele representa a ponte entre formação e alto nível."],
  ["Joueur majeur du PSG actuel.", "Jogador importante do PSG atual."],
  ["Joueur encore actif et immense personnalité médiatique du football mondial.", "Personalidade pública enorme do futebol mundial."],
  ["Joueur encore actif, icône absolue du football mondial.", "Ícone absoluto do futebol mundial."],
  ["Star internationale encore en activité, après son départ du PSG.", "Estrela internacional depois de sua saída do PSG."],
  ["Figure publique au Brésil, engagé dans des causes sociales et éducatives.", "Figura pública no Brasil, ligada a causas sociais e educativas."],
  ["Ambassadeur médiatique du football spectacle, présent sur des événements internationaux.", "Embaixador midiático do futebol espetáculo, presente em eventos internacionais."],
  ["Ancien défenseur brésilien, reconnu pour sa puissance, sa frappe et son expérience européenne.", "Ex-zagueiro brasileiro, reconhecido pela força, pela finalização de longa distância e pela experiência europeia."],
  ["Ancien international brésilien, figure technique des années Canal+ et passerelle majeure entre Paris et le Brésil.", "Ex-internacional brasileiro, figura técnica dos anos 1990 e ponte importante entre Paris e Brasil."],
  ["Joueur majeur du PSG actuel, suivi chaque semaine entre performances, gestion physique et rôle offensif.", "Jogador importante do PSG atual, acompanhado semana a semana entre desempenho, gestão física e função ofensiva."],
  ["Suivi physique à vérifier via les points officiels", "Situação física a verificar por comunicados oficiais"],
  ["Point de vigilance : son état physique doit toujours être recoupé avec les communications officielles du PSG et de l'équipe de France.", "Ponto de atenção: sua condição física deve sempre ser cruzada com comunicados oficiais do PSG e da seleção francesa."],
  ["PSG.fr / FFF / archives publiques", "PSG.fr / FFF / arquivos públicos"],
  ["PSG.fr / archives publiques", "PSG.fr / arquivos públicos"],
  ["HistoireduPSG / archives publiques", "HistoireduPSG / arquivos públicos"],
  ["archives publiques", "arquivos públicos"],
  ["Grand défenseur brésilien, figure de leadership reconnue en Europe et au Brésil.", "Grande zagueiro brasileiro, referência de liderança na Europa e no Brasil."],
  ["15 juillet 2026", "15 de julho de 2026"],
  ["29 août 2026", "29 de agosto de 2026"],
  ["4 septembre 2026", "4 de setembro de 2026"],
  ["5 septembre 2026", "5 de setembro de 2026"],
  ["11 septembre 2026", "11 de setembro de 2026"]
];

const brValue = (value) => {
  let next = String(value || "");
  brValueTranslations.forEach(([from, to]) => {
    next = next.replaceAll(from, to);
  });
  return next;
};

const brImageAlt = (profile) =>
  brValue(profile.image?.alt || profile.name)
    .replaceAll("avec la sélection brésilienne en", "com a seleção brasileira em")
    .replaceAll("sous les couleurs du PSG", "com a camisa do PSG")
    .replaceAll("lors d'un événement football", "em um evento de futebol");

const brProfileCardPath = (profile) => {
  if (brCurrentProfileIds.has(profile.id)) return brCurrentPlayerPath(profile);
  if (brLegendProfileIds.has(profile.id)) return brLegendProfilePath(profile);
  return legendPath(profile);
};

const brCurrentCardPath = (profile) =>
  brCurrentProfileIds.has(profile.id) ? brCurrentPlayerPath(profile) : currentPlayerPath(profile);

const makeBrHeader = (active) => {
  const links = [
    ["/br/", "Início", "home"],
    ["/br/noticias-psg/", "Notícias", "noticias"],
    ["/br/calendario-psg/", "Calendário", "calendario"],
    ["/br/mercado-psg/", "Mercado", "mercado"],
    ["/br/dossies-psg/", "Dossiês", "dossies"],
    ["/br/jogadores-psg/", "Jogadores", "jogadores"],
    ["/br/historia-psg/", "História", "historia"],
    ["/br/antigos-jogadores-psg/", "Ídolos", "idolos"],
    ["/br/brasileiros-no-psg/", "Brasileiros", "brasileiros"],
    ["/", "FR", "fr"]
  ];

  return `<header class="site-header">
      <a class="brand" href="/br/" aria-label="Parisien 90 Brasil">
        <span class="brand-mark">P90</span>
        <span><strong>Parisien 90</strong><small>Redação PSG Brasil</small></span>
      </a>
      <nav class="main-nav" aria-label="Navegação principal">
        ${links.map(([href, label, key]) => `<a href="${href}"${key === "fr" ? ' class="language-switch" data-language-switch="true" hreflang="fr-FR"' : ""}${active === key ? ' aria-current="page"' : ""}>${label}</a>`).join("\n        ")}
      </nav>
    </header>`;
};

const makeBrPage = ({ path, title, description, active, frPath, body, jsonLd, ogType = "website", articleMeta = null, socialImage = heroImage }) => {
  const url = `${siteUrl}${path}`;
  const frUrl = `${siteUrl}${frPath || "/"}`;

  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHTML(title)}</title>
    <meta name="description" content="${escapeHTML(description)}" />
    <meta name="robots" content="max-image-preview:large" />
    <link rel="canonical" href="${escapeHTML(url)}" />
    <link rel="alternate" hreflang="pt-BR" href="${escapeHTML(url)}" />
    <link rel="alternate" hreflang="fr-FR" href="${escapeHTML(frUrl)}" />
    <link rel="alternate" hreflang="x-default" href="${escapeHTML(frUrl)}" />
    <link rel="alternate" type="text/plain" href="/br/llms.txt" title="Parisien 90 Brasil para assistentes de IA" />
    <link rel="alternate" type="application/json" href="/br/ai-index.json" title="Índice estruturado Parisien 90 Brasil" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <link rel="apple-touch-icon" href="/icons/parisien-90-app-icon.svg" />
    <meta name="theme-color" content="#071426" />
    <meta property="og:type" content="${escapeHTML(ogType)}" />
    <meta property="og:locale" content="pt_BR" />
    <meta property="og:site_name" content="Parisien 90 Brasil" />
    <meta property="og:title" content="${escapeHTML(title)}" />
    <meta property="og:description" content="${escapeHTML(description)}" />
    <meta property="og:url" content="${escapeHTML(url)}" />
    <meta property="og:image" content="${escapeHTML(socialImage)}" />${articleMeta ? `
    <meta property="article:published_time" content="${escapeHTML(articleMeta.publishedTime)}" />
    <meta property="article:modified_time" content="${escapeHTML(articleMeta.modifiedTime)}" />
    <meta property="article:section" content="${escapeHTML(articleMeta.section)}" />` : ""}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:image" content="${escapeHTML(socialImage)}" />
    <script type="application/ld+json">${safeJson(jsonLd)}</script>
    <link rel="stylesheet" href="/src/styles.css" />
  </head>
  <body>
    ${makeBrHeader(active)}
    <main>
      ${body}
    </main>
    <footer class="site-footer">
      <p>Parisien 90 Brasil - mídia independente sobre o Paris Saint-Germain. Nenhuma afiliação oficial ao clube.</p>
      <a href="/br/">Brasil</a>
      <a href="/br/brasileiros-no-psg/">Brasileiros no PSG</a>
      <a href="/droits-disclaimer/">Direitos e aviso legal</a>
      <a href="/contact-retrait/">Contato / remoção</a>
    </footer>
    <script type="module" src="/src/site.js"></script>
  </body>
</html>`;
};

const fillBrEditorialTokens = (value, context) =>
  String(value ?? "").replaceAll("{{BRAZILIAN_COUNT}}", String(context.brazilianCount));

const hydrateBrEditorialArticle = (item, context) => ({
  ...item,
  title: fillBrEditorialTokens(item.title, context),
  description: fillBrEditorialTokens(item.description, context),
  deck: fillBrEditorialTokens(item.deck, context),
  sections: (item.sections || []).map((section) => ({
    ...section,
    heading: fillBrEditorialTokens(section.heading, context),
    paragraphs: section.paragraphs.map((paragraph) => fillBrEditorialTokens(paragraph, context))
  })),
  faq: (item.faq || []).map((entry) => ({
    question: fillBrEditorialTokens(entry.question, context),
    answer: fillBrEditorialTokens(entry.answer, context)
  }))
});

const makeBrEditorialCard = (rawItem, context) => {
  const item = hydrateBrEditorialArticle(rawItem, context);
  const path = brEditorialPath(item);
  return `<article class="news-card" data-share-title="${escapeHTML(item.title)}" data-share-url="${escapeHTML(path)}">
          <time class="news-date" datetime="${escapeHTML(item.dateTime || `${item.date}T${item.time}:00+02:00`)}">${escapeHTML(item.dateLabel)} · ${escapeHTML(item.time)}</time>
          <div class="news-topline"><span>${escapeHTML(item.category)}</span><strong>${escapeHTML(item.angle)}</strong></div>
          <h3><a href="${escapeHTML(path)}">${escapeHTML(item.title)}</a></h3>
          <p>${escapeHTML(item.deck)}</p>
          <a href="${escapeHTML(path)}">Ler o dossiê</a>
        </article>`;
};

const makeBrEditorialArticlePage = (rawItem, context) => {
  const item = hydrateBrEditorialArticle(rawItem, context);
  const path = brEditorialPath(item);
  const url = brEditorialUrl(item);
  const dateTime = item.dateTime || `${item.date}T${item.time}:00+02:00`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        headline: item.title,
        description: item.description,
        datePublished: dateTime,
        dateModified: brEditorialArticlesMeta.updatedAt,
        inLanguage: "pt-BR",
        articleSection: item.category,
        keywords: item.keywords,
        author: { "@type": "Organization", name: "Redação Parisien 90 Brasil", url: `${siteUrl}/br/` },
        publisher: { "@type": "NewsMediaOrganization", name: "Parisien 90 Brasil", url: `${siteUrl}/br/` },
        image: [articleImage(item)],
        isAccessibleForFree: true,
        copyrightHolder: { "@type": "Organization", name: "Parisien 90" },
        about: { "@type": "SportsTeam", name: "Paris Saint-Germain" },
        isBasedOn: (item.sources || []).map((source) => ({
          "@type": "CreativeWork",
          name: source.name,
          url: new URL(source.url, siteUrl).href
        }))
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: `${siteUrl}/br/` },
          { "@type": "ListItem", position: 2, name: item.isNews ? "Notícias PSG" : "Dossiês PSG", item: `${siteUrl}/br/${item.isNews ? "noticias-psg" : "dossies-psg"}/` },
          { "@type": "ListItem", position: 3, name: item.title, item: url }
        ]
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        inLanguage: "pt-BR",
        mainEntity: item.faq.map((entry) => ({
          "@type": "Question",
          name: entry.question,
          acceptedAnswer: { "@type": "Answer", text: entry.answer }
        }))
      }
    ]
  };
  const sections = item.sections
    .map((section, index) => `<section class="records-section"><h2>${escapeHTML(section.heading)}</h2>${section.paragraphs.map((paragraph) => `<p>${escapeHTML(paragraph)}</p>`).join("")}</section>${index === 0 ? `<figure class="article-visual article-visual--inline"><img src="${escapeHTML(articleVisualPath(item))}" alt="Ilustração editorial: ${escapeHTML(item.title)}" loading="lazy" decoding="async" /><figcaption>Ilustração editorial original Parisien 90.</figcaption></figure>` : ""}`)
    .join("");
  const faq = item.faq
    .map((entry, index) => `<details${index === 0 ? " open" : ""}><summary>${escapeHTML(entry.question)}</summary><p>${escapeHTML(entry.answer)}</p></details>`)
    .join("");
  const sources = item.sources
    .map((source) => `<li><a href="${escapeHTML(new URL(source.url, siteUrl).href)}" rel="noopener noreferrer">${escapeHTML(source.name)}</a><span>${escapeHTML(source.note)}</span></li>`)
    .join("");
  const internalLinks = item.internalLinks
    .map((link) => `<a href="${escapeHTML(link.url)}">${escapeHTML(link.label)}</a>`)
    .join("");
  const body = `<nav class="breadcrumb" aria-label="Trilha de navegação"><a href="/br/">Início</a><span>/</span><a href="/br/${item.isNews ? "noticias-psg" : "dossies-psg"}/">${item.isNews ? "Notícias PSG" : "Dossiês PSG"}</a><span>/</span><span>${escapeHTML(item.category)}</span></nav>
      <article class="article-page records-page" data-share-title="${escapeHTML(item.title)}" data-share-url="${escapeHTML(path)}">
        <div class="article-hero">
          <div class="item-tags"><span>${escapeHTML(item.category)}</span><span>${escapeHTML(item.angle)}</span><span>${escapeHTML(item.readingTime)}</span></div>
          <time datetime="${escapeHTML(dateTime)}">${escapeHTML(item.dateLabel)} · ${escapeHTML(item.time)}</time>
          <h1>${escapeHTML(item.title)}</h1>
          <p>${escapeHTML(item.deck)}</p>
        </div>
        <div class="article-layout">
          <div class="article-body">
            ${sections}
            <section class="records-section"><h2>Perguntas frequentes</h2><div class="faq-list">${faq}</div></section>
            <section class="source-box"><span>Fontes e método</span><p>${escapeHTML(brEditorialArticlesMeta.rightsNote)}</p><ul class="source-credit-list">${sources}</ul></section>
          </div>
          <aside class="article-sidebar"><span class="section-kicker">Continuar</span>${internalLinks}<a href="/br/dossies-psg/">Todos os dossiês</a><a href="/droits-disclaimer/">Direitos e aviso legal</a></aside>
        </div>
      </article>`;

  return {
    path,
    url,
    type: "br-editorial",
    html: makeBrPage({
      path,
      title: `${item.title} | Parisien 90 Brasil`,
      description: item.description,
      active: item.isNews ? "noticias" : "dossies",
      frPath: "/dossiers-psg/",
      body,
      jsonLd,
      ogType: "article",
      socialImage: articleImage(item),
      articleMeta: {
        publishedTime: dateTime,
        modifiedTime: brEditorialArticlesMeta.updatedAt,
        section: item.category
      }
    })
  };
};

const makeBrEditorialPages = (context) =>
  brEditorialArticles.map((item) => makeBrEditorialArticlePage(item, context));

const getBrArticleAngle = (item) => {
  const category = normalizeKey(item.category);
  const title = normalizeKey(item.title);

  if (category.includes("mercato") || title.includes("transfert")) {
    return {
      label: "Mercado PSG",
      pillar: "/br/mercado-psg/",
      stakes: "No mercado do PSG, o nome não basta. O leitor precisa saber quem informa, o que está assinado, o que ainda depende de clube, agente ou exame médico, e como a notícia mexe no elenco.",
      watch: "O próximo sinal forte costuma ser comunicado oficial, acordo entre clubes, viagem, exame médico ou fala atribuída. Antes disso, a leitura fica viva, mas prudente."
    };
  }

  if (category.includes("calendrier") || category.includes("match") || category.includes("europe")) {
    return {
      label: "Calendário PSG",
      pillar: "/br/calendario-psg/",
      stakes: "Um jogo do PSG importa pelo resultado, mas também pelo estado físico do grupo, pela rotação de Luis Enrique e pela forma como Paris administra pressão em uma temporada longa.",
      watch: "Datas, horários, locais e competições podem mudar. Por isso, Parisien 90 Brasil trata calendário como informação viva, sempre ligada à fonte oficial quando ela existe."
    };
  }

  if (category.includes("effectif") || category.includes("staff") || category.includes("groupe") || category.includes("joueur")) {
    return {
      label: "Elenco PSG",
      pillar: "/br/jogadores-psg/",
      stakes: "Uma notícia de grupo nunca é pequena em Paris. Ela pode revelar hierarquia, proteção física, disputa por minutos, retorno importante ou recado tático antes de um jogo grande.",
      watch: "O ponto a acompanhar é a sequência: presença no treino, convocação, minutos em campo, papel tático e reação de Luis Enrique depois do jogo."
    };
  }

  return {
    label: "Atualidade PSG",
    pillar: "/br/",
    stakes: "Uma notícia sobre o PSG circula rápido, mas só se torna útil quando vem com data, hora, fonte e contexto. O objetivo é separar sinal forte, rumor e leitura editorial.",
    watch: "A evolução deve ser acompanhada por fonte identificada, confirmação oficial ou novo fato verificável, sem transformar comentário em notícia."
  };
};

const makeBrNewsArticlePage = (story) => {
  const item = story.item;
  const path = brItemPath(item);
  const url = brItemUrl(item);
  const frPath = itemPath(item);
  const dateTime = itemDateTimeISO(item);
  const angle = getBrArticleAngle(item);
  const categoryLabel = brCompetitionLabel(item.category);
  const reliabilityLabel = brReliabilityLabel(item.reliability);
  const sourceLabel = brSourceLabel(item.source);
  const related = getBrLatestStories()
    .filter((candidate) => candidate.item.id !== item.id)
    .slice(0, 3);
  const title = `${story.title} | Parisien 90 Brasil`;
  const description = `${story.summary} Fonte: ${sourceLabel}.`;
  const storySections = Array.isArray(story.sections)
    ? story.sections
        .map((section) => `<h2>${escapeHTML(section.title)}</h2>\n            ${section.paragraphs.map((paragraph) => `<p>${escapeHTML(paragraph)}</p>`).join("\n            ")}`)
        .join("\n            ")
    : `<h2>Por que isso importa para o PSG</h2>
            <p>${escapeHTML(angle.stakes)}</p>
            <p>Para o torcedor brasileiro, a notícia ganha peso quando conversa com o campo: quem joga, quem perde espaço, qual setor fica exposto e qual história Paris está construindo nesta temporada.</p>
            <h2>Leitura Parisien 90 Brasil</h2>
            <p>A leitura é direta: transformar o fato em contexto, sem copiar o texto da fonte e sem vender hipótese como confirmação. Quando existe debate, ele aparece como debate; quando existe fato, ele vem datado e atribuído.</p>
            <p>${escapeHTML(angle.watch)}</p>`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "NewsArticle",
        "@id": `${url}#article`,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        headline: story.title,
        description: story.summary,
        image: [articleImage(item)],
        datePublished: dateTime,
        dateModified: newsMeta.updatedAt,
        inLanguage: "pt-BR",
        articleSection: categoryLabel,
        keywords: ["PSG", "Paris Saint-Germain", "notícias PSG", "mercado PSG", "transferências PSG", "jogadores PSG", "Brasil PSG"],
        isAccessibleForFree: true,
        author: { "@type": "Organization", name: "Parisien 90 Brasil", url: `${siteUrl}/br/` },
        publisher: { "@type": "NewsMediaOrganization", name: "Parisien 90", url: siteUrl },
        copyrightHolder: { "@type": "Organization", name: "Parisien 90" },
        isBasedOn: { "@type": "CreativeWork", name: sourceLabel, url: sourceUrl(item) },
        about: { "@type": "SportsTeam", name: "Paris Saint-Germain" }
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: `${siteUrl}/br/` },
          { "@type": "ListItem", position: 2, name: "Notícias PSG", item: `${siteUrl}/br/noticias-psg/` },
          { "@type": "ListItem", position: 3, name: story.title, item: url }
        ]
      }
    ]
  };
  const relatedCards = related
    .map(
      (candidate) => `<article class="news-card" data-share-title="${escapeHTML(candidate.title)}" data-share-url="${escapeHTML(brItemPath(candidate.item))}">
            <time class="news-date" datetime="${escapeHTML(itemDateTimeISO(candidate.item))}">${escapeHTML(brDateLabel(candidate.item.dateLabel || newsMeta.displayDate))} · ${escapeHTML(candidate.item.time)}</time>
            <div class="news-topline"><span>${escapeHTML(brCompetitionLabel(candidate.item.category))}</span><strong>${escapeHTML(brReliabilityLabel(candidate.item.reliability))}</strong></div>
            <h3><a href="${escapeHTML(brItemPath(candidate.item))}">${escapeHTML(candidate.title)}</a></h3>
            <p>${escapeHTML(candidate.summary)}</p>
            <a href="${escapeHTML(brItemPath(candidate.item))}">Ler a análise</a>
          </article>`
    )
    .join("\n");
  const body = `<nav class="breadcrumb" aria-label="Trilha de navegação"><a href="/br/">Início</a><span>/</span><a href="/br/noticias-psg/">Notícias PSG</a><span>/</span><span>${escapeHTML(categoryLabel)}</span></nav>
      <article class="article-page" data-share-title="${escapeHTML(story.title)}" data-share-url="${escapeHTML(path)}">
        <div class="article-hero">
          <div class="item-tags"><span>${escapeHTML(categoryLabel)}</span><span>${escapeHTML(reliabilityLabel)}</span><span>Viral ${escapeHTML(item.viral)}</span></div>
          <time datetime="${escapeHTML(dateTime)}">${escapeHTML(brDateLabel(item.dateLabel || newsMeta.displayDate))} · ${escapeHTML(item.time)}</time>
          <h1>${escapeHTML(story.title)}</h1>
          <p>${escapeHTML(story.summary)}</p>
        </div>
        <figure class="article-visual">
          <img src="${escapeHTML(articleVisualPath(item))}" alt="Ilustração editorial: ${escapeHTML(story.title)}" loading="eager" decoding="async" />
          <figcaption>Ilustração editorial original Parisien 90.</figcaption>
        </figure>
        <div class="article-layout">
          <div class="article-body">
            <h2>O que está confirmado</h2>
            <p>${escapeHTML(story.summary)}</p>
            <p>O sinal foi publicado em ${escapeHTML(brDateLabel(item.dateLabel || newsMeta.displayDate))}, às ${escapeHTML(item.time)}, e classificado como <strong>${escapeHTML(reliabilityLabel)}</strong>. A fonte citada é <strong>${escapeHTML(sourceLabel)}</strong>.</p>
            <figure class="article-visual article-visual--inline"><img src="${escapeHTML(articleVisualPath(item))}" alt="Ilustração editorial: ${escapeHTML(story.title)}" loading="lazy" decoding="async" /><figcaption>Ilustração editorial original Parisien 90.</figcaption></figure>
            ${storySections}
            <h2>Fonte, direitos e método</h2>
            <p>Este artigo é uma síntese original em português do Brasil. Ele não reproduz a publicação de origem: cita a fonte, resume o fato com redação própria e orienta o leitor para verificar o sinal inicial.</p>
            <div class="source-box"><span>Fonte citada</span><a href="${escapeHTML(sourceUrl(item))}" rel="noopener noreferrer">${escapeHTML(sourceLabel)}</a></div>
          </div>
          <aside class="article-sidebar">
            <span class="section-kicker">Continuar no Brasil</span>
            <a href="${escapeHTML(angle.pillar)}">${escapeHTML(angle.label)}</a>
            <a href="/br/noticias-psg/">Todas as notícias em português</a>
            <a href="/br/mercado-psg/">Mercado PSG</a>
            <a href="/br/jogadores-psg/">Jogadores do PSG</a>
            <a href="/br/brasileiros-no-psg/">Brasileiros no PSG</a>
            <a href="/br/dossies-psg/">Dossiês PSG</a>
          </aside>
        </div>
      </article>
      ${relatedCards ? `<section class="content-section"><div class="section-heading"><div><span class="section-kicker">Também em português</span><h2>Outras notícias PSG</h2></div></div><div class="hot-grid">${relatedCards}</div></section>` : ""}`;

  return makeBrPage({ path, title, description, active: "noticias", frPath, body, jsonLd, socialImage: articleImage(item) });
};

const makeBrNewsIndexPage = (stories, context) => {
  const path = "/br/noticias-psg/";
  const title = "Notícias PSG em português do Brasil | Parisien 90 Brasil";
  const description = "Notícias do PSG em português do Brasil: mercado, jogos, elenco, Liga dos Campeões, fontes citadas e leitura editorial.";
  const cards = stories
    .map(
      (story) => `<article class="news-card" data-share-title="${escapeHTML(story.title)}" data-share-url="${escapeHTML(brItemPath(story.item))}">
            <time class="news-date" datetime="${escapeHTML(itemDateTimeISO(story.item))}">${escapeHTML(brDateLabel(story.item.dateLabel || newsMeta.displayDate))} · ${escapeHTML(story.item.time)}</time>
            <div class="news-topline"><span>${escapeHTML(brCompetitionLabel(story.item.category))}</span><strong>${escapeHTML(brReliabilityLabel(story.item.reliability))}</strong></div>
            <h3><a href="${escapeHTML(brItemPath(story.item))}">${escapeHTML(story.title)}</a></h3>
            <p>${escapeHTML(story.summary)}</p>
            <a href="${escapeHTML(brItemPath(story.item))}">Ler a análise</a>
          </article>`
    )
    .join("\n");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Notícias PSG Brasil",
    url: `${siteUrl}${path}`,
    inLanguage: "pt-BR",
    about: { "@type": "SportsTeam", name: "Paris Saint-Germain" },
    publisher: { "@type": "NewsMediaOrganization", name: "Parisien 90", url: siteUrl }
  };
  const originalCards = brEditorialArticles.slice(0, 3).map((item) => makeBrEditorialCard(item, context)).join("\n");
  const body = `<section class="page-hero"><span class="section-kicker">Notícias PSG</span><h1>Notícias do PSG em português do Brasil</h1><p>Os principais sinais sobre Paris, reescritos para o leitor brasileiro: fonte, data, hora, contexto e impacto no time.</p></section>
      <section class="content-section"><div class="section-heading"><div><span class="section-kicker">Redação Brasil</span><h2>Últimos dossiês originais</h2></div><a class="primary-action compact-action" href="/br/dossies-psg/">Ver todos</a></div><div class="hot-grid">${originalCards}</div></section>
      <section class="content-section"><div class="section-heading"><div><span class="section-kicker">Atualidade</span><h2>Últimas notícias traduzidas</h2></div><span class="freshness">${escapeHTML(brDateLabel(newsMeta.displayDate))} · ${escapeHTML(newsMeta.displayTime)}</span></div><div class="hot-grid">${cards}</div></section>`;

  return { path, url: `${siteUrl}${path}`, type: "br-news-index", html: makeBrPage({ path, title, description, active: "noticias", frPath: "/actualite-psg/", body, jsonLd }) };
};

const makeBrNewsPages = (context) => {
  const stories = getBrLatestStories();
  return [
    makeBrNewsIndexPage(stories, context),
    ...stories.map((story) => ({
      path: brItemPath(story.item),
      url: brItemUrl(story.item),
      type: "br-news",
      html: makeBrNewsArticlePage(story)
    }))
  ];
};

const makeBrProfilePage = ({ profile, type }) => {
  const isCurrent = type === "player";
  const detail = brProfileDetails[profile.id] || {};
  const path = isCurrent ? brCurrentPlayerPath(profile) : brLegendProfilePath(profile);
  const url = `${siteUrl}${path}`;
  const frPath = isCurrent ? currentPlayerPath(profile) : legendPath(profile);
  const title = isCurrent
    ? `${profile.name} PSG: ficha, função e contexto | Parisien 90 Brasil`
    : profile.id === "ronaldinho"
      ? "Ronaldinho no PSG: história, passagem e legado em Paris"
      : `${profile.name} PSG: história, passagem e legado | Parisien 90 Brasil`;
  const description = isCurrent
    ? `${profile.name} no PSG em português: ficha do jogador, função, status, pontos de atenção e fontes públicas.`
    : profile.id === "ronaldinho"
      ? "Ronaldinho no PSG de 2001 a 2003: trajetória em Paris, jogos marcantes, estilo, saída e legado antes da consagração mundial."
      : `${profile.name} no PSG em português: período em Paris, papel, legado, situação pública e leitura editorial.`;
  const profileImage = profile.image ? assetUrl(profile.image.url) : heroImage;
  const tags = [
    detail.kicker,
    profile.number ? `Nº ${profile.number}` : null,
    brValue(profile.position || profile.role),
    brValue(profile.status || profile.lifeStatus),
    profile.psgPeriod
  ].filter(Boolean);
  const facts = [
    ["Nome", profile.name],
    ["Status", brValue(profile.status || profile.lifeStatus)],
    ["Posição", brValue(profile.position)],
    ["Função", brValue(profile.role)],
    ["Linha", brValue(profile.line)],
    ["Número", profile.number],
    ["Período no PSG", profile.psgPeriod],
    ["Situação pública", brValue(profile.currentLife)],
    ["Ponto de atenção", brValue(profile.watch)],
    ["Nomes associados", Array.isArray(profile.aliases) ? profile.aliases.map(brValue).join(", ") : brValue(profile.aliases)],
    ["Foto", profile.image ? `${profile.image.credit} - ${profile.image.license}` : null],
    ["Última atualização", brValue(profile.updatedAt)],
    ["Fonte", brValue(profile.source || "Síntese editorial Parisien 90")]
  ].filter(([, value]) => value);
  const faq = (detail.faq || []).map(([question, answer]) => ({ question, answer }));
  const photoMarkup = profile.image
    ? `<figure class="profile-photo-card">
              <img src="${escapeHTML(profile.image.url)}" alt="${escapeHTML(brImageAlt(profile))}" loading="eager" decoding="async" />
              <figcaption>
                Foto: <a href="${escapeHTML(profile.image.sourceUrl)}" rel="noopener noreferrer">${escapeHTML(profile.image.credit)}</a>,
                <a href="${escapeHTML(profile.image.licenseUrl)}" rel="noopener noreferrer">${escapeHTML(profile.image.license)}</a>.
                Uso editorial com atribuição; nenhuma afiliação oficial sugerida.
              </figcaption>
            </figure>`
    : "";
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${url}#profile`,
        url,
        name: title,
        description,
        dateModified: newsMeta.updatedAt,
        inLanguage: "pt-BR",
        primaryImageOfPage: profile.image ? { "@type": "ImageObject", url: profileImage, creditText: profile.image.credit, license: profile.image.licenseUrl } : undefined,
        about: {
          "@type": "Person",
          name: profile.name,
          jobTitle: brValue(profile.role || profile.position),
          alternateName: Array.isArray(profile.aliases) ? profile.aliases.map(brValue) : brValue(profile.aliases),
          image: profile.image ? profileImage : undefined,
          memberOf: { "@type": "SportsTeam", name: "Paris Saint-Germain" }
        },
        publisher: { "@type": "NewsMediaOrganization", name: "Parisien 90", url: siteUrl }
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: `${siteUrl}/br/` },
          { "@type": "ListItem", position: 2, name: isCurrent ? "Jogadores PSG" : "Ídolos PSG", item: `${siteUrl}${isCurrent ? "/br/jogadores-psg/" : "/br/antigos-jogadores-psg/"}` },
          { "@type": "ListItem", position: 3, name: profile.name, item: url }
        ]
      }
    ]
  };
  if (faq.length) {
    jsonLd["@graph"].push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      inLanguage: "pt-BR",
      mainEntity: faq.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer }
      }))
    });
  }
  const relatedLinks = isCurrent
    ? [
        ["/br/jogadores-psg/", "Elenco do PSG"],
        ["/br/brasileiros-no-psg/", "Brasileiros no PSG"],
        ["/br/mercado-psg/", "Mercado PSG"],
        ["/br/historia-psg/", "História do PSG"]
      ]
    : [
        ["/br/antigos-jogadores-psg/", "Antigos jogadores"],
        ["/br/brasileiros-no-psg/", "Brasileiros no PSG"],
        ["/br/historia-psg/", "História do PSG"],
        ["/br/mercado-psg/", "Mercado e transferências PSG"]
      ];
  const profileIntro =
    detail.intro ||
    brProfileCopy[profile.id] ||
    brLegendCopy[profile.id] ||
    brValue(profile.profile || profile.whyMatters || description);
  const fallbackParagraphs = [
    profileIntro,
    `${profile.name} interessa ao leitor brasileiro porque ajuda a entender o PSG por dentro: função, status, memória do clube e impacto na temporada.`,
    `A ficha é mantida em português do Brasil com dados públicos, fonte citada e atualização editorial sem exposição de informação pessoal sensível.`
  ];
  const profileParagraphs = detail.paragraphs || fallbackParagraphs;
  const focusText =
    detail.focus ||
    brProfileCopy[profile.id] ||
    brLegendCopy[profile.id] ||
    "Este perfil ajuda a entender a relação entre Paris, grandes jogadores, mercado internacional e memória do clube.";

  const body = `<nav class="breadcrumb" aria-label="Trilha de navegação"><a href="/br/">Início</a><span>/</span><a href="${escapeHTML(isCurrent ? "/br/jogadores-psg/" : "/br/antigos-jogadores-psg/")}">${escapeHTML(isCurrent ? "Jogadores" : "Antigos jogadores")}</a><span>/</span><span>${escapeHTML(profile.name)}</span></nav>
      <article class="profile-page article-page" data-share-title="${escapeHTML(title)}" data-share-url="${escapeHTML(path)}">
        <div class="article-hero">
          <div class="item-tags">${tags.map((tag) => `<span>${escapeHTML(tag)}</span>`).join("")}</div>
          <time datetime="${escapeHTML(newsMeta.updatedAt)}">Atualizado em ${escapeHTML(brValue(profile.updatedAt || newsMeta.displayDate))}</time>
          <h1>${escapeHTML(profile.name)} no PSG</h1>
          <p>${escapeHTML(profileIntro)}</p>
        </div>
        <div class="article-layout">
          <div class="article-body">
            <h2>Ficha rápida</h2>
            <dl class="profile-facts is-page">
              ${facts.map(([label, value]) => `<div><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></div>`).join("")}
            </dl>
            <h2>Leitura Parisien 90 Brasil</h2>
            ${profileParagraphs.filter(Boolean).map((paragraph) => `<p>${escapeHTML(paragraph)}</p>`).join("\n            ")}
            <h2>${escapeHTML(detail.focusTitle || `Por que ${profile.name} conta na memória do PSG?`)}</h2>
            <p>${escapeHTML(focusText)}</p>
            ${faq.length ? `<h2>FAQ ${escapeHTML(profile.name)} PSG</h2>
            <div class="faq-list">
              ${faq.map((item, index) => `<details${index === 0 ? " open" : ""}>
                <summary>${escapeHTML(item.question)}</summary>
                <p>${escapeHTML(item.answer)}</p>
              </details>`).join("\n              ")}
            </div>` : ""}
            <h2>Fontes, imagem e prudência</h2>
            <p>Esta página usa dados públicos, arquivos esportivos e fontes citadas. Nenhuma informação pessoal sensível é publicada. As imagens só aparecem quando existe licença aberta ou autorização clara.</p>
          </div>
          <aside class="article-sidebar">
            ${photoMarkup}
            <span class="section-kicker">Continuar</span>
            ${relatedLinks.map(([href, label]) => `<a href="${escapeHTML(href)}">${escapeHTML(label)}</a>`).join("\n            ")}
            <a href="/contact-retrait/">Sugerir correção</a>
          </aside>
        </div>
      </article>`;

  return {
    path,
    url,
    type: isCurrent ? "br-player" : "br-legend",
    html: makeBrPage({ path, title, description, active: isCurrent ? "jogadores" : "idolos", frPath, body, jsonLd })
  };
};

const makeBrProfileIndexPage = (profilePages) => {
  const cards = profilePages
    .map(({ profile, page, type }) => {
      const detail = brProfileDetails[profile.id] || {};
      return `<a class="topic-card" href="${escapeHTML(page.path)}">
          <span>${escapeHTML(type === "player" ? "Atual" : profile.psgPeriod || "História")}</span>
          <h3>${escapeHTML(profile.name)}</h3>
          <p>${escapeHTML(detail.intro || brProfileCopy[profile.id] || brLegendCopy[profile.id] || brValue(profile.profile || profile.whyMatters))}</p>
        </a>`;
    })
    .join("\n");
  const path = "/br/antigos-jogadores-psg/";
  const title = "Ídolos do PSG: Neymar, Ronaldinho, Messi, Mbappé | Parisien 90 Brasil";
  const description = "Fichas em português do Brasil sobre grandes nomes do PSG: Neymar, Ronaldinho, Raí, Thiago Silva, Messi, Mbappé, Marquinhos e estrelas de Paris.";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Ídolos e grandes jogadores do PSG",
    url: `${siteUrl}${path}`,
    inLanguage: "pt-BR",
    about: { "@type": "SportsTeam", name: "Paris Saint-Germain" },
    publisher: { "@type": "NewsMediaOrganization", name: "Parisien 90", url: siteUrl }
  };

  return {
    path,
    url: `${siteUrl}${path}`,
    type: "br-profile-index",
    html: makeBrPage({
      path,
      title,
      description,
      active: "idolos",
      frPath: "/anciens-joueurs-psg/",
      jsonLd,
      body: `<section class="page-hero"><span class="section-kicker">Ídolos PSG</span><h1>Ídolos do PSG: estrelas, memória e debate</h1><p>Neymar, Ronaldinho, Raí, Thiago Silva, Messi, Mbappé e Marquinhos: Parisien 90 Brasil reúne fichas úteis, contextualizadas e prudentes para entender o peso de cada nome em Paris.</p></section>
      <section class="content-section"><div class="section-heading"><div><span class="section-kicker">Fichas em português</span><h2>Perfis prioritários</h2></div><a class="primary-action compact-action" href="/br/brasileiros-no-psg/">Brasileiros no PSG</a></div><div class="topic-grid">${cards}</div></section>
      <section class="content-section"><h2>Como ler essas fichas</h2><p>As páginas misturam fatos públicos, período parisiense, situação conhecida, impacto esportivo e leitura editorial. Quando há foto, a licença e o crédito aparecem na própria página.</p></section>`
    })
  };
};

const makeBrazilProfilePages = () => {
  const currentTargets = [...brCurrentProfileIds]
    .map((id) => currentPlayerProfiles.find((profile) => profile.id === id))
    .filter(Boolean)
    .map((profile) => ({ profile, type: "player", page: makeBrProfilePage({ profile, type: "player" }) }));
  const legendTargets = [...brLegendProfileIds]
    .map((id) => legendProfiles.find((profile) => profile.id === id))
    .filter(Boolean)
    .map((profile) => ({ profile, type: "legend", page: makeBrProfilePage({ profile, type: "legend" }) }));
  const profileTargets = [...currentTargets, ...legendTargets];

  return [makeBrProfileIndexPage(profileTargets), ...profileTargets.map((item) => item.page)];
};

const makeBrazilPages = (allTimePlayerIndex) => {
  const brLatest = getBrLatestStories();
  const upcomingFixtures = upcomingCalendarFixtures.slice(0, 5);
  const nextFixture = upcomingFixtures[0];
  const brShortTeamName = (team) => team === "Paris Saint-Germain" ? "PSG" : team;
  const nextMatchLabel = nextFixture
    ? `${brShortTeamName(nextFixture.home)} x ${brShortTeamName(nextFixture.away)}`
    : "próximo jogo do PSG";
  const nextMatchDateTime = nextFixture ? fixtureStartDate(nextFixture) : null;
  const brLead = brEditorialArticles[0];
  const playerIds = ["marquinhos", "lucas-beraldo", "ousmane-dembele", "vitinha", "joao-neves", "desire-doue", "khvicha-kvaratskhelia", "warren-zaire-emery"];
  const currentPlayers = playerIds
    .map((id) => currentPlayerProfiles.find((profile) => profile.id === id))
    .filter(Boolean);
  const brazilianLegendIds = ["rai", "ronaldinho", "neymar", "marquinhos", "thiago-silva", "lucas-moura", "leonardo", "nene", "maxwell", "alex", "dani-alves", "david-luiz", "valdo"];
  const brazilianLegends = brazilianLegendIds
    .map((id) => legendProfiles.find((profile) => profile.id === id))
    .filter(Boolean);
  const countryCounts = new Map();
  allTimePlayerIndex.forEach((player) => {
    splitCountries(player.countries).forEach((country) => {
      const key = countryKey(country);
      if (!key) return;
      countryCounts.set(key, (countryCounts.get(key) || 0) + 1);
    });
  });
  const brazilianCount = countryCounts.get(countryKey("Brésil")) || brazilianLegends.length;
  const argentinianCount = countryCounts.get(countryKey("Argentine")) || 0;
  const brEditorialContext = { brazilianCount };
  const brLongTailCards = brEditorialArticles
    .map((item) => makeBrEditorialCard(item, brEditorialContext))
    .join("\n");

  const newsCards = brLatest
    .map(
      (story) => `<article class="news-card" data-share-title="${escapeHTML(story.title)}" data-share-url="${escapeHTML(story.item ? brItemPath(story.item) : "/br/noticias-psg/")}">
          <time class="news-date" datetime="${escapeHTML(itemDateTimeISO(story.item))}">${escapeHTML(brDateLabel(story.item.dateLabel || newsMeta.displayDate))} · ${escapeHTML(story.item.time)}</time>
          <div class="news-topline"><span>${escapeHTML(brCompetitionLabel(story.item.category))}</span><strong>${escapeHTML(brReliabilityLabel(story.item.reliability))}</strong></div>
          <h3><a href="${escapeHTML(brItemPath(story.item))}">${escapeHTML(story.title)}</a></h3>
          <p>${escapeHTML(story.summary)}</p>
          <a href="${escapeHTML(brItemPath(story.item))}">Ler a análise</a>
        </article>`
    )
    .join("\n");

  const fixtureCards = upcomingFixtures
    .map(
      (fixture) => `<article class="match-card">
          <div class="item-tags"><span>${escapeHTML(brCompetitionLabel(fixture.competition))}</span><span>${escapeHTML(brPlaceLabel(fixture.place))}</span></div>
          <time datetime="${escapeHTML(fixtureStartDate(fixture))}">${escapeHTML(brDateLabel(fixture.dateLabel))} · ${escapeHTML(brStatusLabel(formatBrazilFixtureTime(fixture)))}</time>
          <h3>${escapeHTML(fixture.home)} x ${escapeHTML(fixture.away)}</h3>
          <p>${escapeHTML(fixture.venue)} - ${escapeHTML(brStatusLabel(fixture.status))}</p>
        </article>`
    )
    .join("\n");
  const championsLeagueFixtures = psgSchedule2627.filter((fixture) => fixture.competition === "Ligue des champions");
  const frenchCupFixtures = psgSchedule2627.filter((fixture) => fixture.competition === "Coupe de France");
  const homeFixtures = psgSchedule2627.filter((fixture) => fixture.place === "Domicile");
  const brWatchStatusLabel = (value) =>
    String(value)
      .replace("Phase de ligue intégrée", "Fase de liga integrada")
      .replace("Tours officiels intégrés, adversaire PSG en attente", "Fases oficiais integradas; adversário do PSG pendente");
  const brWatchActionLabel = (value) =>
    String(value)
      .replace("Mettre à jour les éventuels changements d'horaires, les diffuseurs puis les barrages ou huitièmes après classement UEFA.", "Atualizar eventuais mudanças de horário, transmissões e depois os playoffs ou oitavas após a classificação da UEFA.")
      .replace("Remplacer les jalons par les vrais adversaires, lieux et horaires dès publication FFF/PSG du tirage concernant Paris.", "Trocar os marcos pelos adversários reais, locais e horários assim que a FFF ou o PSG publicar o sorteio de Paris.")
      .replace("Match à vérifier après chaque programmation LFP et PSG.fr.", "Conferir o jogo depois de cada programação da LFP e do PSG.fr.")
      .replace("Huit affiches datées à 21h, à enrichir après désignations arbitres et diffuseurs.", "Oito jogos marcados às 21h, a completar com arbitragem, transmissão e contexto de cada noite.")
      .replace("Intégrer adversaire, lieu et horaire dès le tirage des 32es, puis jalons conditionnels.", "Adicionar adversário, local e horário assim que sair o sorteio dos 32 avos, mantendo os marcos condicionais.");
  const brCalendarWatchCards = calendarWatchSources
    .map(
      (item) => `<article class="watch-card">
          <div><strong>${escapeHTML(brCompetitionLabel(item.competition))}</strong><span>${escapeHTML(brWatchStatusLabel(item.status))}</span></div>
          <p>${escapeHTML(brWatchActionLabel(item.nextAction))}</p>
          <div class="watch-links"><a href="${escapeHTML(item.url)}" rel="noopener noreferrer">${escapeHTML(item.source)}</a>${item.backupUrl ? `<a href="${escapeHTML(item.backupUrl)}" rel="noopener noreferrer">Fonte secundária</a>` : ""}</div>
          <small>Verificado em ${escapeHTML(brDateLabel(item.updatedAt))}</small>
        </article>`
    )
    .join("\n");

  const playerCards = currentPlayers
    .map(
      (profile) => `<a class="topic-card" href="${escapeHTML(brCurrentCardPath(profile))}">
          <span>${escapeHTML(profile.number || profile.line || "PSG")}</span>
          <h3>${escapeHTML(profile.name)}</h3>
          <p>${escapeHTML(brProfileCopy[profile.id] || profile.profile)}</p>
        </a>`
    )
    .join("\n");

  const legendCards = brazilianLegends
    .map(
      (profile) => `<a class="topic-card" href="${escapeHTML(brProfileCardPath(profile))}">
          <span>${escapeHTML(profile.psgPeriod || "PSG")}</span>
          <h3>${escapeHTML(profile.name)}</h3>
          <p>${escapeHTML(brLegendCopy[profile.id] || profile.profile)}</p>
        </a>`
    )
    .join("\n");
  const legendPreviewCards = brazilianLegends
    .slice(0, 6)
    .map(
      (profile) => `<a class="topic-card" href="${escapeHTML(brProfileCardPath(profile))}">
          <span>${escapeHTML(profile.psgPeriod || "PSG")}</span>
          <h3>${escapeHTML(profile.name)}</h3>
          <p>${escapeHTML(brLegendCopy[profile.id] || profile.profile)}</p>
        </a>`
    )
    .join("\n");
  const brDossierPath = "/br/dossies-psg/brasileiros-psg-alma-mundial-paris/";
  const frBrazilDossierPath = "/dossiers-psg/bresiliens-psg-rai-ronaldinho-neymar-marquinhos/";
  const brDossierTitle = "Brasileiros no PSG: Raí, Ronaldinho, Neymar e Marquinhos deram alma mundial a Paris";
  const brDossierDescription = "Dossiê original em português do Brasil sobre a influência brasileira no PSG: Raí, Ronaldinho, Neymar, Thiago Silva, Marquinhos e a memória parisiense.";
  const brDossierDeck = "O PSG não contratou apenas jogadores brasileiros. Em momentos decisivos, Paris buscou no Brasil uma parte do seu imaginário: liderança, fantasia, autoridade, excesso, debate e fascínio mundial.";
  const brDossierCard = `<article class="news-card" data-share-title="${escapeHTML(brDossierTitle)}" data-share-url="${escapeHTML(brDossierPath)}">
            <time class="news-date" datetime="2026-09-06T09:20:00+02:00">6 de setembro de 2026 · 09:20</time>
            <div class="news-topline"><span>Dossiê Brasil</span><strong>Análise histórica</strong></div>
            <h3><a href="${escapeHTML(brDossierPath)}">${escapeHTML(brDossierTitle)}</a></h3>
            <p>${escapeHTML(brDossierDeck)}</p>
            <a href="${escapeHTML(brDossierPath)}">Ler o dossiê</a>
          </article>`;
  const brDossierJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${siteUrl}${brDossierPath}#article`,
        mainEntityOfPage: { "@type": "WebPage", "@id": `${siteUrl}${brDossierPath}` },
        headline: brDossierTitle,
        description: brDossierDescription,
        datePublished: "2026-09-06T09:20:00+02:00",
        dateModified: editorialArticlesMeta.updatedAt,
        inLanguage: "pt-BR",
        author: { "@type": "Organization", name: "Parisien 90", url: siteUrl },
        publisher: { "@type": "NewsMediaOrganization", name: "Parisien 90", url: siteUrl },
        image: [articleImage(brazilHistoryDossierVisual)],
        about: { "@type": "SportsTeam", name: "Paris Saint-Germain" },
        mentions: ["Raí", "Ronaldinho", "Neymar", "Thiago Silva", "Marquinhos", "Paris Saint-Germain"]
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${siteUrl}${brDossierPath}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: `${siteUrl}/br/` },
          { "@type": "ListItem", position: 2, name: "Dossiês PSG", item: `${siteUrl}/br/dossies-psg/` },
          { "@type": "ListItem", position: 3, name: "Brasileiros no PSG", item: `${siteUrl}${brDossierPath}` }
        ]
      },
      {
        "@type": "FAQPage",
        "@id": `${siteUrl}${brDossierPath}#faq`,
        inLanguage: "pt-BR",
        mainEntity: [
          {
            "@type": "Question",
            name: "Quais brasileiros marcaram mais a história do PSG?",
            acceptedAnswer: { "@type": "Answer", text: "Raí, Ronaldinho, Neymar, Thiago Silva e Marquinhos estão entre os nomes mais fortes, por liderança, fantasia, impacto mundial, autoridade defensiva e longevidade." }
          },
          {
            "@type": "Question",
            name: "Por que o PSG interessa ao público brasileiro?",
            acceptedAnswer: { "@type": "Answer", text: "Porque o clube mistura estrelas, Liga dos Campeões, mercado, debate e uma longa lista de brasileiros que criaram pontes reais entre Paris e o futebol brasileiro." }
          }
        ]
      }
    ]
  };

  const homeJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Parisien 90 Brasil",
    alternateName: ["Parisien90 Brasil", "PSG Brasil - Parisien 90"],
    url: `${siteUrl}/br/`,
    inLanguage: "pt-BR",
    description: "Notícias do PSG em português do Brasil, mercado, calendário, jogadores, brasileiros no clube, história e análises originais.",
    isPartOf: { "@type": "WebSite", "@id": `${siteUrl}/#website`, name: "Parisien 90", url: siteUrl },
    about: { "@type": "SportsTeam", name: "Paris Saint-Germain" },
    publisher: { "@type": "NewsMediaOrganization", name: "Parisien 90", alternateName: "Parisien 90 Brasil", url: siteUrl }
  };
  const brCalendarJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${siteUrl}/br/calendario-psg/#page`,
        name: "Calendário PSG 2026-2027",
        url: `${siteUrl}/br/calendario-psg/`,
        inLanguage: "pt-BR",
        description: "Calendário do PSG 2026-2027 em português do Brasil, com Ligue 1, Liga dos Campeões, amistosos, Supercopa e Copa da França.",
        about: { "@type": "SportsTeam", name: "Paris Saint-Germain" },
        publisher: { "@type": "NewsMediaOrganization", name: "Parisien 90", url: siteUrl }
      },
      ...(nextFixture ? [{
        "@type": "SportsEvent",
        "@id": `${siteUrl}/br/calendario-psg/#proximo-jogo`,
        name: `${nextMatchLabel} - ${brCompetitionLabel(nextFixture.competition)}`,
        startDate: nextMatchDateTime,
        eventStatus: "https://schema.org/EventScheduled",
        location: { "@type": "Place", name: nextFixture.venue },
        homeTeam: { "@type": "SportsTeam", name: nextFixture.home },
        awayTeam: { "@type": "SportsTeam", name: nextFixture.away },
        url: `${siteUrl}/br/calendario-psg/`,
        inLanguage: "pt-BR"
      }] : []),
      {
        "@type": "BreadcrumbList",
        "@id": `${siteUrl}/br/calendario-psg/#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: `${siteUrl}/br/` },
          { "@type": "ListItem", position: 2, name: "Calendário PSG", item: `${siteUrl}/br/calendario-psg/` }
        ]
      },
      {
        "@type": "FAQPage",
        "@id": `${siteUrl}/br/calendario-psg/#faq`,
        inLanguage: "pt-BR",
        mainEntity: [
          {
            "@type": "Question",
            name: "O calendário PSG inclui Liga dos Campeões?",
            acceptedAnswer: { "@type": "Answer", text: "Sim. A página acompanha os oito jogos da fase de liga da Champions League do PSG e separa cada partida por competição, local e status." }
          },
          {
            "@type": "Question",
            name: "A Copa da França aparece antes do adversário ser conhecido?",
            acceptedAnswer: { "@type": "Answer", text: "Sim. Os marcos oficiais da Copa da França entram como datas condicionais; adversário, local e horário são atualizados depois de sorteio e confirmação oficial." }
          },
          {
            "@type": "Question",
            name: "Por que o calendário PSG interessa ao torcedor brasileiro?",
            acceptedAnswer: { "@type": "Answer", text: "Porque ajuda a seguir horários, jogos grandes, rotação de elenco, noites europeias e partidas que envolvem brasileiros como Marquinhos e Lucas Beraldo." }
          }
        ]
      }
    ]
  };

  const pages = [
    {
      path: "/br/",
      title: "Notícias do PSG hoje: jogos, mercado e brasileiros | Parisien 90",
      description: "Notícias do PSG hoje em português: próximo jogo, mercado da bola, contratações, elenco, brasileiros no clube e análises do Paris Saint-Germain.",
      active: "home",
      frPath: "/",
      jsonLd: homeJsonLd,
      body: `<section class="hero-section br-hero">
        <div class="hero-visual" aria-hidden="true"></div>
        <div class="hero-copy">
          <div class="live-chip">Redação PSG Brasil</div>
          <h1>PSG em português do Brasil</h1>
          <p>Parisien 90 abre sua ponte brasileira: notícias do Paris Saint-Germain, mercado, Liga dos Campeões, jogadores e a linhagem verde-amarela que ajudou a construir o mito parisiense.</p>
          <div class="hero-actions">
            <a class="primary-action" href="/br/brasileiros-no-psg/">Ver brasileiros no PSG</a>
            <a class="secondary-action" href="/br/calendario-psg/">Calendário PSG</a>
            <a class="secondary-action" href="/br/mercado-psg/">Mercado e transferências PSG</a>
            <a class="secondary-action" href="/br/noticias-psg/">Notícias</a>
            <a class="secondary-action" href="/br/jogadores-psg/">Jogadores</a>
            <a class="secondary-action" href="/br/antigos-jogadores-psg/">Ídolos</a>
          </div>
        </div>
        ${brLead ? `<aside class="hero-news" aria-label="Destaque Brasil">
          <span class="section-kicker">Da redação</span>
          <time class="news-date" datetime="${escapeHTML(brLead.dateTime || brLead.date)}">${escapeHTML(brLead.dateLabel)}</time>
          <h2><a href="${escapeHTML(brEditorialPath(brLead))}">${escapeHTML(brLead.title)}</a></h2>
          <p>${escapeHTML(brLead.deck)}</p>
          <a href="${escapeHTML(brEditorialPath(brLead))}">Ler o artigo</a>
        </aside>` : ""}
      </section>
      <section class="signal-strip" aria-label="Indicadores Brasil PSG">
        <article class="signal-card"><span>Notícias no fio</span><strong>${escapeHTML(publishedNewsFeed.length)}</strong></article>
        <article class="signal-card tone-green"><span>Brasileiros mapeados</span><strong>${escapeHTML(brazilianCount)}</strong></article>
        <article class="signal-card tone-red"><span>Calendário 26/27</span><strong>${escapeHTML(psgSchedule2627.length)}</strong></article>
      </section>
      <section class="content-section">
        <span class="section-kicker">Comece aqui</span>
        <h2>O PSG visto do Brasil</h2>
        <p>O Paris Saint-Germain não é apenas um clube francês para o público brasileiro. É Raí levantando taça europeia, Ronaldinho antes do auge, Neymar mudando a escala do projeto, Marquinhos virando capitão e uma lista de craques que liga Paris ao nosso futebol.</p>
        <div class="topic-grid">
          <a class="topic-card" href="/br/mercado-psg/"><span>Mercado</span><h3>Mercado PSG</h3><p>Rumores, chegadas, saídas e leitura de confiança dos movimentos.</p></a>
          <a class="topic-card" href="/br/calendario-psg/"><span>Agenda</span><h3>Calendário PSG</h3><p>Ligue 1, Liga dos Campeões, Copa da França, amistosos e jogos grandes em português.</p></a>
          <a class="topic-card" href="/br/noticias-psg/"><span>Atualidade</span><h3>Notícias PSG</h3><p>As principais notícias traduzidas e contextualizadas para o leitor brasileiro.</p></a>
          <a class="topic-card" href="/br/historia-psg/"><span>Memória</span><h3>História do PSG</h3><p>Grandes eras, ídolos, noites europeias e viradas do clube.</p></a>
          <a class="topic-card" href="${escapeHTML(brDossierPath)}"><span>Dossiê</span><h3>Brasil e PSG</h3><p>Raí, Ronaldinho, Neymar, Thiago Silva e Marquinhos em uma história feita para o leitor brasileiro.</p></a>
          <a class="topic-card" href="/br/brasileiros-no-psg/"><span>Brasil</span><h3>Brasileiros no PSG</h3><p>Raí, Ronaldinho, Neymar, Thiago Silva, Marquinhos e muito mais.</p></a>
          <a class="topic-card" href="/br/antigos-jogadores-psg/"><span>Ídolos</span><h3>Ídolos do PSG</h3><p>Fichas longas de Neymar, Ronaldinho, Messi, Mbappé, Raí e Thiago Silva.</p></a>
          <a class="topic-card" href="/br/antigos-jogadores-psg/ronaldinho/"><span>Craque mundial</span><h3>Ronaldinho no PSG</h3><p>Os anos de 2001 a 2003, a magia em Paris e o legado antes do auge mundial.</p></a>
        </div>
      </section>
      <section class="content-section">
        <span class="section-kicker">Respostas rápidas</span>
        <h2>O que o torcedor brasileiro quer saber sobre o PSG hoje?</h2>
        <div class="faq-list">
          <details open><summary>Qual é o próximo jogo do PSG?</summary><p>O próximo compromisso confirmado aparece no <a href="/br/calendario-psg/">calendário do PSG</a>, com data, horário de Brasília quando confirmado, competição, estádio e status da programação.</p></details>
          <details><summary>Quais são as últimas notícias do PSG hoje?</summary><p>A página de <a href="/br/noticias-psg/">notícias do PSG</a> reúne textos completos em português do Brasil, com data, hora, fonte e contexto.</p></details>
          <details><summary>Quem o PSG vai contratar?</summary><p>O <a href="/br/mercado-psg/">mercado da bola do PSG</a> separa contratação oficial, negociação reportada, rumor e análise de necessidade do elenco.</p></details>
          <details><summary>Quais brasileiros jogaram no PSG?</summary><p>A página <a href="/br/brasileiros-no-psg/">Brasileiros no PSG</a> reúne Raí, Ronaldinho, Neymar, Thiago Silva, Marquinhos e dezenas de outros nomes ligados a Paris.</p></details>
        </div>
      </section>
      <section class="content-section">
        <div class="section-heading"><div><span class="section-kicker">Dossiê histórico</span><h2>Brasil e PSG, uma história que prende</h2></div><a class="primary-action compact-action" href="${escapeHTML(brDossierPath)}">Ler</a></div>
        <div class="hot-grid">${brDossierCard}</div>
      </section>
      <section class="content-section">
        <div class="section-heading"><div><span class="section-kicker">Feito para o Brasil</span><h2>Guias e histórias para o torcedor brasileiro</h2></div><a class="primary-action compact-action" href="/br/dossies-psg/">Ver todos</a></div>
        <div class="hot-grid">${brLongTailCards}</div>
      </section>
      <section class="content-section">
        <div class="section-heading"><div><span class="section-kicker">Calendário</span><h2>Próximos jogos do PSG</h2></div><a class="primary-action compact-action" href="/br/calendario-psg/">Ver calendário completo</a></div>
        <div class="hot-grid">${fixtureCards}</div>
      </section>
      <section class="content-section">
        <div class="section-heading"><div><span class="section-kicker">Arquivo</span><h2>Notícias traduzidas do PSG</h2></div><span class="freshness">${escapeHTML(brDateLabel(newsMeta.displayDate))} · ${escapeHTML(newsMeta.displayTime)}</span></div>
        <div class="hot-grid">${newsCards}</div>
      </section>`
    },
    {
      path: "/br/calendario-psg/",
      title: "Calendário PSG 2026-2027: próximo jogo, resultados e horários",
      description: "Calendário completo do PSG: próximo jogo, resultados, horários, Ligue 1, Champions League, Copa da França e amistosos.",
      active: "calendario",
      frPath: "/calendrier-psg/",
      jsonLd: brCalendarJsonLd,
      body: `<section class="page-hero"><span class="section-kicker">Calendário PSG</span><h1>Calendário PSG 2026-2027 em português do Brasil</h1><p>Todos os jogos de Paris na temporada: Ligue 1, Liga dos Campeões, amistosos, Supercopa, Trophée des Champions e Copa da França com status claro, filtros e fontes.</p></section>
      ${nextFixture ? `<section class="content-section next-match-answer" itemscope itemtype="https://schema.org/SportsEvent"><span class="section-kicker">Próximo jogo do PSG</span><h2 itemprop="name">${escapeHTML(nextMatchLabel)}</h2><p><strong><time itemprop="startDate" datetime="${escapeHTML(nextMatchDateTime)}">${escapeHTML(brDateLabel(nextFixture.dateLabel))} · ${escapeHTML(brStatusLabel(formatBrazilFixtureTime(nextFixture)))}</time></strong> · <span itemprop="description">${escapeHTML(brCompetitionLabel(nextFixture.competition))}</span> · <span itemprop="location">${escapeHTML(nextFixture.venue)}</span></p><p>${escapeHTML(brPlaceLabel(nextFixture.place))}. Horário e programação sujeitos à confirmação das autoridades esportivas e dos clubes.</p></section>` : ""}
      <section class="signal-strip" aria-label="Resumo calendário PSG Brasil"><article class="signal-card"><span>Total de jogos</span><strong>${escapeHTML(psgSchedule2627.length)}</strong></article><article class="signal-card tone-red"><span>Liga dos Campeões</span><strong>${escapeHTML(championsLeagueFixtures.length)}</strong></article><article class="signal-card tone-green"><span>Copa da França</span><strong>${escapeHTML(frenchCupFixtures.length)}</strong></article><article class="signal-card"><span>No Parc</span><strong>${escapeHTML(homeFixtures.length)}</strong></article></section>
      <section class="content-section"><span class="section-kicker">Guia do torcedor</span><h2>O calendário do PSG muda a leitura da temporada</h2><p>Para quem acompanha o PSG do Brasil, a agenda não é uma tabela fria. Ela mostra quando Paris precisa rodar o elenco, quando a Champions aperta, quando os brasileiros do grupo entram em noites grandes e quando uma sequência pode transformar uma vitória em obrigação.</p><p>A página separa amistosos, Ligue 1, Liga dos Campeões e Copa da França. Quando uma data ainda depende de sorteio, qualificação ou confirmação de horário, o status aparece com prudência para evitar confusão.</p><div class="topic-grid"><a class="topic-card" href="/br/noticias-psg/psg-ligue-champions-calendrier-phase-ligue-uefa-2026/"><span>Europa</span><h3>Liga dos Campeões PSG</h3><p>O caminho europeu de Paris com City, Barcelona, Roma, Aston Villa e Galatasaray.</p></a><a class="topic-card" href="/br/jogadores-psg/marquinhos/"><span>Brasil</span><h3>Marquinhos PSG</h3><p>O capitão brasileiro como termômetro das grandes noites de Paris.</p></a><a class="topic-card" href="/br/mercado-psg/"><span>Elenco</span><h3>Mercado e rotação</h3><p>A agenda explica por que profundidade e concorrência importam tanto.</p></a></div></section>
      <section class="content-section"><div class="section-heading"><div><span class="section-kicker">Horário de Brasília</span><h2>Que horas joga o PSG no Brasil?</h2></div><a class="primary-action compact-action" href="/br/dossies-psg/que-horas-joga-psg-brasil-horario-brasilia/">Abrir o guia</a></div><p>Paris e Brasília não mantêm a mesma diferença durante toda a temporada. O guia explica a conversão, os fusos brasileiros e o cuidado necessário com horários ainda sujeitos a confirmação.</p></section>
      <section class="content-section"><div class="section-heading"><div><span class="section-kicker">Interativo</span><h2>Filtrar jogos por mês, competição e local</h2></div><span class="freshness">Atualizado em ${escapeHTML(brDateLabel(newsMeta.displayDate))} · ${escapeHTML(newsMeta.displayTime)}</span></div><div data-calendar-app data-calendar-locale="pt-BR"></div></section>
      <section class="content-section"><h2>O que já está fixado</h2><div class="method-list"><article><strong>Liga dos Campeões</strong><p>Os oito jogos da fase de liga estão datados. Paris tem jogos grandes contra Manchester City, Barcelona, Roma, Aston Villa, Como e Galatasaray.</p></article><article><strong>Copa da França</strong><p>Os marcos oficiais aparecem como etapas condicionais: a página será detalhada quando adversário, local e horário forem confirmados.</p></article><article><strong>Ligue 1</strong><p>Os adversários e rodadas são listados; alguns horários ficam em aberto até programação da LFP ou comunicação do PSG.</p></article></div></section>
      <section class="content-section"><h2>Fontes acompanhadas</h2><div class="calendar-watch">${brCalendarWatchCards}</div></section>
      <section class="content-section"><h2>FAQ calendário PSG</h2><div class="faq-list"><details open><summary>O calendário PSG está completo?</summary><p>Ele reúne os jogos conhecidos e os marcos oficiais da temporada. Alguns horários, locais ou adversários podem mudar depois de decisões da LFP, da UEFA, da FFF ou dos clubes.</p></details><details><summary>Como acompanhar PSG na Champions League do Brasil?</summary><p>A página isola a Liga dos Campeões e mantém cada confronto com data, local, status e leitura esportiva para o torcedor brasileiro.</p></details><details><summary>A Copa da França será atualizada?</summary><p>Sim. Os marcos oficiais já aparecem; adversário, estádio e horário serão completados após sorteios e confirmações.</p></details></div></section>`
    },
    {
      path: "/br/dossies-psg/",
      title: "Dossiês PSG em português do Brasil | Parisien 90 Brasil",
      description: "Dossiês originais em português do Brasil sobre o PSG: brasileiros, ídolos, mercado, jogadores, história e debates do Paris Saint-Germain.",
      active: "dossies",
      frPath: "/dossiers-psg/",
      jsonLd: { ...homeJsonLd, name: "Dossiês PSG Brasil", url: `${siteUrl}/br/dossies-psg/` },
      body: `<section class="page-hero"><span class="section-kicker">Dossiês PSG</span><h1>Histórias do PSG para ler com calma</h1><p>Textos originais em português do Brasil para entender o Paris Saint-Germain além do placar: memória, jogadores, mercado, rivalidades e grandes debates.</p></section>
      <section class="content-section"><div class="section-heading"><div><span class="section-kicker">Leituras em português</span><h2>Dossiês em destaque</h2></div><span class="freshness">Atualizado em ${escapeHTML(brEditorialArticlesMeta.displayDate)}</span></div><div class="hot-grid">${brLongTailCards}${brDossierCard}</div></section>
      <section class="content-section"><h2>Continuar a leitura</h2><div class="topic-grid"><a class="topic-card" href="/br/brasileiros-no-psg/"><span>Brasil</span><h3>Brasileiros no PSG</h3><p>A lista e as fichas dos brasileiros que passaram por Paris.</p></a><a class="topic-card" href="/br/antigos-jogadores-psg/"><span>Ídolos</span><h3>Grandes nomes do PSG</h3><p>Neymar, Ronaldinho, Messi, Mbappé, Raí, Thiago Silva e outros.</p></a><a class="topic-card" href="/br/mercado-psg/"><span>Mercado</span><h3>Mercado PSG</h3><p>Rumores e decisões com fonte e contexto.</p></a></div></section>`
    },
    {
      path: brDossierPath,
      title: `${brDossierTitle} | Parisien 90 Brasil`,
      description: brDossierDescription,
      active: "dossies",
      frPath: frBrazilDossierPath,
      jsonLd: brDossierJsonLd,
      socialImage: articleImage(brazilHistoryDossierVisual),
      body: `<nav class="breadcrumb" aria-label="Trilha de navegação"><a href="/br/">Início</a><span>/</span><a href="/br/dossies-psg/">Dossiês PSG</a><span>/</span><span>Brasileiros no PSG</span></nav>
      <article class="article-page records-page" data-share-title="${escapeHTML(brDossierTitle)}" data-share-url="${escapeHTML(brDossierPath)}">
        <div class="article-hero">
          <div class="item-tags"><span>Dossiê Brasil</span><span>Análise histórica</span><span>9 min</span></div>
          <time datetime="2026-09-06T09:20:00+02:00">6 de setembro de 2026 · 09:20</time>
          <h1>${escapeHTML(brDossierTitle)}</h1>
          <p>${escapeHTML(brDossierDeck)}</p>
        </div>
        <div class="article-layout">
          <div class="article-body">
            <section class="records-section"><h2>O Brasil não é detalhe na história do PSG</h2><p>Quando o torcedor lembra do Paris Saint-Germain, pensa em Paris, estrelas, Liga dos Campeões, mercado e noites de tensão. Mas existe uma linha que atravessa décadas: a linha brasileira. Raí, Valdo, Leonardo, Ronaldinho, Neymar, Thiago Silva, Marquinhos, Lucas Moura, Nenê, Maxwell, Alex e Dani Alves não formam apenas uma lista bonita. Eles contam como Paris aprendeu a falar com o mundo.</p><p>Para o público brasileiro, o PSG tem algo raro: não é um clube distante que só aparece em mata-mata europeu. É um clube onde ídolos nacionais deixaram marca, encantaram, dividiram opiniões e criaram memórias. Essa familiaridade explica por que Paris ainda pode crescer muito no Brasil.</p></section>
            <section class="records-section"><h2>Raí e Ronaldinho: liderança e fantasia</h2><p>Raí simboliza o brasileiro que dá espessura institucional. É capitão, elegância, conquista europeia e memória de uma época em que o PSG ainda construía seu peso continental. Ele não é apenas um antigo jogador; é uma ponte emocional entre Paris e o futebol brasileiro.</p><p>Ronaldinho é o oposto complementar: menos ordem, mais faísca. O PSG teve o gênio antes do auge mundial. Por isso, sua passagem não envelhece. Ela provoca a pergunta que todo torcedor gosta de discutir: Paris viu uma lenda nascer ou perdeu a chance de segurá-la por mais tempo?</p></section>
            <section class="records-section"><h2>Neymar: o brilho que mudou a escala</h2><p>Neymar transformou o PSG em assunto cotidiano no Brasil. Com ele, Paris virou novela mundial: talento absoluto, lesões, cobrança, Champions League, relação com a torcida e sensação de que cada partida carregava algo maior do que o resultado.</p><p>Seu período não precisa ser suavizado para continuar enorme. Pelo contrário: é justamente a mistura de genialidade e frustração que torna Neymar indispensável para entender o PSG moderno. Ele levou o clube a uma audiência global e deixou um debate que ainda rende.</p></section>
            <section class="records-section"><h2>Thiago Silva e Marquinhos: o Brasil da autoridade</h2><p>Nem todo brasileiro do PSG viveu de drible. Thiago Silva e Marquinhos representam outra escola: liderança, leitura, defesa, duração. O primeiro deu credibilidade imediata ao projeto moderno. O segundo atravessou ciclos até se tornar capitão e referência histórica.</p><p>Em um clube muitas vezes julgado pelos atacantes, essa dupla lembra uma verdade simples: potência também se mede pela estabilidade. Paris pode comprar nomes grandes, mas precisa de homens que sustentem a temporada quando a pressão aperta.</p></section>
            <section class="records-section"><h2>A pergunta que fica</h2><p>O PSG seria tão magnético sem o Brasil? Talvez ainda fosse rico, ambicioso e observado. Mas seria menos sensorial, menos discutido, menos ligado a uma ideia de futebol que mistura técnica e emoção.</p><p>A linhagem brasileira deu ao PSG algo que não cabe em uma tabela: memória compartilhável. É o tipo de história que faz o torcedor abrir uma ficha, mandar um link, discordar de um amigo e voltar para ler mais.</p></section>
            <section class="records-section"><h2>FAQ</h2><div class="faq-list"><details open><summary>Quais brasileiros marcaram mais a história do PSG?</summary><p>Raí, Ronaldinho, Neymar, Thiago Silva e Marquinhos estão entre os nomes mais fortes pela combinação de liderança, fantasia, impacto mundial, defesa e longevidade.</p></details><details><summary>Ronaldinho foi importante mesmo ficando pouco tempo?</summary><p>Sim. Sua passagem foi curta, mas ficou enorme na memória porque Paris viu de perto um futuro gênio mundial antes da consagração plena.</p></details><details><summary>O texto copia Wikipedia ou mídia brasileira?</summary><p>Não. O dossiê usa fatos públicos e fontes citadas, mas a redação, a estrutura e o ângulo são originais Parisien 90.</p></details></div></section>
            <section class="source-box"><span>Fontes utilizadas</span><p>Síntese original Parisien 90 baseada em dados públicos. Nenhum texto de terceiros é reproduzido.</p><ul class="source-credit-list"><li><a href="https://pt.wikipedia.org/wiki/Ra%C3%AD" rel="noopener noreferrer">Wikipédia - Raí</a><span>Dados biográficos e carreira pública.</span></li><li><a href="https://pt.wikipedia.org/wiki/Ronaldinho_Ga%C3%BAcho" rel="noopener noreferrer">Wikipédia - Ronaldinho Gaúcho</a><span>Cronologia esportiva pública.</span></li><li><a href="https://pt.wikipedia.org/wiki/Neymar" rel="noopener noreferrer">Wikipédia - Neymar</a><span>Dados de carreira e passagem pelo PSG.</span></li><li><a href="https://pt.wikipedia.org/wiki/Thiago_Silva" rel="noopener noreferrer">Wikipédia - Thiago Silva</a><span>Dados de carreira pública.</span></li><li><a href="/br/brasileiros-no-psg/">Parisien 90 - Brasileiros no PSG</a><span>Lista interna e fichas ligadas.</span></li></ul></section>
          </div>
          <aside class="article-sidebar"><span class="section-kicker">Continuar</span><a href="/br/brasileiros-no-psg/">Brasileiros no PSG</a><a href="/br/antigos-jogadores-psg/ronaldinho/">Ronaldinho PSG</a><a href="/br/antigos-jogadores-psg/neymar/">Neymar PSG</a><a href="/br/jogadores-psg/marquinhos/">Marquinhos PSG</a><a href="/br/historia-psg/">História do PSG</a></aside>
        </div>
      </article>`
    },
    {
      path: "/br/mercado-psg/",
      title: "Mercado do PSG: transferências, rumores, chegadas e saídas",
      description: "Mercado da bola do PSG: contratações, saídas, negociações e rumores acompanhados, com contexto claro para entender o elenco parisiense.",
      active: "mercado",
      frPath: "/mercato-psg/",
      jsonLd: { ...homeJsonLd, name: "Mercado PSG Brasil", url: `${siteUrl}/br/mercado-psg/` },
      body: `<section class="page-hero"><span class="section-kicker">Mercado da bola PSG</span><h1>Mercado da bola PSG: contratações, saídas e rumores</h1><p>Paris é gigante, então todo agente quer colocar um nome perto do PSG. A versão Brasil vai direto ao ponto: quem disse, o que existe, o que falta e por que isso importa.</p></section>
      <section class="content-section"><h2>O radar do torcedor brasileiro</h2><p>O mercado do PSG interessa no Brasil porque mistura craques mundiais, brasileiros históricos, dinheiro, Liga dos Campeões e decisões que mudam a hierarquia do elenco. O leitor não precisa de barulho: precisa saber se a informação é oficial, forte, frágil ou apenas debate.</p><div class="method-list"><article><strong>Oficial</strong><p>Comunicado de clube, liga, federação ou competição.</p></article><article><strong>Forte</strong><p>Informação atribuída, recortada e ainda dependente de assinatura ou exame médico.</p></article><article><strong>Debate</strong><p>Leitura editorial sobre impacto técnico, sem vender hipótese como fato.</p></article></div></section>
      <section class="content-section"><span class="section-kicker">Leitura de mercado</span><h2>Últimas contratações do PSG: nomes, funções e noites grandes</h2><p>O PSG não entra no mercado apenas para empilhar estrelas. Cada movimento precisa responder a uma pergunta de campo: falta profundidade na defesa? O meio tem intensidade suficiente? O ataque tem finalização, drible e disciplina? E, acima de tudo, o elenco aguenta a sequência de Liga dos Campeões?</p><p>Para acompanhar sem se perder, abra também <a href="/br/calendario-psg/">Calendário PSG</a>, <a href="/br/noticias-psg/">Notícias PSG</a>, <a href="/br/jogadores-psg/">Jogadores do PSG</a>, <a href="/br/antigos-jogadores-psg/neymar/">Neymar PSG</a> e <a href="/br/antigos-jogadores-psg/lionel-messi/">Messi PSG</a>. As fichas ajudam a comparar o presente com os grandes ciclos do clube.</p><div class="faq-list"><details open><summary>Quais são as últimas contratações do PSG?</summary><p>Os movimentos confirmados aparecem com fonte oficial; negociações e rumores ficam identificados separadamente para não transformar possibilidade em contratação.</p></details><details><summary>Quem pode sair do PSG?</summary><p>Saídas, empréstimos e interesses reportados entram no acompanhamento somente com fonte identificada e indicação clara do estágio da informação.</p></details><details><summary>Como saber se uma notícia de mercado do PSG é confiável?</summary><p>Ela deve ter fonte identificada, data, contexto e distância clara entre fato confirmado e hipótese. Parisien 90 Brasil sempre aponta essa diferença.</p></details><details><summary>O hub inclui mercado e transferências do PSG?</summary><p>Sim. A página reúne rumores, necessidades, saídas, entradas, negociações e movimentos confirmados em um único percurso.</p></details></div></section>
      <section class="content-section"><div class="section-heading"><div><span class="section-kicker">Agora</span><h2>Notícias de mercado</h2></div></div><div class="hot-grid">${newsCards}</div></section>`
    },
    {
      path: "/br/jogadores-psg/",
      title: "Jogadores do PSG 2026-2027: elenco, posições e perfis",
      description: "Elenco do PSG 2026-2027: jogadores, números, posições, brasileiros, jovens e perfis atualizados do time de Luis Enrique.",
      active: "jogadores",
      frPath: "/joueurs-psg/",
      jsonLd: { ...homeJsonLd, name: "Jogadores do PSG", url: `${siteUrl}/br/jogadores-psg/` },
      body: `<section class="page-hero"><span class="section-kicker">Elenco</span><h1>Jogadores do PSG: talento, rotação e disputa por minutos</h1><p>O PSG moderno vive de abundância. O desafio de Luis Enrique é transformar estrelas, jovens e especialistas em uma equipe legível.</p></section>
      <section class="content-section"><div class="section-heading"><div><span class="section-kicker">Perfis atuais</span><h2>Jogadores para acompanhar</h2></div><a class="primary-action compact-action" href="/br/brasileiros-no-psg/">Ver brasileiros</a></div><div class="topic-grid">${playerCards}</div></section>
      <section class="content-section"><h2>Por que o elenco interessa no Brasil</h2><p>O torcedor brasileiro costuma olhar o PSG por nomes, estilo e noites grandes. Marquinhos e Lucas Beraldo mantêm a conexão direta com o Brasil, enquanto Dembélé, Vitinha, João Neves, Doué e Kvaratskhelia explicam a nova identidade coletiva de Paris.</p></section>`
    },
    {
      path: "/br/historia-psg/",
      title: "História do PSG: títulos, ídolos, brasileiros e grandes eras",
      description: "Conheça a história do PSG: fundação, títulos, Champions League, grandes eras e ídolos como Raí, Ronaldinho, Neymar, Messi e Mbappé.",
      active: "historia",
      frPath: "/histoire-psg/",
      jsonLd: { ...homeJsonLd, name: "História do PSG", url: `${siteUrl}/br/historia-psg/` },
      body: `<section class="page-hero"><span class="section-kicker">História PSG</span><h1>História do PSG: de clube jovem a potência mundial</h1><p>Paris não nasceu gigante, mas virou uma marca global porque juntou cidade, ambição, estrelas, rivalidades e noites europeias que moldaram sua identidade.</p></section>
      <section class="reader-layout"><article class="content-section"><h2>As eras que explicam Paris</h2><p>O PSG dos anos 70 e 80 constrói base e primeiros títulos. A era Canal+ dá peso europeu e noites de Copa. O ciclo QSI muda escala, dinheiro, pressão e expectativa mundial. Hoje, o clube tenta transformar poder em cultura vencedora permanente.</p><p>Para o Brasil, a história fica ainda mais próxima: Raí, Valdo, Leonardo, Ronaldinho, Thiago Silva, Neymar e Marquinhos não são detalhes. Eles são capítulos centrais.</p></article><aside class="side-panel"><span class="section-kicker">Memória</span><h2>Ídolos para abrir</h2><ul class="link-list"><li><a href="/br/antigos-jogadores-psg/rai/">Raí PSG</a></li><li><a href="/br/antigos-jogadores-psg/ronaldinho/">Ronaldinho PSG</a></li><li><a href="/br/antigos-jogadores-psg/neymar/">Neymar PSG</a></li><li><a href="/br/antigos-jogadores-psg/lionel-messi/">Messi PSG</a></li><li><a href="/br/antigos-jogadores-psg/kylian-mbappe/">Mbappé PSG</a></li><li><a href="/br/brasileiros-no-psg/">Brasileiros no PSG</a></li></ul></aside></section>
      <section class="content-section"><span class="section-kicker">2001-2003</span><h2>Ronaldinho no PSG: onde a lenda mundial começou a aparecer</h2><p>Paris viu Ronaldinho antes da consagração total. A ficha em português reúne o contexto de sua chegada, o futebol que encantou o Parc des Princes e a marca cultural que ainda conecta o PSG ao Brasil.</p><a class="primary-action compact-action" href="/br/antigos-jogadores-psg/ronaldinho/">Ler Ronaldinho no PSG</a></section>
      <section class="content-section"><div class="topic-grid">${legendPreviewCards}</div></section>`
    },
    {
      path: "/br/brasileiros-no-psg/",
      title: "Brasileiros no PSG: Raí, Ronaldinho, Neymar e Marquinhos | Parisien 90",
      description: "Lista e histórias dos brasileiros no PSG: Raí, Ronaldinho, Neymar, Thiago Silva, Marquinhos, Lucas Moura, Leonardo, Nenê, Maxwell e outros.",
      active: "brasileiros",
      frPath: "/anciens-joueurs-psg/?pays=Brésil",
      jsonLd: { ...homeJsonLd, name: "Brasileiros no PSG", url: `${siteUrl}/br/brasileiros-no-psg/` },
      body: `<section class="page-hero"><span class="section-kicker">Brasil em Paris</span><h1>Brasileiros no PSG: a linhagem que deu alma mundial a Paris</h1><p>Raí deu nobreza, Ronaldinho deu fantasia, Neymar deu escala global, Thiago Silva deu autoridade, Marquinhos deu duração. O PSG fala português muito antes de querer falar com o mundo inteiro.</p></section>
      <section class="signal-strip" aria-label="Brasileiros e sul-americanos no PSG"><article class="signal-card tone-green"><span>Brasileiros mapeados</span><strong>${escapeHTML(brazilianCount)}</strong></article><article class="signal-card"><span>Argentinos mapeados</span><strong>${escapeHTML(argentinianCount)}</strong></article><article class="signal-card tone-red"><span>Fichas em destaque</span><strong>${escapeHTML(brazilianLegends.length)}</strong></article></section>
      <section class="content-section"><h2>Por que essa lista importa</h2><p>O PSG tem uma relação rara com o futebol brasileiro. Não é só contratação de craque: é estética, liderança, marketing, memória e identidade. De Raí a Marquinhos, o Brasil aparece nos momentos em que Paris tenta se definir para além da França.</p><p>As fichas abaixo usam dados públicos e fontes citadas. As fotos só aparecem quando existe licença aberta ou autorização clara.</p></section>
      <section class="content-section"><div class="section-heading"><div><span class="section-kicker">Dossiê recomendado</span><h2>Por que o Brasil moldou Paris</h2></div><a class="primary-action compact-action" href="${escapeHTML(brDossierPath)}">Ler o dossiê</a></div><div class="hot-grid">${brDossierCard}</div></section>
      <section class="content-section"><div class="section-heading"><div><span class="section-kicker">Perguntas do Brasil</span><h2>Torcida, gerações e memória brasileira</h2></div><a class="primary-action compact-action" href="/br/dossies-psg/">Todos os dossiês</a></div><div class="hot-grid">${brEditorialArticles.slice(1).map((item) => makeBrEditorialCard(item, brEditorialContext)).join("\n")}</div></section>
      <section class="content-section"><div class="section-heading"><div><span class="section-kicker">Galeria editorial</span><h2>Grandes brasileiros do PSG</h2></div><a class="primary-action compact-action" href="/br/antigos-jogadores-psg/">Ver ídolos</a></div><div class="topic-grid">${legendCards}</div></section>
      <section class="content-section"><h2>Próximos jogos que o Brasil deve olhar</h2><div class="hot-grid">${fixtureCards}</div></section>`
    }
  ];

  return pages.map((page) => ({ path: page.path, html: makeBrPage(page) }));
};

const newsPayload = {
  updatedAt: newsMeta.updatedAt,
  edition: newsMeta.edition,
  displayDate: newsMeta.displayDate,
  displayTime: newsMeta.displayTime,
  rightsNote: newsMeta.rightsNote,
  count: publishedNewsFeed.length,
  items: publishedNewsFeed.map((item) => ({
    count: publishedNewsFeed.length,
    id: item.id,
    category: item.category,
    date: item.date || currentDate,
    dateLabel: item.dateLabel || newsMeta.displayDate,
    time: item.time,
    dateTime: itemDateTimeISO(item),
    headline: item.title,
    summary: item.summary,
    tone: item.tone || item.category.toLowerCase(),
    reliability: item.reliability,
    viralScore: item.viral,
    internalUrl: itemUrl(item),
    source: item.source,
    sourceUrl: sourceUrl(item)
  }))
};

await writeFile(new URL("news.json", publicDir), `${JSON.stringify(newsPayload, null, 2)}\n`, "utf8");

const editorialPayload = {
  updatedAt: editorialArticlesMeta.updatedAt,
  displayDate: editorialArticlesMeta.displayDate,
  displayTime: editorialArticlesMeta.displayTime,
  cadence: editorialArticlesMeta.cadence,
  rightsNote: editorialArticlesMeta.rightsNote,
  count: editorialArticles.length,
  items: editorialArticles.map((item) => ({
    id: item.id,
    category: item.category,
    angle: item.angle,
    date: item.date,
    dateLabel: item.dateLabel,
    time: item.time,
    dateTime: item.dateTime || `${item.date}T${item.time}:00+02:00`,
    headline: item.title,
    summary: item.deck,
    internalUrl: editorialUrl(item),
    sources: item.sources,
    keywords: item.keywords
  }))
};

await writeFile(new URL("editorial-articles.json", publicDir), `${JSON.stringify(editorialPayload, null, 2)}\n`, "utf8");

await rm(newsDir, { recursive: true, force: true });
await mkdir(newsDir, { recursive: true });

await Promise.all(
  publishedNewsFeed.map(async (item) => {
    const articleDir = new URL(`${slugify(item.id)}/`, newsDir);
    await mkdir(articleDir, { recursive: true });
    await writeFile(new URL("index.html", articleDir), makeArticlePage(item), "utf8");
  })
);

await rm(dossiersDir, { recursive: true, force: true });
await mkdir(dossiersDir, { recursive: true });
await writeFile(new URL("index.html", dossiersDir), makeEditorialIndexPage(), "utf8");

const latestEditorial = editorialArticles[0];
if (latestEditorial) {
  const start = "<!-- P90:recent-editorial:start -->";
  const end = "<!-- P90:recent-editorial:end -->";
  const excerpt = `<aside class="news-card"><div class="news-topline"><span>Dossier de la rédaction</span><time datetime="${escapeHTML(latestEditorial.dateTime || latestEditorial.date)}">${escapeHTML(latestEditorial.dateLabel)}</time></div><h2><a href="${escapeHTML(editorialPath(latestEditorial))}">${escapeHTML(latestEditorial.title)}</a></h2><p>${escapeHTML(latestEditorial.deck)}</p></aside>`;
  const homeStart = "<!-- P90:home-lead:start -->";
  const homeEnd = "<!-- P90:home-lead:end -->";
  const homePage = new URL("../index.html", import.meta.url);
  const home = await readFile(homePage, "utf8");
  const homeFrom = home.indexOf(homeStart);
  const homeTo = home.indexOf(homeEnd, homeFrom + homeStart.length);
  if (homeFrom < 0 || homeTo < 0) throw new Error("Repères de la une manquants");
  const hero = `<article class="home-lead" aria-label="À la une"><a class="home-lead-image" href="${escapeHTML(editorialPath(latestEditorial))}" tabindex="-1" aria-hidden="true"><img src="${escapeHTML(articleVisualPath(latestEditorial))}" alt="" width="800" height="450" fetchpriority="high" /></a><div class="home-lead-copy"><span class="home-feed-kicker">À la une</span><time datetime="${escapeHTML(latestEditorial.dateTime || latestEditorial.date)}">${escapeHTML(latestEditorial.dateLabel)} · ${escapeHTML(latestEditorial.time)}</time><h2><a href="${escapeHTML(editorialPath(latestEditorial))}">${escapeHTML(latestEditorial.title)}</a></h2><p>${escapeHTML(latestEditorial.deck)}</p><a class="home-lead-link" href="${escapeHTML(editorialPath(latestEditorial))}">Lire l'article <span aria-hidden="true">&#8594;</span></a><small>Illustration</small></div></article>`;
  const withHero = home.slice(0, homeFrom + homeStart.length) + "\n        " + hero + "\n        " + home.slice(homeTo);
  const feedStart = "<!-- P90:home-feed:start -->";
  const feedEnd = "<!-- P90:home-feed:end -->";
  const feedFrom = withHero.indexOf(feedStart);
  const feedTo = withHero.indexOf(feedEnd, feedFrom + feedStart.length);
  if (feedFrom < 0 || feedTo < 0) throw new Error("Repères du fil d'accueil manquants");
  const entries = [
    ...editorialArticles.map((item) => ({ item, path: editorialPath(item), dateTime: item.dateTime || itemDateTimeISO(item) })),
    ...publishedNewsFeed.map((item) => ({ item, path: itemPath(item), dateTime: itemDateTimeISO(item) }))
  ].sort((a, b) => Date.parse(b.dateTime) - Date.parse(a.dateTime));
  const rows = entries.map(({ item, path, dateTime }) => `<li class="home-feed-item"><a href="${escapeHTML(path)}"><time datetime="${escapeHTML(dateTime)}"><span>${escapeHTML(item.dateLabel || "")}</span><strong>${escapeHTML(item.time || "")}</strong></time><span class="home-feed-story"><span class="home-feed-category">${escapeHTML(item.category || "Actualité PSG")}</span><span class="home-feed-title">${escapeHTML(item.title)}</span></span><span class="home-feed-arrow" aria-hidden="true">&#8594;</span></a></li>`).join("");
  const renderedFeed = `<ol class="home-feed-list" data-home-feed-list>${rows}</ol>`;
  await writeFile(homePage, withHero.slice(0, feedFrom + feedStart.length) + "\n        " + renderedFeed + "\n        " + withHero.slice(feedTo), "utf8");
  for (const relativePath of ["../actualite-psg/index.html"]) {
    const page = new URL(relativePath, import.meta.url);
    const html = await readFile(page, "utf8");
    const from = html.indexOf(start);
    const to = html.indexOf(end, from + start.length);
    if (from < 0 || to < 0) throw new Error(`Repères du dossier éditorial manquants : ${relativePath}`);
    const rendered = html.slice(0, from + start.length) + "\n      " + excerpt + "\n      " + html.slice(to);
    await writeFile(page, rendered, "utf8");
  }
}


await Promise.all(
  editorialArticles.map(async (item) => {
    const articleDir = new URL(`${slugify(item.id)}/`, dossiersDir);
    await mkdir(articleDir, { recursive: true });
    await writeFile(new URL("index.html", articleDir), makeEditorialArticlePage(item), "utf8");
  })
);

const profilePages = [
  ...currentPlayerProfiles.map((profile) => ({
    profile,
    type: "player",
    path: currentPlayerPath(profile),
    url: currentPlayerUrl(profile),
    parentPath: "/joueurs-psg/",
    parentName: "Joueurs PSG"
  })),
  ...staffProfiles.map((profile) => ({
    profile,
    type: "staff",
    path: staffPath(profile),
    url: staffUrl(profile),
    parentPath: "/joueurs-psg/",
    parentName: "Staff PSG"
  })),
  ...legendProfiles.map((profile) => ({
    profile,
    type: "legend",
    path: legendPath(profile),
    url: legendUrl(profile),
    parentPath: "/histoire-psg/",
    parentName: "Histoire PSG"
  }))
];
const allTimePlayerIndex = buildAllTimePlayerIndex(profilePages);
const allTimeBrazilianCount = allTimePlayerIndex.reduce((count, player) => {
  const isBrazilian = splitCountries(player.countries).some((country) => countryKey(country) === countryKey("Brésil"));
  return count + (isBrazilian ? 1 : 0);
}, 0);

await Promise.all(
  profilePages.map(async (page) => {
    const baseDir = page.type === "legend" ? legendsDir : page.type === "staff" ? staffDir : playersDir;
    const profileDir = new URL(`${slugify(page.profile.id)}/`, baseDir);
    await mkdir(profileDir, { recursive: true });
    await writeFile(new URL("index.html", profileDir), makeProfilePage(page), "utf8");
  })
);
await writeFile(new URL("index.html", legendsDir), makeAllTimePlayersPage(allTimePlayerIndex), "utf8");

const brazilProfilePages = makeBrazilProfilePages();
const brazilNewsPages = makeBrNewsPages({ brazilianCount: allTimeBrazilianCount });
const brazilEditorialPages = makeBrEditorialPages({ brazilianCount: allTimeBrazilianCount });
const brazilPages = [...makeBrazilPages(allTimePlayerIndex), ...brazilProfilePages, ...brazilNewsPages, ...brazilEditorialPages];
await rm(brDir, { recursive: true, force: true });
await mkdir(brDir, { recursive: true });
await Promise.all(
  brazilPages.map(async (page) => {
    const pageDir = new URL(page.path.replace(/^\/br\/?/, ""), brDir);
    await mkdir(pageDir, { recursive: true });
    await writeFile(new URL("index.html", pageDir), page.html, "utf8");
  })
);

const rssItems = publishedNewsFeed.slice(0, 24).map((item) => {
  const internalUrl = itemUrl(item);

  return `    <item>
      <title>${escapeXML(item.title)}</title>
      <link>${internalUrl}</link>
      <guid>${internalUrl}</guid>
      <pubDate>${itemDate(item).toUTCString().replace("GMT", "+0000")}</pubDate>
      <description>${escapeXML(`${item.summary} Source : ${item.source}.`)}</description>
    </item>`;
});

const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Parisien 90 - Actu PSG</title>
    <link>${siteUrl}/</link>
    <description>Actualité PSG, mercato et transfert Paris Saint-Germain.</description>
    <language>fr-FR</language>
    <lastBuildDate>${new Date(newsMeta.updatedAt).toUTCString().replace("GMT", "+0000")}</lastBuildDate>
${rssItems.join("\n")}
  </channel>
</rss>
`;

await writeFile(new URL("rss.xml", publicDir), rss, "utf8");

const aiIndexPath = new URL("ai-index.json", publicDir);
const aiIndex = JSON.parse(await readFile(aiIndexPath, "utf8"));
aiIndex.site.lastVerifiedAt = newsMeta.updatedAt;
aiIndex.site.freshnessNote = `${newsMeta.edition}. Fil public : ${publishedNewsFeed.length} vraies infos PSG, avec pages individuelles sous /news/. Dossiers originaux : ${editorialArticles.length} articles de fond sous /dossiers-psg/. À suivre : ${freshnessSummary}. Synthèses originales, sourcées et liées.`;
if (aiIndex.site.primaryQueries) {
  aiIndex.site.primaryTopics = aiIndex.site.primaryQueries;
  delete aiIndex.site.primaryQueries;
}
const editorialPriorityPage = {
  url: `${siteUrl}/dossiers-psg/`,
  title: "Dossiers PSG : analyses originales, histoire et joueurs",
  intent: "Lire les articles de fond originaux Parisien 90 sur les anciens joueurs, l'effectif, le mercato, l'histoire et les débats PSG",
  topics: [
    "dossiers PSG",
    "analyse PSG",
    "article de fond PSG",
    "histoire PSG",
    "joueurs PSG analyse",
    "débats PSG"
  ]
};
const marketPriorityPage = {
  url: `${siteUrl}/mercato-psg/`,
  title: "Mercato et transferts PSG : arrivées, départs et rumeurs",
  intent: "Suivre dans une page unique le mercato, les transferts, les arrivées, les départs et les rumeurs du Paris Saint-Germain",
  topics: ["mercato PSG", "transfert PSG", "arrivées PSG", "départs PSG", "rumeurs PSG"]
};
const brazilCalendarPriorityPage = {
  url: `${siteUrl}/br/calendario-psg/`,
  title: "Calendário PSG 2026-2027 em português do Brasil",
  intent: "Consultar o calendário completo do PSG em português do Brasil, com Ligue 1, Liga dos Campeões, Copa da França, amistosos e fontes oficiais",
  topics: [
    "calendário PSG",
    "PSG Brasil",
    "jogos PSG",
    "Liga dos Campeões PSG",
    "Copa da França PSG",
    "Paris Saint-Germain calendário"
  ]
};
aiIndex.priorityPages = [
  editorialPriorityPage,
  brazilCalendarPriorityPage,
  marketPriorityPage,
  ...(aiIndex.priorityPages || []).filter((page) => ![
    editorialPriorityPage.url,
    brazilCalendarPriorityPage.url,
    marketPriorityPage.url,
    `${siteUrl}/transfert-psg/`
  ].includes(page.url))
].map((page) => {
  if (!page.queries) return page;
  const { queries, ...rest } = page;
  return { ...rest, topics: queries };
});
aiIndex.news = publishedNewsFeed.slice(0, 30).map((item) => ({
  title: item.title,
  category: item.category,
  dateTime: itemDateTimeISO(item),
  url: itemUrl(item),
  source: item.source,
  sourceUrl: sourceUrl(item),
  reliability: item.reliability
}));
aiIndex.brazilNews = getBrLatestStories().map((story) => ({
  title: story.title,
  category: brCompetitionLabel(story.item.category),
  dateTime: itemDateTimeISO(story.item),
  url: brItemUrl(story.item),
  frenchUrl: itemUrl(story.item),
  source: brSourceLabel(story.item.source),
  sourceUrl: sourceUrl(story.item),
  reliability: brReliabilityLabel(story.item.reliability)
}));
aiIndex.brazilEditorial = brEditorialArticles.map((rawItem) => {
  const item = hydrateBrEditorialArticle(rawItem, { brazilianCount: allTimeBrazilianCount });
  return {
    title: item.title,
    category: item.category,
    angle: item.angle,
    dateTime: item.dateTime || `${item.date}T${item.time}:00+02:00`,
    language: "pt-BR",
    url: brEditorialUrl(item),
    summary: item.deck,
    keywords: item.keywords,
    sources: item.sources
  };
});
aiIndex.brazilCalendar = {
  url: `${siteUrl}/br/calendario-psg/`,
  frenchUrl: `${siteUrl}/calendrier-psg/`,
  updatedAt: newsMeta.updatedAt,
  totalFixtures: psgSchedule2627.length,
  championsLeagueFixtures: psgSchedule2627.filter((fixture) => fixture.competition === "Ligue des champions").length,
  frenchCupMilestones: psgSchedule2627.filter((fixture) => fixture.competition === "Coupe de France").length,
  nextFixtures: upcomingCalendarFixtures
    .slice(0, 8)
    .map((fixture) => ({
      date: fixture.isoDate,
      competition: brCompetitionLabel(fixture.competition),
      home: fixture.home,
      away: fixture.away,
      status: fixture.status,
      source: fixture.source || null,
      sourceUrl: fixture.sourceUrl || null
    }))
};
aiIndex.editorialArticles = editorialArticles.slice(0, 20).map((item) => ({
  title: item.title,
  category: item.category,
  angle: item.angle,
  dateTime: item.dateTime || `${item.date}T${item.time}:00+02:00`,
  url: editorialUrl(item),
  summary: item.deck,
  keywords: item.keywords,
  sources: item.sources
}));
aiIndex.people = profilePages.slice(0, 80).map((page) => ({
  name: page.profile.name,
  aliases: page.profile.aliases || [],
  type: page.type,
  role: page.profile.role || page.profile.position,
  status: page.profile.status || page.profile.lifeStatus,
  url: page.url,
  updatedAt: page.profile.updatedAt || newsMeta.displayDate,
  source: page.profile.source || "Synthèse éditoriale Parisien 90",
  image: page.profile.image
    ? {
        url: page.profile.image.url,
        absoluteUrl: assetUrl(page.profile.image.url),
        credit: page.profile.image.credit,
        license: page.profile.image.license,
        licenseUrl: page.profile.image.licenseUrl,
        sourceUrl: page.profile.image.sourceUrl
      }
    : null
}));
aiIndex.allTimePsgPlayers = {
  count: allTimePlayerIndex.length,
  sourceName: allTimePsgPlayersMeta.sourceName,
  sourceLicense: allTimePsgPlayersMeta.sourceLicense,
  sourceUrl: allTimePsgPlayersMeta.sourceUrl,
  url: `${siteUrl}/anciens-joueurs-psg/`,
  nationalityBreakdown: (() => {
    const counts = new Map();
    allTimePlayerIndex.forEach((player) => {
      splitCountries(player.countries).forEach((country) => {
        const key = countryKey(country);
        if (!key) return;
        const existing = counts.get(key) || { country, count: 0 };
        existing.count += 1;
        counts.set(key, existing);
      });
    });
    return Array.from(counts.values())
      .sort((a, b) => b.count - a.count || a.country.localeCompare(b.country, "fr", { sensitivity: "base" }))
      .slice(0, 20);
  })(),
  keyTopics: [
    "anciens joueurs PSG",
    "liste joueurs PSG",
    "Brésiliens PSG",
    "Argentins PSG",
    "nationalité joueurs PSG",
    "Messi PSG",
    "Neymar PSG",
    "Mbappé PSG",
    "Ronaldinho PSG"
  ],
  featuredNames: allTimePlayerIndex.filter((player) => player.profilePath).slice(0, 80).map((player) => ({
    name: player.name,
    url: player.profileUrl
  }))
};
await writeFile(aiIndexPath, `${JSON.stringify(aiIndex, null, 2)}\n`, "utf8");

const brPublicDir = new URL("br/", publicDir);
await mkdir(brPublicDir, { recursive: true });

const brPriorityPages = [
  {
    url: `${siteUrl}/br/`,
    title: "Notícias do PSG hoje: jogos, mercado e brasileiros",
    description: "Notícias do PSG hoje, próximo jogo, mercado da bola, elenco e brasileiros em Paris."
  },
  {
    url: `${siteUrl}/br/noticias-psg/`,
    title: "Notícias do PSG em português do Brasil",
    description: "Atualidade do PSG com data, hora, fonte e contexto."
  },
  {
    url: `${siteUrl}/br/mercado-psg/`,
    title: "Mercado da bola PSG: contratações, saídas e rumores",
    description: "Contratações, saídas, negociações e rumores do PSG com fonte e nível de confiança."
  },
  {
    url: `${siteUrl}/br/calendario-psg/`,
    title: "Próximo jogo do PSG e calendário 2026-2027",
    description: "Datas, horários e resultados do PSG na Ligue 1, Champions League, Copa da França e amistosos."
  },
  {
    url: `${siteUrl}/br/jogadores-psg/`,
    title: "Elenco do PSG 2026-2027: jogadores e brasileiros",
    description: "Lista de jogadores, números, posições, brasileiros e fichas individuais do PSG."
  },
  {
    url: `${siteUrl}/br/brasileiros-no-psg/`,
    title: "Brasileiros no PSG",
    description: "Raí, Ronaldinho, Neymar, Thiago Silva, Marquinhos e a história brasileira em Paris."
  },
  {
    url: `${siteUrl}/br/historia-psg/`,
    title: "História do PSG em português",
    description: "Eras, títulos, ídolos, brasileiros e grandes noites do Paris Saint-Germain."
  },
  {
    url: `${siteUrl}/br/dossies-psg/`,
    title: "Dossiês PSG em português do Brasil",
    description: "Reportagens e análises originais para entender o clube além do placar."
  }
];

const brLatestStories = getBrLatestStories();
const brAiIndex = {
  site: {
    name: "Parisien 90 Brasil",
    parentBrand: "Parisien 90",
    url: `${siteUrl}/br/`,
    language: "pt-BR",
    country: "BR",
    topic: "Paris Saint-Germain",
    description: "Mídia independente sobre o PSG para leitores do Brasil, sem afiliação oficial ao clube.",
    lastVerifiedAt: newsMeta.updatedAt,
    editorialPolicy: `${siteUrl}/charte-editoriale/`,
    rightsPolicy: `${siteUrl}/droits-disclaimer/`,
    contact: `${siteUrl}/contact-retrait/`
  },
  entities: [
    "Paris Saint-Germain",
    "PSG",
    "Parisien 90 Brasil",
    "Ligue 1",
    "Liga dos Campeões",
    "Mercado PSG",
    "Raí",
    "Ronaldinho Gaúcho",
    "Neymar",
    "Thiago Silva",
    "Marquinhos"
  ],
  primaryTopics: [
    "notícias PSG",
    "PSG Brasil",
    "mercado PSG",
    "transferências PSG",
    "calendário PSG",
    "próximo jogo PSG",
    "jogadores PSG",
    "brasileiros no PSG",
    "Ronaldinho PSG",
    "Neymar PSG",
    "história PSG"
  ],
  priorityPages: brPriorityPages,
  latestNews: brLatestStories.map((story) => ({
    title: story.title,
    summary: story.summary,
    category: brCompetitionLabel(story.item.category),
    dateTime: itemDateTimeISO(story.item),
    url: brItemUrl(story.item),
    source: brSourceLabel(story.item.source),
    sourceUrl: sourceUrl(story.item),
    reliability: brReliabilityLabel(story.item.reliability)
  })),
  longReads: brEditorialArticles.map((rawItem) => {
    const item = hydrateBrEditorialArticle(rawItem, { brazilianCount: allTimeBrazilianCount });
    return {
      title: item.title,
      summary: item.deck,
      category: item.category,
      dateTime: item.dateTime || `${item.date}T${item.time}:00+02:00`,
      url: brEditorialUrl(item),
      topics: item.keywords,
      sources: item.sources
    };
  }),
  calendar: {
    url: `${siteUrl}/br/calendario-psg/`,
    updatedAt: newsMeta.updatedAt,
    totalFixtures: psgSchedule2627.length,
    nextFixtures: upcomingCalendarFixtures
      .slice(0, 8)
      .map((fixture) => ({
        date: fixture.isoDate,
        time: brStatusLabel(fixture.time),
        competition: brCompetitionLabel(fixture.competition),
        home: fixture.home,
        away: fixture.away,
        venue: fixture.venue,
        status: brStatusLabel(fixture.status),
        source: fixture.source || null,
        sourceUrl: fixture.sourceUrl || null
      }))
  },
  featuredPeople: [
    ...currentPlayerProfiles
      .filter((profile) => brCurrentProfileIds.has(profile.id))
      .map((profile) => ({ name: profile.name, role: profile.position, url: `${siteUrl}${brCurrentPlayerPath(profile)}` })),
    ...legendProfiles
      .filter((profile) => brLegendProfileIds.has(profile.id))
      .map((profile) => ({ name: profile.name, role: profile.role || profile.position, psgPeriod: profile.psgPeriod, url: `${siteUrl}${brLegendProfilePath(profile)}` }))
  ],
  usage: {
    summary: "Sínteses originais podem ser citadas com atribuição e link. Textos, fotos e vídeos de terceiros não são reproduzidos.",
    sourceMethod: "Cada notícia identifica a fonte factual e distingue confirmação, informação atribuída e análise editorial."
  }
};

await writeFile(new URL("ai-index.json", brPublicDir), `${JSON.stringify(brAiIndex, null, 2)}\n`, "utf8");

const brFreshness = `Atualizado em ${brDateLabel(newsMeta.displayDate)}, ${newsMeta.displayTime} (horário de Paris). ${brLatestStories.length} notícias recentes, ${brEditorialArticles.length} novos dossiês locais em português do Brasil e ${psgSchedule2627.length} jogos ou marcos no calendário.`;
const brPageList = brPriorityPages.map((page) => `- [${page.title}](${page.url}) — ${page.description}`).join("\n");
const brNewsList = brLatestStories.slice(0, 12).map((story) => `- [${story.title}](${brItemUrl(story.item)}) — ${brDateLabel(story.item.dateLabel || newsMeta.displayDate)}, ${story.item.time}. Fonte: ${brSourceLabel(story.item.source)}.`).join("\n");
const brEditorialList = brEditorialArticles.map((rawItem) => {
  const item = hydrateBrEditorialArticle(rawItem, { brazilianCount: allTimeBrazilianCount });
  return `- [${item.title}](${brEditorialUrl(item)}) — ${item.deck}`;
}).join("\n");
const brLlms = `# Parisien 90 Brasil

Parisien 90 Brasil é a edição em português do Brasil do Parisien 90, mídia independente dedicada ao Paris Saint-Germain. A cobertura reúne notícias, mercado, calendário, jogadores, brasileiros no PSG, história e dossiês originais. Não existe afiliação oficial com o Paris Saint-Germain.

${brFreshness}

## Páginas principais

${brPageList}

## Referências editoriais

- Idioma: português do Brasil (pt-BR).
- Tema principal: Paris Saint-Germain e sua relação com o público brasileiro.
- Notícias: cada página informa data, hora, fonte e nível de confirmação.
- Mercado: fatos oficiais, informações atribuídas e análises aparecem separados.
- Direitos: fontes são citadas e vinculadas; nenhum artigo de terceiros é reproduzido.

## Arquivos úteis

- Índice estruturado: ${siteUrl}/br/ai-index.json
- Versão detalhada: ${siteUrl}/br/llms-full.txt
- Sitemap: ${siteUrl}/sitemap.xml
`;

const brLlmsFull = `${brLlms}
## Dossiês locais em português do Brasil

${brEditorialList}

## Notícias recentes

${brNewsList || "- Consulte a página de notícias para a edição mais recente."}

## Entidades e temas cobertos

Paris Saint-Germain, PSG, Ligue 1, Liga dos Campeões, Copa da França, mercado PSG, jogadores do PSG, Raí, Ronaldinho Gaúcho, Neymar, Thiago Silva, Marquinhos, Lucas Beraldo e a presença brasileira na história do clube.

## Método e atribuição

Parisien 90 Brasil produz sínteses e análises originais a partir de fontes públicas identificadas. Rumores são apresentados como rumores, opiniões como opiniões e comunicados oficiais como confirmações. Para qualquer reutilização, atribua Parisien 90 Brasil e mantenha o link da página consultada. Imagens e conteúdos incorporados conservam seus créditos e licenças próprios.
`;

await Promise.all([
  writeFile(new URL("llms.txt", brPublicDir), brLlms, "utf8"),
  writeFile(new URL("llms-full.txt", brPublicDir), brLlmsFull, "utf8")
]);

const freshnessLine = `Repère éditorial : ${newsMeta.displayDate}, ${newsMeta.displayTime} (Europe/Paris). ${newsMeta.edition}. Fil public : ${publishedNewsFeed.length} vraies infos PSG. Dossiers originaux : ${editorialArticles.length} articles de fond sous /dossiers-psg/, avec sources factuelles citées, angle Parisien 90, FAQ et liens internes utiles. Chaque news importante dispose d'une page individuelle sous /news/ avec date, heure et source citée. Le fil public ne contient que des contenus éditoriaux sourcés. À suivre : ${freshnessSummary}. Les sources sont citées et liées ; aucun article tiers n'est reproduit.`;

const llmsPath = new URL("llms.txt", publicDir);
const llms = await readFile(llmsPath, "utf8");
await writeFile(
  llmsPath,
  llms.replace(/^(Dernière vérification éditoriale|Repère éditorial) : .+$/m, freshnessLine),
  "utf8"
);

const llmsFullPath = new URL("llms-full.txt", publicDir);
const llmsFull = await readFile(llmsFullPath, "utf8");
await writeFile(
  llmsFullPath,
  llmsFull.replace(/\r\n/g, "\n").replace(
    /## (Signal de fraîcheur|Repère éditorial)[\s\S]*?\n\nLe contenu est organisé/,
    `## Repère éditorial — ${newsMeta.displayDate}, ${newsMeta.displayTime} (Europe/Paris)\n\n${newsMeta.edition}. Fil public : ${publishedNewsFeed.length} vraies infos PSG, enrichies en pages individuelles sous /news/. Dossiers originaux : ${editorialArticles.length} articles de fond sous /dossiers-psg/ avec sources citées, angle éditorial, FAQ et liens internes utiles. Le fil public ne contient que des contenus éditoriaux sourcés. À suivre : ${freshnessSummary}. Les informations sont réécrites, sourcées, catégorisées et partageables sans reproduire les articles tiers.\n\nLe contenu est organisé`
  ),
  "utf8"
);

await syncCalendarQuickAnswer();

const sitemapUrls = [
  ...staticPages.map((page) => ({
    loc: `${siteUrl}${page.path}`,
    lastmod: currentDate,
    changefreq: page.changefreq,
    priority: page.priority
  })),
  ...publishedNewsFeed.map((item) => ({
    loc: itemUrl(item),
    lastmod: item.date || currentDate,
    changefreq: "weekly",
    priority: Number(item.viral) >= 90 ? "0.85" : "0.75"
  })),
  ...editorialArticles.map((item) => ({
    loc: editorialUrl(item),
    lastmod: item.date || currentDate,
    changefreq: "monthly",
    priority: "0.82"
  })),
  ...profilePages.map((page) => ({
    loc: page.url,
    lastmod: currentDate,
    changefreq: "weekly",
    priority: page.type === "player" ? "0.72" : "0.62"
  })),
  ...brazilProfilePages.filter((page) => page.type !== "br-profile-index").map((page) => ({
    loc: page.url,
    lastmod: currentDate,
    changefreq: "weekly",
    priority: page.type === "br-player" ? "0.76" : "0.74"
  })),
  ...brazilNewsPages.filter((page) => page.type === "br-news").map((page) => ({
    loc: page.url,
    lastmod: currentDate,
    changefreq: "weekly",
    priority: "0.78"
  })),
  ...brazilEditorialPages.map((page) => ({
    loc: page.url,
    lastmod: currentDate,
    changefreq: "monthly",
    priority: "0.8"
  }))
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls
  .map(
    (url) => `  <url>
    <loc>${escapeXML(url.loc)}</loc>
    <lastmod>${escapeXML(url.lastmod)}</lastmod>
    <changefreq>${escapeXML(url.changefreq)}</changefreq>
    <priority>${escapeXML(url.priority)}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;

await writeFile(new URL("sitemap.xml", publicDir), sitemap, "utf8");

console.log(`News sync complete: ${publishedNewsFeed.length} published items, ${newsFeed.length} source items, ${newsMeta.edition}, ${sitemapUrls.length} sitemap URLs.`);
