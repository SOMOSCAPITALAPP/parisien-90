import { inject, track } from "@vercel/analytics";
import { injectSpeedInsights } from "@vercel/speed-insights";
import { initGoogleAnalytics, trackGoogleAnalyticsEvent } from "./google-analytics.js";
import { formatBrazilFixtureTime, calendarWatchSources, currentPlayerProfiles, legendProfiles, newsFeed, newsMeta, psgSchedule2627, seasonSquads } from "./site-data.js";

inject({ framework: "vite" });
injectSpeedInsights({ framework: "vite" });

const isDisplayableNews = (item) =>
  !String(item.reliability || "").toLowerCase().includes("archive") &&
  !String(item.title || "").toLowerCase().startsWith("édition du");

const activeNewsFeed = newsFeed.filter(isDisplayableNews);

const params = new URLSearchParams(window.location.search);
const query = params.get("q");
const countryQuery = params.get("pays") || params.get("country");
const shareCampaign = "parisien90_viral";

const navigationByLocale = {
  fr: {
    main: [
      ["Actualité", "/"],
      ["Mercato", "/mercato-psg/"],
      ["Calendrier", "/calendrier-psg/"],
      ["Équipe", "/joueurs-psg/"],
      ["Dossiers", "/dossiers-psg/"]
    ],
    more: [
      ["Histoire du PSG", "/histoire-psg/"],
      ["Anciens joueurs", "/anciens-joueurs-psg/"],
      ["Records", "/records-psg/"],
      ["Vidéos", "/videos-psg/"],
      ["Sources", "/sources-psg/"]
    ],
    moreLabel: "Plus",
    menuLabel: "Ouvrir le menu",
    closeLabel: "Fermer le menu",
    languageLabel: "Ouvrir la version brésilienne",
    languageText: "BR",
    languageHref: "/br/"
  },
  br: {
    main: [
      ["Notícias", "/br/"],
      ["Mercado", "/br/mercado-psg/"],
      ["Calendário", "/br/calendario-psg/"],
      ["Jogadores", "/br/jogadores-psg/"],
      ["Dossiês", "/br/dossies-psg/"]
    ],
    more: [
      ["História do PSG", "/br/historia-psg/"],
      ["Ex-jogadores", "/br/antigos-jogadores-psg/"],
      ["Brasileiros no PSG", "/br/brasileiros-no-psg/"],
      ["Todas as notícias", "/br/noticias-psg/"]
    ],
    moreLabel: "Mais",
    menuLabel: "Abrir o menu",
    closeLabel: "Fechar o menu",
    languageLabel: "Abrir a versão francesa",
    languageText: "FR",
    languageHref: "/"
  }
};

const normalizeLegacyMarketLinks = () => {
  const replacements = new Map([
    ["/transfert-psg/", "/mercato-psg/"],
    ["/br/transferencias-psg/", "/br/mercado-psg/"]
  ]);

  document.querySelectorAll("a[href]").forEach((link) => {
    const replacement = replacements.get(link.getAttribute("href"));
    if (replacement) link.setAttribute("href", replacement);
  });
};

const initPrimaryNavigation = () => {
  const header = document.querySelector(".site-header");
  const nav = header?.querySelector(".main-nav");
  const brand = header?.querySelector(".brand");
  if (!header || !nav || !brand) return;

  const isBrazilPage = window.location.pathname === "/br/" || window.location.pathname.startsWith("/br/");
  const config = navigationByLocale[isBrazilPage ? "br" : "fr"];
  const path = window.location.pathname;
  const isActive = (href) => href === "/" || href === "/br/"
    ? path === href
    : path === href || path.startsWith(href);
  const renderLink = ([label, href], extraClass = "") =>
    `<a href="${href}"${extraClass ? ` class="${extraClass}"` : ""}${isActive(href) ? ' aria-current="page"' : ""}>${label}</a>`;

  nav.classList.add("enhanced-nav");
  nav.innerHTML = `
    <div class="nav-primary">${config.main.map((item) => renderLink(item)).join("")}</div>
    <details class="nav-more">
      <summary>${config.moreLabel}<span aria-hidden="true">⌄</span></summary>
      <div class="nav-more-panel">${config.more.map((item) => renderLink(item)).join("")}</div>
    </details>
    <a data-language-switch class="language-switch" href="${config.languageHref}" hreflang="${isBrazilPage ? "fr-FR" : "pt-BR"}" aria-label="${config.languageLabel}">${config.languageText}</a>
  `;

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "menu-toggle";
  toggle.setAttribute("aria-controls", "main-navigation");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", config.menuLabel);
  toggle.innerHTML = '<span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span>';
  nav.id = "main-navigation";
  brand.after(toggle);

  const closeMenu = () => {
    header.classList.remove("nav-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", config.menuLabel);
  };

  toggle.addEventListener("click", () => {
    const willOpen = !header.classList.contains("nav-open");
    header.classList.toggle("nav-open", willOpen);
    toggle.setAttribute("aria-expanded", String(willOpen));
    toggle.setAttribute("aria-label", willOpen ? config.closeLabel : config.menuLabel);
  });
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  if (!document.querySelector(".skip-link")) {
    const skipLink = document.createElement("a");
    skipLink.className = "skip-link";
    skipLink.href = "#main-content";
    skipLink.textContent = isBrazilPage ? "Ir para o conteúdo" : "Aller au contenu";
    document.body.prepend(skipLink);
  }
  const main = document.querySelector("main");
  if (main && !main.id) main.id = "main-content";
};

if (query) {
  const marker = document.createElement("p");
  marker.className = "search-result-note";
  marker.textContent = `Recherche : ${query}`;
  document.querySelector("main")?.prepend(marker);
}

