/* ==========================================================================
   CURRENT. — Live @Chrollomedias YouTube RSS & Configurable JSON Feed Engine
   ========================================================================== */

(() => {
  'use strict';

  const CHANNEL_CONFIG = {
    handle: '@Chrollomedias',
    channelId: 'UCSMBwel-I0fTXPd_5uZ84lw',
    channelUrl: 'https://www.youtube.com/@Chrollomedias',
    rssUrl: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCSMBwel-I0fTXPd_5uZ84lw',
    localJsonPath: 'data/game-posts.json',
  };

  /* Embedded fallback guarantees Updates & Home Latest Drop render smoothly
     even if opened directly via file:// without a local HTTP server. */
  const FALLBACK_POSTS = [
    {
      id: 'sz-announcement-trailer',
      title: 'NEW CHAPTER | Soccer: Zero Announcement Trailer',
      game: 'Soccer: Zero',
      category: 'soccer-zero',
      date: '2025-11-18',
      excerpt: 'First official look at Soccer: Zero — Current.’s upcoming anime-inspired pitch experience crafted in collaboration with Blackstar.',
      thumbnail: 'assets/soccer-zero-official.png',
      url: 'https://www.youtube.com/@Chrollomedias/videos',
      badge: 'Trailer',
    },
    {
      id: 'bbz-innovation-award',
      title: 'Basketball: Zero — 2025 Best Sports Experience Milestone',
      game: 'Basketball: Zero',
      category: 'basketball-zero',
      date: '2025-09-12',
      excerpt: 'Celebrating 40M+ monthly players and winning Best Sports Experience at the 2025 Roblox Innovation Awards.',
      thumbnail: 'assets/basketball-zero-official.png',
      url: 'https://www.youtube.com/@Chrollomedias/videos',
      badge: 'Award Winner',
    },
    {
      id: 'sz-public-playtest',
      title: 'Soccer: Zero SHOWCASE — Public Playtest & Mechanics',
      game: 'Soccer: Zero',
      category: 'soccer-zero',
      date: '2025-10-29',
      excerpt: 'Deep dive into dribbling responsiveness, shooting physics, stadium lighting, and competitive match flow ahead of release.',
      thumbnail: 'assets/soccer-zero-current.png',
      url: 'https://www.youtube.com/@Chrollomedias/videos',
      badge: 'Showcase',
    },
    {
      id: 'current-studio-roadmap',
      title: "What's Next for Current. — Studio Roadmap & Unannounced Project",
      game: 'Announcements',
      category: 'announcements',
      date: '2025-10-04',
      excerpt: 'Behind the scenes on how Current. is scaling engineering, VFX, and cross-platform UI polish across live games and upcoming releases.',
      thumbnail: 'assets/upcoming-teaser.jpg',
      url: 'https://www.youtube.com/@Chrollomedias/videos',
      badge: 'Announcement',
    },
    {
      id: 'bbz-dev-showcase',
      title: 'Basketball: Zero — Major Styles, Balance & Court Update',
      game: 'Basketball: Zero',
      category: 'basketball-zero',
      date: '2025-08-22',
      excerpt: 'Showcasing fresh court animations, style rebalances, VFX polish, and community-requested competitive tuning live on Roblox.',
      thumbnail: 'assets/basketball-zero-alt.png',
      url: 'https://www.youtube.com/@Chrollomedias/videos',
      badge: 'Update',
    },
    {
      id: 'sz-dev-qna',
      title: 'Soccer: Zero Dev Q&A — Collaboration with Blackstar',
      game: 'Announcements',
      category: 'announcements',
      date: '2025-07-30',
      excerpt: 'Answering top community questions from Discord about launch timing, team collaboration, server regions, and competitive modes.',
      thumbnail: 'assets/soccer-zero-rivals.png',
      url: 'https://www.youtube.com/@Chrollomedias/videos',
      badge: 'Devlog',
    },
  ];

  const escapeHtml = (str) =>
    String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const formatDate = (isoOrStr) => {
    const parsed = new Date(isoOrStr);
    if (Number.isNaN(parsed.getTime())) return isoOrStr || 'Recent Drop';
    return parsed.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const classifyVideo = (title) => {
    const lower = String(title || '').toLowerCase();
    if (lower.includes('basketball') || lower.includes('bball') || lower.includes('bbz')) {
      return { game: 'Basketball: Zero', category: 'basketball-zero', badge: 'Video' };
    }
    if (lower.includes('soccer') || lower.includes('football') || lower.includes('sz')) {
      return { game: 'Soccer: Zero', category: 'soccer-zero', badge: 'Video' };
    }
    return { game: 'Announcements', category: 'announcements', badge: 'Devlog' };
  };

  const pillClassForCategory = (cat) => {
    if (cat === 'soccer-zero') return 'pill-emerald';
    if (cat === 'basketball-zero') return 'pill-cyan';
    return 'pill-gold';
  };

  const spotlightClassForCategory = (cat) => {
    if (cat === 'soccer-zero') return 'spotlight-emerald';
    if (cat === 'announcements') return 'spotlight-gold';
    return '';
  };

  const fetchWithTimeout = async (url, ms = 4200) => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), ms);
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res;
    } finally {
      window.clearTimeout(timer);
    }
  };

  /* 1. Try live YouTube RSS converted via rss2json (gracefully skips if offline/blocked) */
  const fetchLiveYouTubeFeed = async (rssUrl) => {
    const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;
    const res = await fetchWithTimeout(apiUrl, 4500);
    const data = await res.json();
    if (data.status !== 'ok' || !Array.isArray(data.items) || !data.items.length) {
      throw new Error('Empty RSS feed response');
    }

    return data.items.slice(0, 9).map((item, idx) => {
      const meta = classifyVideo(item.title);
      const vidMatch = String(item.guid || item.link || '').match(/([A-Za-z0-9_-]{11})$/);
      const thumb =
        item.thumbnail ||
        (vidMatch ? `https://i.ytimg.com/vi/${vidMatch[1]}/hqdefault.jpg` : 'assets/basketball-zero-official.png');

      return {
        id: `yt-${idx}-${vidMatch ? vidMatch[1] : idx}`,
        title: item.title || 'New Current. Update',
        game: meta.game,
        category: meta.category,
        date: item.pubDate || '',
        excerpt: 'Latest video upload directly from the official @Chrollomedias YouTube channel.',
        thumbnail: thumb,
        url: item.link || CHANNEL_CONFIG.channelUrl,
        badge: meta.badge,
      };
    });
  };

  /* 2. Try local configurable JSON manifest (game-posts.json) */
  const fetchLocalJsonFeed = async () => {
    const res = await fetchWithTimeout(CHANNEL_CONFIG.localJsonPath, 2500);
    const data = await res.json();
    if (!Array.isArray(data.posts) || !data.posts.length) {
      throw new Error('No posts in game-posts.json');
    }
    return {
      rssUrl: data.channel?.rssUrl || CHANNEL_CONFIG.rssUrl,
      posts: data.posts,
    };
  };

  /* Unified Loader: local JSON config -> live YouTube RSS -> cached archive fallback */
  const loadStudioPosts = async () => {
    let rssUrl = CHANNEL_CONFIG.rssUrl;
    let configuredPosts = FALLBACK_POSTS;
    let sourceLabel = 'Cached Archive';
    let isLive = false;

    try {
      const jsonFeed = await fetchLocalJsonFeed();
      rssUrl = jsonFeed.rssUrl;
      configuredPosts = jsonFeed.posts;
      sourceLabel = 'Synced from game-posts.json';
    } catch {
      // Keep embedded FALLBACK_POSTS (e.g., when opened over file://)
    }

    try {
      const livePosts = await fetchLiveYouTubeFeed(rssUrl);
      if (livePosts.length > 0) {
        return {
          posts: livePosts,
          sourceLabel: 'Live YouTube RSS · @Chrollomedias',
          isLive: true,
        };
      }
    } catch {
      // Graceful fallback to configured/cached archive
    }

    return {
      posts: configuredPosts,
      sourceLabel: `${sourceLabel} · @Chrollomedias Ready`,
      isLive,
    };
  };

  /* Render Loading Shimmer Skeletons */
  const renderSkeletons = (gridEl, count = 6) => {
    gridEl.innerHTML = Array.from({ length: count })
      .map(
        () => `
        <article class="skeleton-card" aria-hidden="true">
          <div class="skeleton-block" style="aspect-ratio:16/9;border-radius:0;"></div>
          <div style="padding:22px;display:grid;gap:12px;">
            <div style="display:flex;justify-content:space-between;gap:12px;">
              <div class="skeleton-block" style="width:112px;height:22px;border-radius:999px;"></div>
              <div class="skeleton-block" style="width:76px;height:16px;"></div>
            </div>
            <div class="skeleton-block" style="width:92%;height:22px;"></div>
            <div class="skeleton-block" style="width:68%;height:22px;"></div>
            <div class="skeleton-block" style="width:100%;height:14px;"></div>
            <div class="skeleton-block" style="width:84%;height:14px;"></div>
          </div>
        </article>`
      )
      .join('');
  };

  /* Render Updates Page Cards */
  const renderPostCard = (post, index) => {
    const safeTitle = escapeHtml(post.title);
    const safeExcerpt = escapeHtml(post.excerpt);
    const safeGame = escapeHtml(post.game);
    const safeBadge = escapeHtml(post.badge || 'Update');
    const safeThumb = escapeHtml(post.thumbnail || 'assets/basketball-zero-official.png');
    const safeUrl = escapeHtml(post.url || CHANNEL_CONFIG.channelUrl);
    const safeCat = escapeHtml(post.category || 'announcements');
    const dateStr = escapeHtml(formatDate(post.date));

    return `
      <article class="spotlight-card update-card ${spotlightClassForCategory(safeCat)}" data-post-category="${safeCat}" style="animation: fadeUpIn 0.55s var(--ease-out-expo) ${index * 60}ms both;">
        <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="update-thumb" aria-label="Watch ${safeTitle} on YouTube">
          <img src="${safeThumb}" alt="${safeTitle}" loading="lazy" onerror="this.onerror=null;this.src='assets/basketball-zero-official.png';">
          <span class="play-overlay" aria-hidden="true">
            <span class="play-circle">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
            </span>
          </span>
        </a>
        <div class="update-body card-inner">
          <div class="update-top-meta">
            <span class="pill ${pillClassForCategory(safeCat)}">${safeGame}</span>
            <time class="update-date" datetime="${escapeHtml(post.date)}">${dateStr}</time>
          </div>
          <h3 class="update-title">${safeTitle}</h3>
          <p class="update-excerpt">${safeExcerpt}</p>
          <div class="update-footer">
            <span class="tag">${safeBadge}</span>
            <a class="link-arrow" href="${safeUrl}" target="_blank" rel="noopener noreferrer">
              Watch
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7"/><path d="M7 7h10v10"/></svg>
            </a>
          </div>
        </div>
      </article>
    `;
  };

  /* Initialize Full Updates Feed (updates.html) */
  const updatesGrid = document.querySelector('#updates-feed-grid');
  const feedStatus = document.querySelector('#feed-status');
  const updateFilterBtns = document.querySelectorAll('[data-update-filter]');

  if (updatesGrid) {
    renderSkeletons(updatesGrid, 6);

    loadStudioPosts().then(({ posts, sourceLabel, isLive }) => {
      if (feedStatus) {
        feedStatus.classList.toggle('is-live', isLive);
        const labelEl = feedStatus.querySelector('[data-status-text]');
        if (labelEl) labelEl.textContent = sourceLabel;
      }

      // Brief delay so skeleton shimmer transition feels intentional
      window.setTimeout(() => {
        updatesGrid.innerHTML = posts.map(renderPostCard).join('');

        // Re-bind spotlight/3D tilt handlers on dynamically inserted cards
        if (window.CurrentMotion?.attachSpotlightTilt) {
          updatesGrid.querySelectorAll('.spotlight-card').forEach(window.CurrentMotion.attachSpotlightTilt);
        }

        // Bind animated filter pills
        updateFilterBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            const filter = btn.dataset.updateFilter || 'all';
            updateFilterBtns.forEach((b) => {
              const active = b === btn;
              b.classList.toggle('is-active', active);
              b.setAttribute('aria-pressed', String(active));
            });

            const cards = updatesGrid.querySelectorAll('.update-card');
            let visibleCount = 0;
            cards.forEach((card) => {
              const match = filter === 'all' || card.dataset.postCategory === filter;
              if (match) {
                visibleCount += 1;
                card.style.animation = 'none';
                card.classList.remove('is-hidden');
                requestAnimationFrame(() => card.classList.remove('is-filtered-out'));
              } else {
                card.classList.add('is-filtered-out');
                window.setTimeout(() => {
                  if (card.classList.contains('is-filtered-out')) {
                    card.classList.add('is-hidden');
                  }
                }, 240);
              }
            });

            const emptyNote = document.querySelector('#updates-empty');
            if (emptyNote) emptyNote.hidden = visibleCount > 0;
          });
        });
      }, 280);
    });
  }

  /* Initialize Home Page Latest Drop Preview (index.html) */
  const homeDropCard = document.querySelector('#home-latest-drop');
  if (homeDropCard) {
    loadStudioPosts().then(({ posts, isLive }) => {
      const latest = posts[0];
      if (!latest) return;
      const img = homeDropCard.querySelector('[data-drop-img]');
      const badge = homeDropCard.querySelector('[data-drop-badge]');
      const date = homeDropCard.querySelector('[data-drop-date]');
      const title = homeDropCard.querySelector('[data-drop-title]');
      const excerpt = homeDropCard.querySelector('[data-drop-excerpt]');
      const watch = homeDropCard.querySelector('[data-drop-watch]');
      const source = homeDropCard.querySelector('[data-drop-source]');

      if (img) {
        img.src = latest.thumbnail || 'assets/soccer-zero-official.png';
        img.alt = latest.title;
      }
      if (badge) {
        badge.textContent = latest.game;
        badge.className = `pill ${pillClassForCategory(latest.category)}`;
      }
      if (date) date.textContent = formatDate(latest.date);
      if (title) title.textContent = latest.title;
      if (excerpt) excerpt.textContent = latest.excerpt;
      if (watch) watch.href = latest.url || CHANNEL_CONFIG.channelUrl;
      if (source) source.textContent = isLive ? 'Live from @Chrollomedias' : 'Featured Drop · @Chrollomedias';
    });
  }
})();
