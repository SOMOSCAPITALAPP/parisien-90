import { appendFile, readFile } from "node:fs/promises";
import { editorialArticles } from "../src/editorial-articles.js";
import { brEditorialArticles } from "../src/br-editorial-articles.js";

const parisDate = new Intl.DateTimeFormat("fr-CA", {
  timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit"
}).format(new Date());
const date = process.env.EDITORIAL_DATE || parisDate;
if (!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) {
  throw new Error("EDITORIAL_DATE doit être une date valide au format AAAA-MM-JJ.");
}

const editions = [
  { locale: "FR", path: "/dossiers-psg/", articles: editorialArticles },
  { locale: "BR", path: "/br/dossies-psg/", articles: brEditorialArticles }
].map((edition) => ({
  ...edition, articles: edition.articles.filter((article) => article.date === date)
}));
const missing = editions.filter(({ articles }) => !articles.length).map(({ locale }) => locale);
const counts = editions.map(({ locale, articles }) => `${locale}: ${articles.length}`).join(" · ");
const status = missing.length ? `Édition incomplète (manque : ${missing.join(", ")})` : "Sources éditoriales présentes";
if (process.env.GITHUB_STEP_SUMMARY) {
  await appendFile(process.env.GITHUB_STEP_SUMMARY, `### ${date} (Paris)\n\n${status}. ${counts}.\n`);
}
if (missing.length) throw new Error(`${date} : ${status}. Aucun contenu de remplacement publié.`);
console.log(`${date} : ${status}. ${counts}.`);

const site = "https://parisien90.com";
const readBuilt = (path) => readFile(new URL(`../dist${path}index.html`, import.meta.url), "utf8");
const readLive = async (path) => {
  const url = new URL(path, site);
  url.searchParams.set("edition", date);
  const response = await fetch(url, { signal: AbortSignal.timeout(15000), cache: "no-store" });
  if (!response.ok) throw new Error(`${path} : HTTP ${response.status}`);
  return response.text();
};
const verify = async (readPage) => {
  for (const { locale, path, articles } of editions) {
    const index = await readPage(path);
    for (const { id } of articles) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error(`Identifiant invalide : ${id}`);
      const articlePath = `${path}${id}/`;
      if (!index.includes(`href="${articlePath}"`)) throw new Error(`${locale} : lien absent du dossier : ${articlePath}`);
      const html = await readPage(articlePath);
      if (!html.includes(`rel="canonical" href="${site}${articlePath}"`)) {
        throw new Error(`${locale} : page d’article non confirmée : ${articlePath}`);
      }
    }
  }
};

if (process.argv.includes("--built")) {
  await verify(readBuilt);
  console.log("Les articles FR et BR sont présents dans les pages construites.");
}
if (process.argv.includes("--live")) {
  for (let attempt = 1; ; attempt++) {
    try {
      await verify(readLive);
      break;
    } catch (error) {
      if (attempt === 3) throw error;
      console.warn(`Déploiement public non confirmé (${attempt}/3) : ${error.message}`);
      await new Promise((resolve) => setTimeout(resolve, 15000));
    }
  }
  console.log("Les articles FR et BR sont accessibles sur Parisien 90.");
}