const shareChannels = {
  x: ({ title, url }) => `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
  fb: ({ url }) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
  wa: ({ title, url }) => `https://api.whatsapp.com/send?text=${encodeURIComponent(`${title} ${url}`)}`,
  tg: ({ title, url }) => `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
  in: ({ url }) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  th: ({ title, url }) => `https://www.threads.net/intent/post?text=${encodeURIComponent(`${title} ${url}`)}`,
  bs: ({ title, url }) => `https://bsky.app/intent/compose?text=${encodeURIComponent(`${title} ${url}`)}`,
  rd: ({ title, url }) => `https://www.reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`,
  mail: ({ title, url }) => `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${title}\n${url}`)}`
};

const shareableSelector = [
  ".news-card",
  ".live-item",
  ".story-card",
  ".transfer-card",
  ".source-card",
  ".fixture-item",
  ".match-card",
  ".feed-item",
  ".article-page",
  ".viral-card",
  ".viral-prompt",
  ".video-channel-card",
  ".video-highlight",
  "article.topic-card",
  ".timeline > article",
  ".legend-grid > article"
].join(",");

const usedArticleIds = new Set(
  Array.from(document.querySelectorAll("[id]"))
    .map((element) => element.id)
    .filter(Boolean)
);

const slugify = (value) => {
  const slug = String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || "article-psg";
};

const escapeHTML = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (char) => {
    const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
    return map[char];
  });

const setTextForSelector = (selector, value) => {
  document.querySelectorAll(selector).forEach((element) => {
    element.textContent = value;
  });
};

const initAllTimePlayerIndex = () => {
  const table = document.querySelector("[data-all-time-table]");
  if (!table) return;

  const rows = Array.from(table.querySelectorAll("[data-all-time-row]"));
  const search = document.querySelector("[data-all-time-search]");
  const position = document.querySelector("[data-all-time-position]");
  const country = document.querySelector("[data-all-time-country]");
  const profile = document.querySelector("[data-all-time-profile]");
  const count = document.querySelector("[data-all-time-count]");

  if (search && query) {
    search.value = query;
  }

  if (country && countryQuery) {
    const requestedCountry = normalizeName(countryQuery).replace(/-/g, " ");
    const option = Array.from(country.options).find((item) => item.value === requestedCountry);
    if (option) country.value = option.value;
  }

  const render = () => {
    const term = search?.value.trim().toLowerCase() || "";
    const normalizedTerm = normalizeName(term).replace(/-/g, " ");
    const positionValue = position?.value || "Tous";
    const countryValue = country?.value || "all";
    const profileValue = profile?.value || "all";
    let visible = 0;

    rows.forEach((row) => {
      const rowSearch = row.dataset.search || "";
      const matchesSearch = !term || rowSearch.includes(term) || rowSearch.includes(normalizedTerm);
      const matchesPosition = positionValue === "Tous" || row.dataset.position === positionValue;
      const matchesCountry = countryValue === "all" || String(row.dataset.country || "").split("|").includes(countryValue);
      const matchesProfile = profileValue === "all" || row.dataset.profile === profileValue;
      const shouldShow = matchesSearch && matchesPosition && matchesCountry && matchesProfile;
      row.hidden = !shouldShow;
      if (shouldShow) visible += 1;
    });

    if (count) count.textContent = `${visible} joueur${visible > 1 ? "s" : ""} affiché${visible > 1 ? "s" : ""}`;
  };

  [search, position, country, profile].forEach((control) => control?.addEventListener("input", render));
  render();
};

const initNewsFreshness = () => {
  const countLabel = `${activeNewsFeed.length} infos PSG`;

  setTextForSelector("[data-news-date]", newsMeta.displayDate);
  setTextForSelector("[data-news-time]", newsMeta.displayTime);
  setTextForSelector("[data-news-edition]", newsMeta.edition);
  setTextForSelector("[data-news-count]", String(activeNewsFeed.length));
  setTextForSelector("[data-news-count-label]", countLabel);
  setTextForSelector("[data-news-freshness]", "Fil PSG vérifié");
  setTextForSelector("[data-news-live-label]", "PSG live desk");

  document.querySelectorAll("[data-news-updated-at]").forEach((element) => {
    element.setAttribute("datetime", newsMeta.updatedAt);
  });
};

const getParisOffset = (date, time = "00:00") => {
  const [hour = "00", minute = "00"] = String(time).split(":");
  const reference = new Date(`${date}T${hour.padStart(2, "0")}:${minute.padStart(2, "0")}:00Z`);
  const offset = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Paris",
    timeZoneName: "longOffset"
  }).formatToParts(reference).find((part) => part.type === "timeZoneName")?.value;
  return offset?.replace("GMT", "") || "+00:00";
};

const getNewsDateTimeISO = (item) => {
  const date = item.date || newsMeta.updatedAt.slice(0, 10);
  const [hour = "00", minute = "00"] = String(item.time || "00:00").split(":");
  return `${date}T${hour.padStart(2, "0")}:${minute.padStart(2, "0")}:00${getParisOffset(date, item.time)}`;
};

const getNewsDateTimeLabel = (item) => `${item.dateLabel || newsMeta.displayDate} · ${item.time}`;

const getNewsPagePath = (item) => `/news/${slugify(item.id)}/`;

const normalizeName = (value) => slugify(value).replace(/-/g, "");

const currentProfileMap = new Map(currentPlayerProfiles.map((profile) => [normalizeName(profile.name), profile]));
const legendProfileMap = new Map(legendProfiles.map((profile) => [normalizeName(profile.name), profile]));

const getArticleTitle = (article) => {
  return (
    article.dataset.shareTitle ||
    article.querySelector("h3")?.textContent?.trim() ||
    article.querySelector("h2")?.textContent?.trim() ||
    article.querySelector("strong")?.textContent?.trim() ||
    "Parisien 90"
  );
};

const getShareCaption = (article, title) =>
  article.dataset.shareCaption ||
  article.querySelector("[data-share-caption]")?.textContent?.trim() ||
  title;

const getShareUrl = (article, title, index) => {
  if (!article.id) {
    const baseId = slugify(title);
    let id = baseId;
    let suffix = 2;

    while (usedArticleIds.has(id)) {
      id = `${baseId}-${suffix}`;
      suffix += 1;
    }

    article.id = id || `article-psg-${index + 1}`;
    usedArticleIds.add(article.id);
  }

  return new URL(article.dataset.shareUrl || `${window.location.pathname}#${article.id}`, window.location.origin).href;
};

const withShareTracking = (url, channel, title) => {
  const tracked = new URL(url, window.location.origin);
  return tracked.href;
};

const trackInteraction = (name, properties = {}) => {
  try {
    track(name, properties);
    trackGoogleAnalyticsEvent(name, properties);
  } catch {
    // Vercel custom events can depend on the active plan; tracking must never block UX.
  }
};

const copyToClipboard = async (text) => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.left = "-9999px";
  document.body.append(field);
  field.select();
  document.execCommand("copy");
  field.remove();
};

const setShareStatus = (wrapper, message) => {
  const status = wrapper.querySelector(".share-status");
  if (!status) return;

  status.textContent = message;
  window.setTimeout(() => {
    if (status.textContent === message) {
      status.textContent = "";
    }
  }, 1800);
};

