/**
 * SkillSync - Public Job Explorer Client Controller
 * File: assets/js/discovery.js
 */

(function () {
  'use strict';

  // Sample roles for trying the comparison when the job feed is unavailable.
  const FALLBACK_PUBLIC_JOBS = [
    {
      id: 'pub-job-1',
      title: 'Senior Frontend Engineer (React & TypeScript)',
      is_sample: true,
      location: 'Remote (Global)',
      remote: true,
      tags: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'GraphQL'],
      description: "Architect high-performance web applications using React, Next.js, and TypeScript.\n\nQualifications:\n- 4+ years of production experience with React and TypeScript.\n- Deep understanding of server-side rendering, static generation, and web performance optimization."
    },
    {
      id: 'pub-job-2',
      title: 'Distributed Systems Backend Engineer',
      is_sample: true,
      location: 'San Francisco, CA / Remote',
      remote: true,
      tags: ['Go', 'PostgreSQL', 'Docker', 'AWS', 'Redis', 'REST API'],
      description: "Build robust payment infrastructure and high-concurrency ledger processing systems.\n\nQualifications:\n- 3+ years experience with Go or Java.\n- Strong background in relational database architecture, distributed locking, and fault tolerance."
    },
    {
      id: 'pub-job-3',
      title: 'AI Applications & Full-Stack Engineer',
      is_sample: true,
      location: 'San Francisco, CA / Remote',
      remote: true,
      tags: ['Python', 'TypeScript', 'React', 'FastAPI', 'LLM', 'Vector Database'],
      description: "Build developer platforms, prompt evaluation pipelines, and agentic workflows around frontier LLMs.\n\nQualifications:\n- Proficiency in Python (FastAPI/LangChain) and TypeScript (React).\n- Experience working with embedding vectors, retrieval-augmented generation (RAG), and model APIs."
    },
    {
      id: 'pub-job-4',
      title: 'Cloud DevOps & Platform Reliability Engineer',
      is_sample: true,
      location: 'Remote (US & Canada)',
      remote: true,
      tags: ['Kubernetes', 'Terraform', 'Docker', 'AWS', 'CI/CD', 'Linux'],
      description: "Maintain multi-region cloud infrastructure and automated deployment pipelines.\n\nQualifications:\n- 3+ years experience with Kubernetes clusters, Terraform infrastructure-as-code, and AWS/GCP.\n- Strong Linux systems administration and bash automation skills."
    },
    {
      id: 'pub-job-5',
      title: 'Backend Engineer (Python & High-Throughput APIs)',
      is_sample: true,
      location: 'New York, NY / Remote',
      remote: true,
      tags: ['Python', 'FastAPI', 'PostgreSQL', 'Redis', 'Kafka', 'Docker'],
      description: "Scale high-throughput telemetry ingestion services handling billions of events per day.\n\nQualifications:\n- Proficient in Python systems programming and async frameworks.\n- Experience with Apache Kafka message brokers and Redis caching."
    },
    {
      id: 'pub-job-6',
      title: 'Lead Full-Stack Architect',
      is_sample: true,
      location: 'Remote (Worldwide)',
      remote: true,
      tags: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'WebSockets'],
      description: "Craft hyper-fast collaborative issue tracking applications with offline-first synchronization.\n\nQualifications:\n- 5+ years of full-stack TypeScript engineering.\n- Expertise in WebSocket real-time syncing and frontend state management."
    }
  ];

  let rawJobs = [];
  let usingSampleJobs = false;
  let filteredJobs = [];
  let currentPage = 1;
  const PER_PAGE = 6;
  let activeCategory = 'all';
  let activePlatform = 'skillsync';
  let activeJobModalData = null;

  function updatePlatformView() {
    const banner = document.getElementById('externalPlatformBanner');
    const searchInput = document.getElementById('discoverySearchInput');
    const remoteToggle = document.getElementById('discoveryRemoteToggle');
    const activeStatus = document.getElementById('platformActiveStatus');
    const bannerTag = document.getElementById('platformBannerTag');
    const bannerTitle = document.getElementById('platformBannerTitle');
    const bannerDesc = document.getElementById('platformBannerDesc');
    const launchName = document.getElementById('platformLaunchName');
    const importerName = document.getElementById('importerPlatformName');
    const launchBtn = document.getElementById('platformLaunchBtn');

    const query = searchInput ? searchInput.value.trim() : '';
    const remoteOnly = remoteToggle ? remoteToggle.checked : false;

    const platformEngine = window.SkillSyncPlatformJobs;
    if (!platformEngine) return;
    const meta = platformEngine.getPlatformMeta(activePlatform);

    if (activePlatform === 'skillsync') {
      if (banner) banner.style.display = 'none';
      if (activeStatus) {
        activeStatus.textContent = 'SkillSync Native';
        activeStatus.style.color = 'var(--accent)';
      }
      if (searchInput && !searchInput.value) {
        searchInput.placeholder = 'Role, skill, company, or location';
      }
    } else {
      if (banner) banner.style.display = 'block';
      if (activeStatus) {
        activeStatus.textContent = meta.category;
        activeStatus.style.color = meta.color;
      }
      if (bannerTag) bannerTag.textContent = meta.category;
      if (bannerTitle) bannerTitle.textContent = `Search on ${meta.name}`;
      if (bannerDesc) bannerDesc.textContent = meta.tagline;
      if (launchName) launchName.textContent = meta.shortName;
      if (importerName) importerName.textContent = meta.shortName;
      if (searchInput && !searchInput.value) searchInput.placeholder = meta.placeholder;

      if (launchBtn) {
        const searchUrl = platformEngine.buildPlatformSearchUrl(activePlatform, query, { remoteOnly });
        launchBtn.href = searchUrl;
      }
    }
  }

  function handlePlatformSwitch(platformId) {
    activePlatform = platformId || 'skillsync';
    const sourceSelect = document.getElementById('jobSourceSelect');
    if (sourceSelect) sourceSelect.value = activePlatform;
    const pills = document.querySelectorAll('.platform-pill');
    pills.forEach(pill => {
      if (pill.getAttribute('data-platform') === activePlatform) {
        pill.classList.add('active');
      } else {
        pill.classList.remove('active');
      }
    });

    updatePlatformView();
    applyFilters(true);
  }

  function handleExternalJobImport() {
    const urlInput = document.getElementById('externalJobUrlInput');
    const rawUrl = urlInput ? urlInput.value.trim() : '';
    if (!rawUrl) {
      if (urlInput) urlInput.focus();
      return;
    }

    try {
      new URL(rawUrl);
    } catch (_) {
      alert('Please enter a valid web URL starting with https://');
      return;
    }

    try {
      localStorage.setItem('skillsync_pending_job_url', rawUrl);
    } catch (_) {}

    window.location.href = `app.html?import_url=${encodeURIComponent(rawUrl)}`;
  }

  function cleanJobDescription(text) {
    if (!text || typeof text !== 'string') return '';
    let str = text;

    // Decode HTML entities if present (e.g. &lt;p&gt;, &amp;nbsp;, &gt;&lt;/p&gt;)
    for (let i = 0; i < 2; i++) {
      if (str.includes('&lt;') || str.includes('&amp;') || str.includes('&gt;') || str.includes('&quot;') || str.includes('&#39;')) {
        str = str
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'")
          .replace(/&nbsp;/gi, ' ');
      } else {
        break;
      }
    }

    // Convert block HTML tags into natural clean line breaks and list bullets
    str = str
      .replace(/<br\s*[\/]?>/gi, '\n')
      .replace(/<\/p>/gi, '\n\n')
      .replace(/<li[^>]*>/gi, '\n• ')
      .replace(/<\/li>/gi, '')
      .replace(/<\/(h[1-6]|div|tr)>/gi, '\n\n')
      .replace(/<[^>]+>/g, '') // strip all other HTML tags
      .replace(/&nbsp;/gi, ' ')
      .replace(/\u00a0/g, ' ');

    // Normalize spacing
    str = str.replace(/[ \t]+/g, ' ');
    str = str.replace(/\n\s+\n/g, '\n\n');
    str = str.replace(/\n{3,}/g, '\n\n');

    return str.trim();
  }

  function initTheme() {
    if (window.SkillSyncInterface) { window.SkillSyncInterface.init(); return; }
    const themeBtn = document.getElementById('themeBtn');
    const label = document.getElementById('themeBtnLabel');
    const root = document.documentElement;

    const saved = localStorage.getItem('skillsync_theme') || localStorage.getItem('theme') || 'dark';
    root.setAttribute('data-theme', saved);
    root.classList.toggle('dark', saved === 'dark');
    if (themeBtn) {
      themeBtn.dataset.themeState = saved;
      themeBtn.setAttribute('data-theme-state', saved);
      themeBtn.setAttribute('aria-label', saved === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    }
    if (label) label.textContent = saved === 'dark' ? 'Light mode' : 'Dark mode';

    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const current = root.getAttribute('data-theme') || 'dark';
        const next = current === 'dark' ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        root.classList.toggle('dark', next === 'dark');
        themeBtn.dataset.themeState = next;
        themeBtn.setAttribute('data-theme-state', next);
        themeBtn.setAttribute('aria-label', next === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
        localStorage.setItem('skillsync_theme', next);
        localStorage.setItem('theme', next);
        localStorage.setItem('ff-theme', next);
        if (label) label.textContent = next === 'dark' ? 'Light mode' : 'Dark mode';
      });
    }
  }

  async function loadJobs(forceFresh = false) {
    const loading = document.getElementById('discoveryLoading');
    const refresh = document.getElementById('discoveryRefreshBtn');
    if (loading) loading.style.display = 'block';
    if (refresh) refresh.disabled = true;

    try {
      const query = forceFresh ? `&fresh=1&t=${Date.now()}` : '';
      const response = await fetch(`backend/jobs.php?limit=50${query}`);
      if (!response.ok) throw new Error('Job feed unavailable');
      const data = await response.json();
      if (!Array.isArray(data?.jobs) || data.source === 'fallback') throw new Error('Job feed unavailable');

      // Older feed responses mix generated and fallback entries into real listings.
      rawJobs = data.jobs.filter(job => job && !job.is_sample && !/^(?:dyn-|job-fallback-)/.test(job.id));
      if (data.jobs.length && !rawJobs.length) throw new Error('Job feed unavailable');
      usingSampleJobs = false;
    } catch (_) {
      rawJobs = FALLBACK_PUBLIC_JOBS;
      usingSampleJobs = true;
    } finally {
      if (loading) loading.style.display = 'none';
      if (refresh) refresh.disabled = false;
      applyFilters();
    }
  }

  let activeSort = 'default';

  function getCandidateResume() {
    try {
      return localStorage.getItem('skillsync_candidate_resume')
        || localStorage.getItem('skillsync_saved_resume')
        || localStorage.getItem('skillsync_demo_resume')
        || '';
    } catch (_) {
      return '';
    }
  }

  function applyFilters(resetPage = true) {
    if (resetPage) currentPage = 1;

    const searchInput = document.getElementById('discoverySearchInput');
    const remoteToggle = document.getElementById('discoveryRemoteToggle');
    const query = searchInput ? searchInput.value.trim() : '';
    const remoteOnly = remoteToggle ? remoteToggle.checked : false;

    // Enrich with Match Radar if Speedrun module is present
    const candidateResume = getCandidateResume();
    let pool = rawJobs;
    if (window.SkillSyncSpeedrun && candidateResume) {
      pool = window.SkillSyncSpeedrun.calculateMatchRadar(candidateResume, rawJobs);
    }

    if (activeCategory === 'radar-high') {
      filteredJobs = pool.filter(j => (j.match_score || 0) >= 78);
    } else if (window.SkillSyncDiscoveryEngine) {
      filteredJobs = window.SkillSyncDiscoveryEngine.filterJobs(pool, {
        query,
        category: activeCategory,
        remoteOnly
      });
    } else {
      filteredJobs = pool;
    }

    if (activeSort === 'match-fit') {
      filteredJobs = [...filteredJobs].sort((a, b) => (b.match_score || 0) - (a.match_score || 0));
    }

    renderCards();
    updatePagination();
  }

  function renderCards() {
    const grid = document.getElementById('discoveryJobGrid');
    const emptyEl = document.getElementById('discoveryEmpty');
    const countText = document.getElementById('discoveryCountText');
    if (!grid) return;

    grid.innerHTML = '';

    const sampleNotice = document.getElementById('discoverySampleNotice');
    if (sampleNotice) sampleNotice.hidden = !usingSampleJobs;
    if (countText) {
      const count = filteredJobs.length;
      const label = usingSampleJobs ? 'sample role' : 'job';
      countText.textContent = `${count} ${label}${count === 1 ? '' : 's'}`;
    }

    if (filteredJobs.length === 0) {
      if (emptyEl) emptyEl.style.display = 'block';
      return;
    } else {
      if (emptyEl) emptyEl.style.display = 'none';
    }

    const paginated = window.SkillSyncDiscoveryEngine
      ? window.SkillSyncDiscoveryEngine.paginateJobs(filteredJobs, currentPage, PER_PAGE)
      : { items: filteredJobs.slice(0, PER_PAGE) };

    paginated.items.forEach(job => {
      const card = document.createElement('article');
      card.className = 'job-card';

      const tags = (job.tags || []).slice(0, 3);
      const salary = job.salary === 'Competitive' ? '' : job.salary;
      const location = job.location || (job.remote ? 'Remote' : '');
      const match = typeof job.match_score === 'number' ? `${job.match_score}% match` : '';
      const snippet = cleanJobDescription(job.description || '').split(/\n\s*\n/, 1)[0].replace(/\s+/g, ' ').trim();
      const metadata = [job.company_name, location, salary, match].filter(Boolean);
      const tagsHtml = tags.map(tag => `<span class="tag-badge">${escapeHtml(tag)}</span>`).join('');

      card.innerHTML = `
        <div>
          ${job.is_sample ? '<p class="job-sample-label">Sample role</p>' : ''}
          <h3 class="role-title">${escapeHtml(job.title)}</h3>
          ${metadata.length ? `<div class="job-row-meta">${metadata.map(item => `<span>${escapeHtml(item)}</span>`).join('')}</div>` : ''}
          ${snippet ? `<p class="job-snippet">${escapeHtml(snippet.length > 140 ? snippet.slice(0, 139).trimEnd() + '…' : snippet)}</p>` : ''}
          ${tagsHtml ? `<div class="tag-cloud">${tagsHtml}</div>` : ''}
        </div>
        <div class="card-actions">
          <button type="button" class="btn-card btn-card-secondary btn-quick-view" data-job-id="${escapeHtml(job.id)}">View details</button>
          <button type="button" class="btn-card btn-card-primary btn-scan-ats" data-job-id="${escapeHtml(job.id)}">Compare resume</button>
        </div>
      `;

      grid.appendChild(card);
    });

    // Wire Card Buttons
    grid.querySelectorAll('.btn-quick-view').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-job-id');
        const job = rawJobs.find(j => String(j.id) === String(id));
        if (!job) return;
        // Safari does not consistently focus a button when it is clicked.
        btn.focus({ preventScroll: true });
        openJobModal(job);
      });
    });

    grid.querySelectorAll('.btn-speedrun-kit').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-job-id');
        const job = rawJobs.find(j => String(j.id) === String(id));
        if (job) transferJobToSpeedrun(job);
      });
    });

    grid.querySelectorAll('.btn-scan-ats').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-job-id');
        const job = rawJobs.find(j => String(j.id) === String(id));
        if (job) transferJobToAts(job);
      });
    });
  }

  function updatePagination() {
    const paginated = window.SkillSyncDiscoveryEngine
      ? window.SkillSyncDiscoveryEngine.paginateJobs(filteredJobs, currentPage, PER_PAGE)
      : { page: 1, totalPages: 1, hasPrev: false, hasNext: false };

    const indicator = document.getElementById('pageIndicatorText');
    const prevBtn = document.getElementById('prevPageBtn');
    const nextBtn = document.getElementById('nextPageBtn');
    const paginationWrap = document.getElementById('discoveryPagination');

    if (indicator) {
      indicator.textContent = `Page ${paginated.page} of ${paginated.totalPages}`;
    }
    if (prevBtn) prevBtn.disabled = !paginated.hasPrev;
    if (nextBtn) nextBtn.disabled = !paginated.hasNext;

    if (paginationWrap) {
      paginationWrap.style.display = paginated.totalPages > 1 ? 'flex' : 'none';
    }
  }

  function openJobModal(job) {
    activeJobModalData = job;
    const modal = document.getElementById('jobDetailModal');
    if (!modal) return;

    const sampleNotice = document.getElementById('modalSampleNotice');
    if (sampleNotice) sampleNotice.hidden = !job.is_sample;
    document.getElementById('modalCompany').textContent = job.company_name || '';
    document.getElementById('modalRoleTitle').textContent = job.title;
    document.getElementById('modalLocation').textContent = job.location || (job.remote ? 'Remote' : '');
    document.getElementById('modalSalary').textContent = job.salary === 'Competitive' ? '' : job.salary || '';

    const tagsEl = document.getElementById('modalTags');
    if (tagsEl) {
      const tags = job.tags || [];
      tagsEl.innerHTML = tags.map(tag => `<span class="tag-badge">${escapeHtml(tag)}</span>`).join('');
      tagsEl.hidden = tags.length === 0;
      const skillsHeading = document.getElementById('modalSkillsHeading');
      if (skillsHeading) skillsHeading.hidden = tagsEl.hidden;
    }

    const descEl = document.getElementById('modalDescription');
    if (descEl) {
      descEl.textContent = cleanJobDescription(job.description) || 'No description was provided.';
    }

    const platformEngine = window.SkillSyncPlatformJobs;
    const modalLinkedIn = document.getElementById('modalSearchLinkedIn');
    const modalUpwork = document.getElementById('modalSearchUpwork');
    const modalIndeed = document.getElementById('modalSearchIndeed');

    if (platformEngine) {
      if (modalLinkedIn) modalLinkedIn.href = platformEngine.buildPlatformSearchUrl('linkedin', job.title, { remoteOnly: job.remote });
      if (modalUpwork) modalUpwork.href = platformEngine.buildPlatformSearchUrl('upwork', job.title, { remoteOnly: job.remote });
      if (modalIndeed) modalIndeed.href = platformEngine.buildPlatformSearchUrl('indeed', job.title, { remoteOnly: job.remote });
    }

    modal.style.display = 'flex';
    if (!window.SkillSyncInterface) document.body.style.overflow = 'hidden';
  }

  function closeJobModal() {
    const modal = document.getElementById('jobDetailModal');
    if (modal) modal.style.display = 'none';
    if (!window.SkillSyncInterface) document.body.style.overflow = '';
    activeJobModalData = null;
  }

  function transferJobToAts(job) {
    if (!job) return;
    try {
      localStorage.setItem('skillsync_pending_job_scan', JSON.stringify({
        title: job.title,
        company: job.company_name,
        description: cleanJobDescription(job.description),
        tags: job.tags || [],
        salary: job.salary,
        location: job.location
      }));
    } catch (_) {}

    window.location.href = 'app.html?auto_scan=1';
  }

  function transferJobToSpeedrun(job) {
    if (!job) return;
    try {
      localStorage.setItem('skillsync_pending_job_scan', JSON.stringify({
        title: job.title,
        company: job.company_name,
        description: cleanJobDescription(job.description),
        tags: job.tags || [],
        salary: job.salary,
        location: job.location,
        speedrun: true
      }));
    } catch (_) {}

    window.location.href = 'app.html?speedrun=1';
  }

  function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function initListeners() {
    const searchInput = document.getElementById('discoverySearchInput');
    const remoteToggle = document.getElementById('discoveryRemoteToggle');
    const filterPills = document.querySelectorAll('.filter-pill');
    const resetBtn = document.getElementById('resetFiltersBtn');
    const prevBtn = document.getElementById('prevPageBtn');
    const nextBtn = document.getElementById('nextPageBtn');
    const closeBtn = document.getElementById('closeModalBtn');
    const closeBtnBottom = document.getElementById('closeModalBtnBottom');
    const modalScanBtn = document.getElementById('modalScanResumeBtn');
    const modalBackdrop = document.getElementById('jobDetailModal');

    let debounceTimer;
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
          applyFilters(true);
          updatePlatformView();
        }, 250);
      });
    }

    if (remoteToggle) {
      remoteToggle.addEventListener('change', () => {
        applyFilters(true);
        updatePlatformView();
      });
    }

    document.getElementById('jobSourceSelect')?.addEventListener('change', event => handlePlatformSwitch(event.target.value));
    const platformPills = document.querySelectorAll('.platform-pill');
    platformPills.forEach(pill => {
      pill.addEventListener('click', () => {
        const platform = pill.getAttribute('data-platform');
        handlePlatformSwitch(platform);
      });
    });

    const importBtn = document.getElementById('importJobUrlBtn');
    const importInput = document.getElementById('externalJobUrlInput');
    if (importBtn) {
      importBtn.addEventListener('click', handleExternalJobImport);
    }
    if (importInput) {
      importInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleExternalJobImport();
        }
      });
    }

    filterPills.forEach(pill => {
      pill.addEventListener('click', () => {
        filterPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        activeCategory = pill.getAttribute('data-category') || 'all';
        applyFilters(true);
      });
    });

    const sortRadarBtn = document.getElementById('sortRadarFitBtn');
    if (sortRadarBtn) {
      sortRadarBtn.addEventListener('click', () => {
        activeSort = activeSort === 'match-fit' ? 'default' : 'match-fit';
        sortRadarBtn.classList.toggle('active', activeSort === 'match-fit');
        applyFilters(true);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        if (remoteToggle) remoteToggle.checked = false;
        activeCategory = 'all';
        filterPills.forEach(p => {
          if (p.getAttribute('data-category') === 'all') p.classList.add('active');
          else p.classList.remove('active');
        });
        applyFilters(true);
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (currentPage > 1) {
          currentPage--;
          renderCards();
          updatePagination();
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        currentPage++;
        renderCards();
        updatePagination();
      });
    }

    document.getElementById('discoveryRefreshBtn')?.addEventListener('click', () => loadJobs(true));

    if (closeBtn) closeBtn.addEventListener('click', closeJobModal);
    if (closeBtnBottom) closeBtnBottom.addEventListener('click', closeJobModal);
    if (modalBackdrop) {
      modalBackdrop.addEventListener('click', (e) => {
        if (e.target === modalBackdrop) closeJobModal();
      });
    }

    if (modalScanBtn) {
      modalScanBtn.addEventListener('click', () => {
        if (activeJobModalData) transferJobToAts(activeJobModalData);
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && activeJobModalData) {
        closeJobModal();
      }
      if ((e.key === '/' || ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K'))) && document.activeElement !== searchInput && (!document.activeElement || (document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA'))) {
        e.preventDefault();
        if (searchInput) {
          searchInput.focus();
          searchInput.select();
        }
      }
    });

    const siteNav = document.getElementById('siteNav');
    if (siteNav && typeof window !== 'undefined') {
      window.addEventListener('scroll', () => {
        siteNav.classList.toggle('is-scrolled', window.scrollY > 30);
      }, { passive: true });
    }
  }

  function setJobs(jobs) {
    if (Array.isArray(jobs)) {
      rawJobs = jobs;
      usingSampleJobs = jobs.length > 0 && jobs.every(job => job?.is_sample);
      applyFilters();
    }
  }

  // Auto-init on DOMContentLoaded
  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
      initTheme();
      try {
        const params = new URLSearchParams(window.location.search);
        const initialQ = params.get('q');
        const initialRemote = params.get('remote');
        const searchInput = document.getElementById('discoverySearchInput');
        const remoteToggle = document.getElementById('discoveryRemoteToggle');
        if (initialQ && searchInput) searchInput.value = initialQ;
        if (remoteToggle && (initialRemote === '1' || initialRemote === 'true')) {
          remoteToggle.checked = true;
        }
      } catch (_) {}
      initListeners();
      updatePlatformView();
      loadJobs();
    });
  }

  // Export for testing
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      FALLBACK_PUBLIC_JOBS,
      cleanJobDescription,
      loadJobs,
      setJobs,
      applyFilters,
      renderCards,
      openJobModal,
      closeJobModal,
      transferJobToAts,
      transferJobToSpeedrun,
      getCandidateResume,
      initTheme,
      initListeners,
      updatePlatformView,
      handlePlatformSwitch,
      handleExternalJobImport
    };
  }
})();