const buildShareActions = (article, title, url) => {
  const wrapper = document.createElement("div");
  const isBrazilianEdition = document.documentElement.lang === "pt-BR";
  const labels = isBrazilianEdition
    ? {
        group: "Compartilhar",
        networkPreposition: "no",
        native: "Compartilhar este conteúdo com os aplicativos disponíveis",
        copy: "Copiar o link e o texto",
        more: "Mais redes",
        byEmail: "Compartilhar por e-mail",
        copied: "Publicação copiada"
      }
    : {
        group: "Partager",
        networkPreposition: "sur",
        native: "Partager cet article avec les apps disponibles",
        copy: "Copier le lien et l'accroche",
        more: "Afficher plus de réseaux",
        byEmail: "Partager par e-mail",
        copied: "Post copié"
      };
  wrapper.className = "share-actions";
  wrapper.setAttribute("aria-label", `${labels.group} : ${title}`);
  const caption = getShareCaption(article, title);

  wrapper.innerHTML = `
    <span class="share-label">${labels.group}</span>
    <button class="share-button share-native" type="button" aria-label="${labels.native}">App</button>
    <button class="share-button share-copy" type="button" aria-label="${labels.copy}">${isBrazilianEdition ? "Copiar" : "Copier"}</button>
    <a class="share-link" data-share-channel="x" target="_blank" rel="noopener noreferrer" aria-label="${labels.group} ${labels.networkPreposition} X">X</a>
    <a class="share-link" data-share-channel="fb" target="_blank" rel="noopener noreferrer" aria-label="${labels.group} ${labels.networkPreposition} Facebook">FB</a>
    <a class="share-link share-whatsapp" data-share-channel="wa" target="_blank" rel="noopener noreferrer" aria-label="${labels.group} ${labels.networkPreposition} WhatsApp">WA</a>
    <details class="share-more">
      <summary aria-label="${labels.more}">${isBrazilianEdition ? "Mais" : "Plus"}</summary>
      <div class="share-more-panel">
        <a class="share-link" data-share-channel="tg" target="_blank" rel="noopener noreferrer" aria-label="${labels.group} ${labels.networkPreposition} Telegram">TG</a>
        <a class="share-link" data-share-channel="in" target="_blank" rel="noopener noreferrer" aria-label="${labels.group} ${labels.networkPreposition} LinkedIn">in</a>
        <a class="share-link" data-share-channel="th" target="_blank" rel="noopener noreferrer" aria-label="${labels.group} ${labels.networkPreposition} Threads">TH</a>
        <a class="share-link" data-share-channel="bs" target="_blank" rel="noopener noreferrer" aria-label="${labels.group} ${labels.networkPreposition} Bluesky">BS</a>
        <a class="share-link" data-share-channel="rd" target="_blank" rel="noopener noreferrer" aria-label="${labels.group} ${labels.networkPreposition} Reddit">RD</a>
        <a class="share-link" data-share-channel="mail" aria-label="${labels.byEmail}">Mail</a>
      </div>
    </details>
    <span class="share-status" aria-live="polite"></span>
  `;

  wrapper.querySelectorAll("[data-share-channel]").forEach((link) => {
    const channel = link.dataset.shareChannel;
    const trackedUrl = withShareTracking(url, channel, title);
    link.href = shareChannels[channel]({ title: caption, url: trackedUrl });
    link.addEventListener("click", () => {
      trackInteraction("share_click", {
        channel,
        path: new URL(url).pathname,
        title: title.slice(0, 120)
      });
    });
  });

  wrapper.querySelector(".share-copy")?.addEventListener("click", async () => {
    const trackedUrl = withShareTracking(url, "copy", title);
    await copyToClipboard(`${caption}\n${trackedUrl}`);
    trackInteraction("share_copy", {
      path: new URL(url).pathname,
      title: title.slice(0, 120)
    });
    setShareStatus(wrapper, labels.copied);
  });

  wrapper.querySelector(".share-native")?.addEventListener("click", async () => {
    const trackedUrl = withShareTracking(url, "app", title);
    if (navigator.share) {
      try {
        await navigator.share({ title, text: caption, url: trackedUrl });
        trackInteraction("share_native", {
          path: new URL(url).pathname,
          title: title.slice(0, 120)
        });
        return;
      } catch (error) {
        if (error?.name === "AbortError") return;
      }
    }

    await copyToClipboard(`${caption}\n${trackedUrl}`);
    setShareStatus(wrapper, labels.copied);
  });

  article.append(wrapper);
};

const initCopySnippets = () => {
  document.querySelectorAll("[data-copy-text]").forEach((button) => {
    button.addEventListener("click", async () => {
      const text = button.dataset.copyText || "";
      if (!text) return;
      await copyToClipboard(text);
      trackInteraction("viral_snippet_copy", {
        label: button.dataset.copyLabel || button.textContent?.trim() || "snippet"
      });
      const original = button.textContent;
      button.textContent = "Copié";
      window.setTimeout(() => {
        button.textContent = original;
      }, 1600);
    });
  });
};

const viralAngleFor = (item) => {
  const category = String(item.category || "").toLowerCase();
  if (category.includes("mercato")) return "Le dossier à envoyer au groupe avant que le feuilleton reparte.";
  if (category.includes("calendrier")) return "La date qui peut changer l'ambiance de la saison.";
  if (category.includes("match")) return "Le résumé qui relance le débat sur le vrai niveau de Paris.";
  if (category.includes("groupe")) return "Le signal vestiaire qui peut compter plus qu'il n'en a l'air.";
  return "L'info PSG à garder sous la main avant le prochain débat.";
};

const initViralToolkit = () => {
  const target = document.querySelector("[data-viral-toolkit]");
  if (!target) return;

  const items = [...activeNewsFeed]
    .sort((a, b) => Number(b.viral || 0) - Number(a.viral || 0))
    .slice(0, 6);

  target.innerHTML = items.map((item, index) => {
    const path = getNewsPagePath(item);
    const caption = `${item.title} ${index === 0 ? "Le débat est lancé." : "À lire avant de trancher."}`;
    return `
      <article class="viral-card" data-share-title="${escapeHTML(item.title)}" data-share-caption="${escapeHTML(caption)}" data-share-url="${escapeHTML(path)}">
        <div class="news-topline"><span>${escapeHTML(item.category)}</span><strong>Viral ${escapeHTML(item.viral)}</strong></div>
        <h3><a href="${escapeHTML(path)}">${escapeHTML(item.title)}</a></h3>
        <p>${escapeHTML(viralAngleFor(item))}</p>
        <div class="viral-caption">
          <span>Accroche prête</span>
          <p data-share-caption>${escapeHTML(caption)}</p>
          <button type="button" data-copy-label="${escapeHTML(item.id)}" data-copy-text="${escapeHTML(`${caption}\n${new URL(withShareTracking(path, "copy", item.title)).href}`)}">Copier le post</button>
        </div>
      </article>
    `;
  }).join("");

  initCopySnippets();
  initShareActions(target);
};

const initFanPulse = () => {
  const target = document.querySelector("[data-fan-pulse]");
  if (!target) return;

  const pollId = target.dataset.fanPulse || "psg-pulse";
  const buttons = Array.from(target.querySelectorAll("[data-pulse-choice]"));
  const total = target.querySelector("[data-pulse-total]");
  const storageKey = `parisien90:${pollId}`;
  const voteKey = `${storageKey}:vote`;
  const read = () => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || "{}");
    } catch {
      return {};
    }
  };
  const write = (value) => localStorage.setItem(storageKey, JSON.stringify(value));
  const render = () => {
    const data = read();
    const votes = buttons.reduce((sum, button) => sum + Number(data[button.dataset.pulseChoice] || 0), 0);
    total && (total.textContent = `${votes} vote${votes > 1 ? "s" : ""} local${votes > 1 ? "aux" : ""}`);
    buttons.forEach((button) => {
      const count = Number(data[button.dataset.pulseChoice] || 0);
      const percent = votes ? Math.round((count / votes) * 100) : 0;
      button.style.setProperty("--pulse", `${percent}%`);
      button.querySelector("span")?.replaceChildren(document.createTextNode(`${percent}%`));
      button.classList.toggle("is-selected", localStorage.getItem(voteKey) === button.dataset.pulseChoice);
    });
  };

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      if (localStorage.getItem(voteKey)) return;
      const data = read();
      const choice = button.dataset.pulseChoice;
      data[choice] = Number(data[choice] || 0) + 1;
      write(data);
      localStorage.setItem(voteKey, choice);
      trackInteraction("fan_pulse_vote", { pollId, choice });
      render();
    });
  });

  render();
};

const initVideoFilters = () => {
  const controls = Array.from(document.querySelectorAll("[data-video-filter]"));
  const cards = Array.from(document.querySelectorAll("[data-video-card]"));
  if (!controls.length || !cards.length) return;

  const render = (value) => {
    controls.forEach((control) => control.classList.toggle("is-active", control.dataset.videoFilter === value));
    cards.forEach((card) => {
      const categories = String(card.dataset.videoCategory || "").split(/\s+/);
      card.hidden = value !== "all" && !categories.includes(value);
    });
  };

  controls.forEach((control) => {
    control.addEventListener("click", () => {
      const value = control.dataset.videoFilter || "all";
      render(value);
      trackInteraction("video_filter", { filter: value });
    });
  });
};

const getAllowedYoutubeSrc = (rawSrc) => {
  try {
    const url = new URL(rawSrc, window.location.origin);
    const isAllowedHost = ["www.youtube-nocookie.com", "youtube-nocookie.com"].includes(url.hostname);
    return isAllowedHost && url.pathname.startsWith("/embed/") ? url.href : "";
  } catch {
    return "";
  }
};

const updateLatestYoutubeLives = () => {
  document.querySelectorAll("[data-youtube-latest-channel]").forEach(async (placeholder) => {
    const channel = placeholder.dataset.youtubeLatestChannel;
    if (!channel) return;

    try {
      const response = await fetch(`/api/youtube-latest?channel=${encodeURIComponent(channel)}&type=live`);
      const payload = await response.json();
      if (!payload?.ok || !payload.videoId) return;

      placeholder.dataset.youtubeId = payload.videoId;
      placeholder.dataset.youtubeTitle = payload.title || placeholder.dataset.youtubeTitle || "Dernier live YouTube";
      placeholder.querySelector("[data-youtube-dynamic-title]")?.replaceChildren(payload.title || "Dernier live disponible");
      placeholder.querySelector("[data-youtube-dynamic-date]")?.replaceChildren(`Dernier replay détecté : ${payload.publishedLabel}`);
      const shareCard = placeholder.closest("[data-share-url]");
      if (shareCard) {
        shareCard.setAttribute("data-share-url", `https://www.youtube.com/watch?v=${payload.videoId}`);
        shareCard.querySelector(".share-actions")?.remove();
        initShareActions(shareCard.parentElement || document);
      }
      trackInteraction("youtube_latest_live_detected", { channel, video_id: payload.videoId });
    } catch {
      placeholder.querySelector("[data-youtube-dynamic-date]")?.replaceChildren("Live officiel disponible dès publication YouTube.");
    }
  });
};

const initYoutubeEmbeds = () => {
  updateLatestYoutubeLives();

  document.querySelectorAll("[data-youtube-id], [data-youtube-src], [data-youtube-latest-channel]").forEach((placeholder) => {
    const button = placeholder.querySelector("button");
    if (!button) return;

    button.addEventListener("click", () => {
      const id = placeholder.dataset.youtubeId;
      const title = placeholder.dataset.youtubeTitle || "Vidéo YouTube";
      const src = id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0` : getAllowedYoutubeSrc(placeholder.dataset.youtubeSrc);
      if (!src) return;

      const iframe = document.createElement("iframe");
      iframe.src = src;
      iframe.title = title;
      iframe.loading = "lazy";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      iframe.allowFullscreen = true;
      placeholder.replaceChildren(iframe);
      placeholder.classList.add("is-loaded");
      trackInteraction("youtube_embed_load", { video_id: id || "channel-live", title });
    });
  });
};

const initShareActions = (root = document) => {
  root.querySelectorAll(shareableSelector).forEach((article, index) => {
    if (article.querySelector(".share-actions")) return;

    const title = getArticleTitle(article);
    const url = getShareUrl(article, title, index);

    buildShareActions(article, title, url);
  });
};

let profileModal;

const getProfileModal = () => {
  if (profileModal) return profileModal;

  profileModal = document.createElement("div");
  profileModal.className = "profile-modal";
  profileModal.hidden = true;
  profileModal.innerHTML = `
    <div class="profile-dialog" role="dialog" aria-modal="true" aria-labelledby="profile-title">
      <button class="profile-close" type="button" aria-label="Fermer la fiche">×</button>
      <span class="profile-kicker" data-profile-kicker></span>
      <h2 id="profile-title"></h2>
      <p data-profile-summary></p>
      <div class="profile-tags" data-profile-tags></div>
      <dl class="profile-facts" data-profile-facts></dl>
      <div class="profile-note" data-profile-note></div>
    </div>
  `;

  const close = () => {
    profileModal.hidden = true;
    document.body.classList.remove("modal-open");
  };

  profileModal.addEventListener("click", (event) => {
    if (event.target === profileModal) close();
  });
  profileModal.querySelector(".profile-close")?.addEventListener("click", close);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !profileModal.hidden) close();
  });

  document.body.append(profileModal);
  return profileModal;
};

const openProfile = (profile) => {
  const modal = getProfileModal();
  const isCurrentPlayer = Boolean(profile.number);
  const tags = [
    profile.number ? `N° ${profile.number}` : null,
    profile.position || profile.role,
    profile.line,
    profile.lifeStatus,
    profile.psgPeriod
  ].filter(Boolean);

  const facts = [
    ["Statut", profile.status || profile.lifeStatus],
    ["Rôle", profile.role],
    ["Poste", profile.position],
    ["Ligne", profile.line],
    ["Période PSG", profile.psgPeriod],
    ["Vie actuelle", profile.currentLife],
    ["À surveiller", profile.watch],
    ["Fiche vérifiée", profile.updatedAt],
    ["Source", profile.source || (isCurrentPlayer ? "PSG.fr" : "Synthèse éditoriale Parisien 90")]
  ].filter(([, value]) => value);

  modal.querySelector("[data-profile-kicker]").textContent = isCurrentPlayer ? "Fiche joueur actuelle" : "Fiche ancien joueur";
  modal.querySelector("#profile-title").textContent = profile.name;
  modal.querySelector("[data-profile-summary]").textContent = profile.profile || profile.whyMatters || "";
  modal.querySelector("[data-profile-tags]").innerHTML = tags.map((tag) => `<span>${escapeHTML(tag)}</span>`).join("");
  modal.querySelector("[data-profile-facts]").innerHTML = facts
    .map(([label, value]) => `<div><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></div>`)
    .join("");
  modal.querySelector("[data-profile-note]").textContent = profile.whyMatters || "Fiche synthétique, actualisable à partir des sources publiques fiables.";

  modal.hidden = false;
  document.body.classList.add("modal-open");
  window.setTimeout(() => modal.querySelector(".profile-close")?.focus(), 20);
};

const getProfileForName = (name) => currentProfileMap.get(normalizeName(name)) || legendProfileMap.get(normalizeName(name));

const initPlayerProfileEnhancements = () => {
  document.querySelectorAll(".player-list li").forEach((item) => {
    const name = item.querySelector("strong")?.textContent?.trim();
    const profile = name ? currentProfileMap.get(normalizeName(name)) : null;
    if (!profile || item.querySelector(".micro-action")) return;

    const button = document.createElement("button");
    button.className = "micro-action";
    button.type = "button";
    button.textContent = "Fiche";
    button.setAttribute("aria-label", `Ouvrir la fiche de ${profile.name}`);
    button.addEventListener("click", () => openProfile(profile));

    const link = document.createElement("a");
    link.className = "micro-action micro-link";
    link.href = `/joueurs-psg/${profile.id}/`;
    link.textContent = "Page";
    link.setAttribute("aria-label", `Lire la page complète de ${profile.name}`);

    item.classList.add("is-interactive");
    item.querySelector("div")?.append(button, link);
  });
};

const initLegendProfileChips = () => {
  document.querySelectorAll(".legend-grid article").forEach((card) => {
    if (card.querySelector(".profile-chip-row")) return;

    const title = card.querySelector("h3")?.textContent || "";
    const names = title.split(",").map((name) => name.trim()).filter(Boolean);
    const buttons = names
      .map((name) => getProfileForName(name))
      .filter(Boolean)
      .map((profile) => {
        const button = document.createElement("button");
        button.className = "profile-chip";
        button.type = "button";
        button.textContent = profile.name;
        button.addEventListener("click", () => openProfile(profile));
        return button;
      });

    if (!buttons.length) return;

    const row = document.createElement("div");
    row.className = "profile-chip-row";
    buttons.forEach((button) => row.append(button));
    card.append(row);
  });
};

const monthLabels = {
  "2026-08": "Août 2026",
  "2026-09": "Septembre 2026",
  "2026-10": "Octobre 2026",
  "2026-11": "Novembre 2026",
  "2026-12": "Décembre 2026",
  "2027-01": "Janvier 2027",
  "2027-02": "Février 2027",
  "2027-03": "Mars 2027",
  "2027-04": "Avril 2027",
  "2027-05": "Mai 2027"
};

const brMonthLabels = {
  "2026-08": "Agosto 2026",
  "2026-09": "Setembro 2026",
  "2026-10": "Outubro 2026",
  "2026-11": "Novembro 2026",
  "2026-12": "Dezembro 2026",
  "2027-01": "Janeiro 2027",
  "2027-02": "Fevereiro 2027",
  "2027-03": "Março 2027",
  "2027-04": "Abril 2027",
  "2027-05": "Maio 2027"
};

const brCalendarText = {
  "Domicile": "Casa",
  "Extérieur": "Fora",
  "Neutre": "Neutro",
  "À confirmer": "A confirmar",
  "Terminé": "Encerrado",
  "Programmé": "Marcado",
  "Horaire à confirmer": "Horário a confirmar",
  "Tirage à venir": "Sorteio pendente",
  "Si qualification": "Se classificado",
  "Ligue des champions": "Liga dos Campeões",
  "Coupe de France": "Copa da França",
  "Supercoupe de l'UEFA": "Supercopa da UEFA",
  "Trophée des Champions": "Trophée des Champions",
  "Amical": "Amistoso",
  "mercredi": "quarta-feira",
  "samedi": "sábado",
  "dimanche": "domingo",
  "vendredi": "sexta-feira",
  "mardi": "terça-feira",
  "lundi": "segunda-feira",
  "jeudi": "quinta-feira"
  ,
  "Phase de ligue intégrée": "Fase de liga integrada",
  "Tours officiels intégrés, adversaire PSG en attente": "Fases oficiais integradas; adversário do PSG pendente"
};

const translateCalendarValue = (value, locale) =>
  locale === "pt-BR"
    ? String(value || "").startsWith("Terminé")
      ? String(value).replace("Terminé", "Encerrado")
      : brCalendarText[value] || value
    : value;

const translateCalendarEntity = (value, locale) => {
  if (locale !== "pt-BR") return value;
  return String(value || "")
    .replaceAll("Adversaire à déterminer", "Adversário a definir")
    .replaceAll("Lieu à confirmer", "Local a confirmar")
    .replaceAll("Tirage à venir", "Sorteio pendente");
};

const translateDateLabel = (value, locale) => {
  if (locale !== "pt-BR") return value;
  return String(value)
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
    .replace("décembre", "dezembro");
};

const translateFixtureNote = (fixture, locale) => {
  if (locale !== "pt-BR") return `${fixture.note} ${fixture.venue}.`;
  const status = translateCalendarValue(fixture.status, locale);
  return `${status}. Jogo contra ${translateCalendarEntity(fixture.opponent, locale)} em ${translateCalendarEntity(fixture.venue, locale)}. ${fixture.sourceUrl ? "Detalhes ligados à fonte oficial." : "Horário e contexto a acompanhar."}`;
};

const translateCalendarWatch = (value, locale) => {
  if (locale !== "pt-BR") return value;
  return String(value)
    .replace("Match à vérifier après chaque programmation LFP et PSG.fr.", "Conferir o jogo depois de cada programação da LFP e do PSG.fr.")
    .replace("Huit affiches datées à 21h, à enrichir après désignations arbitres et diffuseurs.", "Oito jogos marcados às 21h, a completar com arbitragem, transmissão e contexto de cada noite.")
    .replace("Intégrer adversaire, lieu et horaire dès le tirage des 32es, puis jalons conditionnels.", "Adicionar adversário, local e horário assim que sair o sorteio dos 32 avos, mantendo os marcos condicionais.")
    .replace("Mettre à jour les éventuels changements d'horaires, les diffuseurs puis les barrages ou huitièmes après classement UEFA.", "Atualizar eventuais mudanças de horário, transmissões e depois os playoffs ou oitavas após a classificação da UEFA.")
    .replace("Remplacer les jalons par les vrais adversaires, lieux et horaires dès publication FFF/PSG du tirage concernant Paris.", "Trocar os marcos pelos adversários reais, locais e horários assim que a FFF ou o PSG publicar o sorteio de Paris.")
    .replace("à enrichir", "a completar")
    .replace("à vérifier", "a conferir");
};

const createFixtureCard = (fixture, locale = "fr-FR") => {
  const article = document.createElement("article");
  article.className = "match-card";
  const fixtureLabel = fixture.roundLabel || `J${fixture.round}`;
  article.id = `${slugify(fixture.competition)}-${fixture.isoDate}-${slugify(fixture.opponent)}`;
  article.dataset.shareTitle = `${translateCalendarEntity(fixture.home, locale)} - ${translateCalendarEntity(fixture.away, locale)}, ${translateCalendarValue(fixture.competition, locale)}`;

  const placeClass =
    fixture.place === "Domicile"
      ? "is-home"
      : fixture.place === "Neutre"
        ? "is-neutral"
        : fixture.place === "À confirmer"
          ? "is-pending"
          : "is-away";
  article.innerHTML = `
    <div class="match-date">
      <strong>${escapeHTML(fixtureLabel)}</strong>
      <span>${escapeHTML(translateDateLabel(fixture.dateLabel, locale))}</span>
      <small>${escapeHTML(translateCalendarValue(fixture.day, locale))}</small>
    </div>
    <div class="match-main">
      <div class="item-tags">
        <span>${escapeHTML(translateCalendarValue(fixture.competition, locale))}</span>
        <span class="${placeClass}">${escapeHTML(translateCalendarValue(fixture.place, locale))}</span>
        ${fixture.highlight ? `<span>${locale === "pt-BR" ? "Jogo grande" : "Affiche"}</span>` : ""}
      </div>
      <h3>${escapeHTML(translateCalendarEntity(fixture.home, locale))} <span>vs</span> ${escapeHTML(translateCalendarEntity(fixture.away, locale))}</h3>
      <p>${escapeHTML(translateFixtureNote(fixture, locale))}</p>
      ${
        fixture.sourceUrl
          ? `<a class="match-source" href="${escapeHTML(fixture.sourceUrl)}" rel="noopener noreferrer">${locale === "pt-BR" ? "Fonte" : "Source"} : ${escapeHTML(fixture.source || (locale === "pt-BR" ? "oficial" : "officielle"))}</a>`
          : ""
      }
    </div>
    <div class="match-meta">
      <strong>${escapeHTML(translateCalendarValue(locale === "pt-BR" ? formatBrazilFixtureTime(fixture) : fixture.time, locale))}</strong>
      <span>${escapeHTML(translateCalendarValue(fixture.status, locale))}</span>
    </div>
  `;
  return article;
};

const getFixtureStatusGroup = (fixture) => {
  if (String(fixture.status || "").startsWith("Terminé")) return "Terminé";
  return fixture.status;
};

const initCalendarApp = () => {
  const target = document.querySelector("[data-calendar-app]");
  if (!target) return;
  const locale = target.dataset.calendarLocale === "pt-BR" ? "pt-BR" : "fr-FR";
  const labels =
    locale === "pt-BR"
      ? {
          summary: "Resumo calendário PSG",
          total: "Total de jogos",
          championsLeague: "Liga dos Campeões",
          frenchCup: "Copa da França",
          home: "Casa",
          highlights: "Jogos grandes",
          search: "Busca",
          searchPlaceholder: "Adversário, estádio, data",
          month: "Mês",
          allSeason: "Toda a temporada",
          place: "Local",
          allPlaces: "Todos os locais",
          competition: "Competição",
          allCompetitions: "Todas as competições",
          status: "Status",
          allStatuses: "Todos os horários",
          watch: "Fontes oficiais acompanhadas",
          secondarySource: "Fonte secundária",
          checked: "Verificado em",
          matchSingular: "jogo exibido",
          matchPlural: "jogos exibidos",
          empty: "Nenhum jogo corresponde a este filtro."
        }
      : {
          summary: "Synthèse calendrier PSG",
          total: "Total matchs",
          championsLeague: "Ligue des champions",
          frenchCup: "Coupe de France",
          home: "Domicile",
          highlights: "Affiches",
          search: "Recherche",
          searchPlaceholder: "Adversaire, stade, date",
          month: "Mois",
          allSeason: "Toute la saison",
          place: "Lieu",
          allPlaces: "Tous les lieux",
          competition: "Compétition",
          allCompetitions: "Toutes compétitions",
          status: "Statut",
          allStatuses: "Tous les horaires",
          watch: "Suivi officiel des compétitions à compléter",
          secondarySource: "Source secondaire",
          checked: "Vérifié le",
          matchSingular: "match affiché",
          matchPlural: "matchs affichés",
          empty: "Aucun match ne correspond à ce filtre."
        };

  const months = Array.from(new Set(psgSchedule2627.map((fixture) => fixture.month)));
  const competitions = Array.from(new Set(psgSchedule2627.map((fixture) => fixture.competition)));
  const places = ["Domicile", "Extérieur", "Neutre", "À confirmer"].filter((place) => psgSchedule2627.some((fixture) => fixture.place === place));
  const statusOrder = ["Terminé", "Programmé", "Horaire à confirmer", "Tirage à venir", "Si qualification"];
  const statuses = statusOrder.filter((status) => psgSchedule2627.some((fixture) => getFixtureStatusGroup(fixture) === status));
  const homeCount = psgSchedule2627.filter((fixture) => fixture.place === "Domicile").length;
  const leagueCount = psgSchedule2627.filter((fixture) => fixture.competition === "Ligue 1").length;
  const championsLeagueCount = psgSchedule2627.filter((fixture) => fixture.competition === "Ligue des champions").length;
  const cupCount = psgSchedule2627.filter((fixture) => fixture.competition === "Coupe de France").length;
  const highlights = psgSchedule2627.filter((fixture) => fixture.highlight).length;
  const watchMarkup = calendarWatchSources.map((item) => `
    <article class="watch-card">
      <div>
        <strong>${escapeHTML(translateCalendarValue(item.competition, locale))}</strong>
        <span>${escapeHTML(translateCalendarValue(item.status, locale))}</span>
      </div>
      <p>${escapeHTML(translateCalendarWatch(item.nextAction, locale))}</p>
      <div class="watch-links">
        <a href="${escapeHTML(item.url)}" rel="noopener noreferrer">${escapeHTML(item.source)}</a>
        ${item.backupUrl ? `<a href="${escapeHTML(item.backupUrl)}" rel="noopener noreferrer">${labels.secondarySource}</a>` : ""}
      </div>
      <small>${labels.checked} ${escapeHTML(translateDateLabel(item.updatedAt, locale))}</small>
    </article>
  `).join("");

  target.innerHTML = `
    <div class="calendar-summary" aria-label="${labels.summary}">
      <div><span>${labels.total}</span><strong>${psgSchedule2627.length}</strong></div>
      <div><span>Ligue 1</span><strong>${leagueCount}</strong></div>
      <div><span>${labels.championsLeague}</span><strong>${championsLeagueCount}</strong></div>
      <div><span>${labels.frenchCup}</span><strong>${cupCount}</strong></div>
      <div><span>${labels.home}</span><strong>${homeCount}</strong></div>
      <div><span>${labels.highlights}</span><strong>${highlights}</strong></div>
    </div>
    <div class="interactive-toolbar">
      <label class="control-field">${labels.search}
        <input type="search" data-calendar-search placeholder="${labels.searchPlaceholder}" />
      </label>
      <label class="control-field">${labels.month}
        <select data-calendar-month>
          <option value="all">${labels.allSeason}</option>
          ${months.map((month) => `<option value="${month}">${locale === "pt-BR" ? brMonthLabels[month] : monthLabels[month]}</option>`).join("")}
        </select>
      </label>
      <label class="control-field">${labels.place}
        <select data-calendar-place>
          <option value="all">${labels.allPlaces}</option>
          ${places.map((place) => `<option value="${escapeHTML(place)}">${escapeHTML(translateCalendarValue(place, locale))}</option>`).join("")}
        </select>
      </label>
      <label class="control-field">${labels.competition}
        <select data-calendar-competition>
          <option value="all">${labels.allCompetitions}</option>
          ${competitions.map((competition) => `<option value="${escapeHTML(competition)}">${escapeHTML(translateCalendarValue(competition, locale))}</option>`).join("")}
        </select>
      </label>
      <label class="control-field">${labels.status}
        <select data-calendar-status>
          <option value="all">${labels.allStatuses}</option>
          ${statuses.map((status) => `<option value="${escapeHTML(status)}">${escapeHTML(translateCalendarValue(status, locale))}</option>`).join("")}
        </select>
      </label>
    </div>
    <div class="calendar-watch" aria-label="${labels.watch}">
      ${watchMarkup}
    </div>
    <div class="calendar-meta" data-calendar-meta></div>
    <div class="match-list" data-calendar-list></div>
  `;

  const search = target.querySelector("[data-calendar-search]");
  const month = target.querySelector("[data-calendar-month]");
  const place = target.querySelector("[data-calendar-place]");
  const competition = target.querySelector("[data-calendar-competition]");
  const status = target.querySelector("[data-calendar-status]");
  const list = target.querySelector("[data-calendar-list]");
  const meta = target.querySelector("[data-calendar-meta]");

  const render = () => {
    const term = search.value.trim().toLowerCase();
    const filtered = psgSchedule2627.filter((fixture) => {
      const haystack = `${fixture.home} ${fixture.away} ${fixture.opponent} ${fixture.venue} ${fixture.dateLabel}`.toLowerCase();
      return (
        (month.value === "all" || fixture.month === month.value) &&
        (place.value === "all" || fixture.place === place.value) &&
        (competition.value === "all" || fixture.competition === competition.value) &&
        (status.value === "all" || getFixtureStatusGroup(fixture) === status.value) &&
        (!term || haystack.includes(term))
      );
    });

    meta.textContent = `${filtered.length} ${filtered.length > 1 ? labels.matchPlural : labels.matchSingular}`;
    list.replaceChildren(...filtered.map((fixture) => createFixtureCard(fixture, locale)));
    if (!filtered.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = labels.empty;
      list.append(empty);
    }
    initShareActions(list);
  };

  [search, month, place, competition, status].forEach((control) => control.addEventListener("input", render));
  render();
};

const initSeasonExplorer = () => {
  const target = document.querySelector("[data-season-explorer]");
  if (!target) return;

  target.innerHTML = `
    <div class="section-heading">
      <div>
        <span class="section-kicker">Mémoire PSG</span>
        <h2>Équipes du PSG saison par saison</h2>
      </div>
      <span class="freshness">Base évolutive</span>
    </div>
    <p>La saison 2026-2027 combine la base officielle PSG.fr et les mouvements mercato vérifiés, dont Akliouche intégré au 9 août. Les saisons historiques sont déjà navigables en groupes repères et conçues pour recevoir une archive exhaustive source par source.</p>
    <div class="interactive-toolbar is-compact">
      <label class="control-field">Saison
        <select data-season-select>
          ${seasonSquads.map((season) => `<option value="${season.id}">${season.label}</option>`).join("")}
        </select>
      </label>
    </div>
    <div data-season-content></div>
  `;

  const select = target.querySelector("[data-season-select]");
  const content = target.querySelector("[data-season-content]");

  const render = () => {
    const season = seasonSquads.find((item) => item.id === select.value) || seasonSquads[0];
    const wrapper = document.createElement("div");
    wrapper.className = "season-squad";
    wrapper.innerHTML = `
      <div class="season-head">
        <div>
          <span>${escapeHTML(season.quality)}</span>
          <h3>${escapeHTML(season.label)}</h3>
        </div>
        <p>${escapeHTML(season.note)}</p>
      </div>
      <div class="season-groups"></div>
    `;

    const groupGrid = wrapper.querySelector(".season-groups");
    season.groups.forEach((group) => {
      const groupCard = document.createElement("article");
      groupCard.className = "season-group";
      groupCard.innerHTML = `<h4>${escapeHTML(group.label)}</h4>`;
      const players = document.createElement("div");
      players.className = "squad-player-list";
      group.players.forEach((name) => {
        const profile = getProfileForName(name);
        const element = document.createElement(profile ? "button" : "span");
        element.className = "squad-player";
        element.textContent = name;
        if (profile) {
          element.type = "button";
          element.addEventListener("click", () => openProfile(profile));
        }
        players.append(element);
      });
      groupCard.append(players);
      groupGrid.append(groupCard);
    });

    content.replaceChildren(wrapper);
  };

  select.addEventListener("change", render);
  render();
};

const initLongNewsFeed = () => {
  const target = document.querySelector("[data-long-news-feed]");
  if (!target) return;

  let activeCategory = "Tous";
  let visibleCount = 10;
  const categories = ["Tous", ...Array.from(new Set(activeNewsFeed.map((item) => item.category)))];

  target.innerHTML = `
    <div class="interactive-toolbar news-toolbar">
      <label class="control-field">Recherche
        <input type="search" data-feed-search placeholder="Digne, calendrier, jeunes..." />
      </label>
      <div class="filter-row" data-feed-categories>
        ${categories.map((category) => `<button class="filter-button${category === "Tous" ? " is-active" : ""}" type="button" data-category="${escapeHTML(category)}">${escapeHTML(category)}</button>`).join("")}
      </div>
    </div>
    <div class="feed-meta" data-feed-meta></div>
    <div class="feed-list" data-feed-list></div>
    <div class="load-more-row"><button class="secondary-load" type="button" data-feed-more>Charger plus</button></div>
  `;

  const search = target.querySelector("[data-feed-search]");
  const list = target.querySelector("[data-feed-list]");
  const meta = target.querySelector("[data-feed-meta]");
  const more = target.querySelector("[data-feed-more]");

  const makeArticle = (item) => {
    const article = document.createElement("article");
    article.className = "feed-item";
    article.id = `news-${item.id}`;
    article.dataset.shareTitle = item.title;
    article.dataset.shareUrl = getNewsPagePath(item);
    article.innerHTML = `
      <time datetime="${escapeHTML(getNewsDateTimeISO(item))}">${escapeHTML(getNewsDateTimeLabel(item))}</time>
      <div class="feed-body">
        <div class="item-tags"><span>${escapeHTML(item.category)}</span><span>${escapeHTML(item.reliability)}</span><span>Viral ${item.viral}</span></div>
        <h3><a href="${escapeHTML(getNewsPagePath(item))}">${escapeHTML(item.title)}</a></h3>
        <p>${escapeHTML(item.summary)}</p>
        <a href="${escapeHTML(getNewsPagePath(item))}">Lire l'article</a>
        <a href="${escapeHTML(item.url)}" rel="noopener noreferrer">Source : ${escapeHTML(item.source)}</a>
      </div>
    `;
    return article;
  };

  const render = () => {
    const term = search.value.trim().toLowerCase();
    const filtered = activeNewsFeed.filter((item) => {
      const haystack = `${item.title} ${item.summary} ${item.category} ${item.source}`.toLowerCase();
      return (activeCategory === "Tous" || item.category === activeCategory) && (!term || haystack.includes(term));
    });

    const visible = filtered.slice(0, visibleCount);
    list.replaceChildren(...visible.map(makeArticle));
    meta.textContent = `${filtered.length} info${filtered.length > 1 ? "s" : ""} dans le fil, ${visible.length} affichée${visible.length > 1 ? "s" : ""}.`;
    more.hidden = visible.length >= filtered.length;
    initShareActions(list);
  };

  target.querySelectorAll("[data-category]").forEach((button) => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category;
      visibleCount = 10;
      target.querySelectorAll("[data-category]").forEach((item) => item.classList.toggle("is-active", item === button));
      render();
    });
  });

  search.addEventListener("input", () => {
    visibleCount = 10;
    render();
  });
  more.addEventListener("click", () => {
    visibleCount += 8;
    render();
  });

  render();
};

const focusHashTarget = () => {
  if (!window.location.hash) return;

  let targetId = window.location.hash.slice(1);

  try {
    targetId = decodeURIComponent(targetId);
  } catch {
    targetId = "";
  }

  const target = document.getElementById(targetId);

  if (target?.matches(shareableSelector)) {
    target.classList.add("is-share-target");
    window.setTimeout(() => target.scrollIntoView({ block: "center" }), 80);
  }
};

const initHomeNews = () => {
  const lead = activeNewsFeed[0];
  const leadTarget = document.querySelector("[data-home-lead]");
  const hotGrid = document.querySelector("[data-home-hot-grid]");
  const liveList = document.querySelector("[data-home-live-list]");

  if (!lead || (!leadTarget && !hotGrid && !liveList)) return;

  const setHomeLeadText = (selector, value) => {
    leadTarget?.querySelector(selector) && (leadTarget.querySelector(selector).textContent = value);
  };

  if (leadTarget) {
    const date = leadTarget.querySelector("[data-home-lead-date]");
    if (date) {
      date.dateTime = getNewsDateTimeISO(lead);
      date.textContent = getNewsDateTimeLabel(lead);
    }
    setHomeLeadText("[data-home-lead-title]", lead.title);
    setHomeLeadText("[data-home-lead-summary]", lead.summary);
    setHomeLeadText("[data-home-lead-source]", `Source : ${lead.source}`);
    setHomeLeadText("[data-home-lead-category]", lead.category);
  }

  const featured = activeNewsFeed.slice(0, 5);

  if (hotGrid) {
    hotGrid.innerHTML = featured.map((item, index) => `
      <article class="news-card${index === 0 ? " is-lead" : ""}" id="home-news-${escapeHTML(item.id)}" data-share-title="${escapeHTML(item.title)}" data-share-url="${escapeHTML(getNewsPagePath(item))}">
        <time class="news-date" datetime="${escapeHTML(getNewsDateTimeISO(item))}">${escapeHTML(getNewsDateTimeLabel(item))}</time>
        <div class="news-topline"><span>${escapeHTML(item.category)}</span><strong>Viral ${escapeHTML(item.viral)}</strong></div>
        <h3><a href="${escapeHTML(getNewsPagePath(item))}">${escapeHTML(item.title)}</a></h3>
        <p>${escapeHTML(item.summary)}</p>
        <a href="${escapeHTML(getNewsPagePath(item))}">Lire l'article</a>
        <a href="${escapeHTML(item.url)}" rel="noopener noreferrer">Source : ${escapeHTML(item.source)}</a>
      </article>
    `).join("");
    initShareActions(hotGrid);
  }

  if (liveList) {
    liveList.innerHTML = activeNewsFeed.slice(0, 5).map((item) => `
      <article class="live-item" id="home-live-${escapeHTML(item.id)}" data-share-title="${escapeHTML(item.title)}" data-share-url="${escapeHTML(getNewsPagePath(item))}">
        <time datetime="${escapeHTML(getNewsDateTimeISO(item))}">${escapeHTML(getNewsDateTimeLabel(item))}</time>
        <div class="live-body">
          <div class="item-tags"><span>${escapeHTML(item.category)}</span><span>${escapeHTML(item.reliability)}</span></div>
          <h3><a href="${escapeHTML(getNewsPagePath(item))}">${escapeHTML(item.title)}</a></h3>
          <p>${escapeHTML(item.summary)}</p>
          <a href="${escapeHTML(getNewsPagePath(item))}">Lire l'article</a>
          <a href="${escapeHTML(item.url)}" rel="noopener noreferrer">Source : ${escapeHTML(item.source)}</a>
        </div>
        <span class="reliability">${escapeHTML(item.reliability)}</span>
      </article>
    `).join("");
    initShareActions(liveList);
  }

  setTextForSelector("[data-home-news-count]", String(featured.length));
};

normalizeLegacyMarketLinks();
initGoogleAnalytics();
initNewsFreshness();
initPrimaryNavigation();
initHomeNews();
initCalendarApp();
initLongNewsFeed();
initPlayerProfileEnhancements();
initLegendProfileChips();
initSeasonExplorer();
initAllTimePlayerIndex();
initViralToolkit();
initFanPulse();
initVideoFilters();
initYoutubeEmbeds();
initCopySnippets();
initShareActions();
focusHashTarget();

const initAppInstall = () => {
  if (window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone) return;

  const isBrazilianEdition = document.documentElement.lang === "pt-BR";
  let installEvent;
  const installer = document.createElement("button");
  installer.className = "app-install-button";
  installer.type = "button";
  installer.hidden = true;
  installer.title = isBrazilianEdition ? "Instalar o aplicativo" : "Installer l'application";
  installer.innerHTML = `<span aria-hidden="true">&#8595;</span><span class="app-install-label">${isBrazilianEdition ? "Instalar" : "Installer"}</span>`;

  const showIosInstructions = () => {
    const notice = document.createElement("aside");
    notice.className = "app-install-notice";
    notice.setAttribute("role", "status");
    notice.innerHTML = isBrazilianEdition
      ? '<strong>Instalar Parisien 90</strong><p>No Safari, abra Compartilhar e escolha “Adicionar à Tela de Início”.</p><button type="button" aria-label="Fechar">Fechar</button>'
      : '<strong>Installer Parisien 90</strong><p>Dans Safari, ouvrez Partager puis choisissez « Sur l\'écran d\'accueil ».</p><button type="button" aria-label="Fermer">Fermer</button>';
    notice.querySelector("button")?.addEventListener("click", () => notice.remove());
    document.body.append(notice);
  };

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installEvent = event;
    installer.hidden = false;
  });

  installer.addEventListener("click", async () => {
    if (installEvent) {
      await installEvent.prompt();
      await installEvent.userChoice;
      installEvent = undefined;
      installer.hidden = true;
      return;
    }
    showIosInstructions();
  });

  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (isIos) installer.hidden = false;
  document.body.append(installer);

  window.addEventListener("appinstalled", () => installer.remove());
};

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
}

initAppInstall();
