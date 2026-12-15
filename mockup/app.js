(function () {
  const DATA = window.GALLERY_DATA;

  const state = {
    mode: 'side-by-side', // 'side-by-side' | 'slider' | 'overview' | 'special'
    areaSlug: DATA.areas[0].slug,
    selectedDesigns: ['a', 'f'], // up to 4
    sliderLeft: 'a',
    sliderRight: 'f',
    sliderThemeCompare: false,
    sliderPos: 50,
    theme: 'dark', // 'dark' | 'light'
    specialId: DATA.specialSlides[0].id,
    lightbox: null // { type: 'area' | 'custom', designId, theme, src, title }
  };

  // DOM refs
  const els = {
    modeBtns: document.querySelectorAll('.mode-btn'),
    themeBtns: document.querySelectorAll('.seg-btn'),
    sbsCount: document.getElementById('sbs-count'),
    areaList: document.getElementById('area-list'),
    specialList: document.getElementById('special-list'),
    areaKicker: document.getElementById('area-kicker'),
    areaTitle: document.getElementById('area-title'),
    areaDesc: document.getElementById('area-desc'),
    sbsPicker: document.getElementById('sbs-picker'),
    sbsPills: document.getElementById('sbs-pills'),
    sbsClearBtn: document.getElementById('sbs-clear-btn'),
    sliderPicker: document.getElementById('slider-picker'),
    sliderLeftSelect: document.getElementById('slider-left-select'),
    sliderRightSelect: document.getElementById('slider-right-select'),
    sliderSwapBtn: document.getElementById('slider-swap-btn'),
    sliderThemeCompare: document.getElementById('slider-theme-compare'),
    viewport: document.getElementById('viewport'),
    copyLinkBtn: document.getElementById('copy-link-btn'),
    toast: document.getElementById('toast'),
    lightbox: document.getElementById('lightbox'),
    lightboxImg: document.getElementById('lightbox-img'),
    lightboxMeta: document.getElementById('lightbox-meta'),
    lightboxThemeBtn: document.getElementById('lightbox-theme-btn'),
    lightboxPrevBtn: document.getElementById('lightbox-prev-btn'),
    lightboxNextBtn: document.getElementById('lightbox-next-btn'),
    lightboxCloseBtn: document.getElementById('lightbox-close-btn')
  };

  function getArea(slug) {
    return DATA.areas.find((a) => a.slug === slug) || DATA.areas[0];
  }

  function getDesign(id) {
    return DATA.designs.find((d) => d.id === id) || DATA.designs[0];
  }

  function getScreenPath(area, designId, theme) {
    return `assets/screens/${area.num}-${area.slug}_${designId}_${theme}.webp`;
  }

  function parseHash() {
    const raw = window.location.hash.replace(/^#/, '');
    if (!raw) return;
    const params = new URLSearchParams(raw);
    const mode = params.get('mode');
    if (['side-by-side', 'slider', 'overview', 'special'].includes(mode)) {
      state.mode = mode;
    }
    const area = params.get('area');
    if (area && DATA.areas.some((a) => a.slug === area)) {
      state.areaSlug = area;
    }
    const designs = params.get('designs');
    if (designs) {
      const list = designs
        .split(',')
        .filter((id) => DATA.designs.some((d) => d.id === id))
        .slice(0, 4);
      if (list.length > 0) state.selectedDesigns = list;
    }
    const left = params.get('left');
    if (left && DATA.designs.some((d) => d.id === left)) state.sliderLeft = left;
    const right = params.get('right');
    if (right && DATA.designs.some((d) => d.id === right)) state.sliderRight = right;
    if (params.get('tc') === '1') state.sliderThemeCompare = true;
    const theme = params.get('theme');
    if (theme === 'dark' || theme === 'light') state.theme = theme;
    const special = params.get('special');
    if (special && DATA.specialSlides.some((s) => s.id === special)) {
      state.specialId = special;
    }
  }

  function syncHash() {
    const params = new URLSearchParams();
    params.set('mode', state.mode);
    if (state.mode === 'special') {
      params.set('special', state.specialId);
    } else {
      params.set('area', state.areaSlug);
      params.set('theme', state.theme);
      if (state.mode === 'side-by-side') {
        params.set('designs', state.selectedDesigns.join(','));
      } else if (state.mode === 'slider') {
        params.set('left', state.sliderLeft);
        params.set('right', state.sliderRight);
        if (state.sliderThemeCompare) params.set('tc', '1');
      }
    }
    const newHash = '#' + params.toString();
    if (window.location.hash !== newHash) {
      history.replaceState(null, '', newHash);
    }
  }

  function populateSelects() {
    [els.sliderLeftSelect, els.sliderRightSelect].forEach((sel) => {
      sel.innerHTML = '';
      DATA.designs.forEach((d) => {
        const opt = document.createElement('option');
        opt.value = d.id;
        opt.textContent = `${d.letter} / ${d.name}`;
        sel.appendChild(opt);
      });
    });
  }

  function renderSidebar() {
    els.areaList.innerHTML = '';
    DATA.areas.forEach((area) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.className = 'area-item' + (state.mode !== 'special' && state.areaSlug === area.slug ? ' active' : '');
      btn.innerHTML = `<span class="area-num">${area.num}</span><span>${area.title}</span>`;
      btn.addEventListener('click', () => {
        if (state.mode === 'special') state.mode = 'side-by-side';
        state.areaSlug = area.slug;
        render();
      });
      li.appendChild(btn);
      els.areaList.appendChild(li);
    });

    els.specialList.innerHTML = '';
    DATA.specialSlides.forEach((slide) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.className = 'area-item' + (state.mode === 'special' && state.specialId === slide.id ? ' active' : '');
      btn.innerHTML = `<span class="area-num">${slide.num}</span><span>${slide.title}</span>`;
      btn.addEventListener('click', () => {
        state.mode = 'special';
        state.specialId = slide.id;
        render();
      });
      li.appendChild(btn);
      els.specialList.appendChild(li);
    });
  }

  function renderTopbar() {
    els.modeBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === state.mode);
    });
    els.sbsCount.textContent = state.selectedDesigns.length;
    els.themeBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.theme === state.theme);
    });
  }

  function renderControlBar() {
    if (state.mode === 'special') {
      const slide = DATA.specialSlides.find((s) => s.id === state.specialId) || DATA.specialSlides[0];
      els.areaKicker.textContent = `SPECIAL SLIDE · ${slide.num}`;
      els.areaTitle.textContent = slide.title;
      els.areaDesc.textContent = slide.subtitle;
      els.sbsPicker.classList.add('hidden');
      els.sliderPicker.classList.add('hidden');
      return;
    }

    const area = getArea(state.areaSlug);
    els.areaKicker.textContent = `AREA ${area.num} OF ${DATA.areas.length}`;
    els.areaTitle.textContent = area.title;
    els.areaDesc.textContent = area.desc;

    els.sbsPicker.classList.toggle('hidden', state.mode !== 'side-by-side');
    els.sliderPicker.classList.toggle('hidden', state.mode !== 'slider');

    if (state.mode === 'side-by-side') {
      els.sbsPills.innerHTML = '';
      const atMax = state.selectedDesigns.length >= 4;
      DATA.designs.forEach((d) => {
        const isSelected = state.selectedDesigns.includes(d.id);
        const btn = document.createElement('button');
        btn.className = 'design-pill' + (isSelected ? ' active' : '') + (!isSelected && atMax ? ' disabled' : '');
        btn.innerHTML = `<span class="pill-letter">${d.letter}</span><span>${d.name}</span>`;
        btn.title = d.tagline;
        btn.addEventListener('click', () => {
          if (isSelected) {
            if (state.selectedDesigns.length === 1) return; // keep at least 1
            state.selectedDesigns = state.selectedDesigns.filter((id) => id !== d.id);
          } else {
            if (state.selectedDesigns.length >= 4) return;
            state.selectedDesigns = [...state.selectedDesigns, d.id];
          }
          render();
        });
        els.sbsPills.appendChild(btn);
      });
    }

    if (state.mode === 'slider') {
      els.sliderLeftSelect.value = state.sliderLeft;
      els.sliderRightSelect.value = state.sliderRight;
      els.sliderRightSelect.disabled = state.sliderThemeCompare;
      els.sliderSwapBtn.disabled = state.sliderThemeCompare;
      els.sliderThemeCompare.checked = state.sliderThemeCompare;
    }
  }

  function createScreenCard(area, design, theme, extraActions = []) {
    const card = document.createElement('article');
    card.className = 'screen-card';
    const src = getScreenPath(area, design.id, theme);

    const head = document.createElement('div');
    head.className = 'screen-card-head';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'card-title-wrap';
    titleWrap.innerHTML = `
      <span class="card-letter">${design.letter}</span>
      <span class="card-name">${design.name}</span>
      <span class="card-sub">${design.tagline}</span>
    `;

    const actions = document.createElement('div');
    actions.className = 'card-actions';

    extraActions.forEach((act) => {
      const b = document.createElement('button');
      b.className = 'card-btn';
      b.textContent = act.label;
      b.title = act.title || '';
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        act.onClick();
      });
      actions.appendChild(b);
    });

    const zoomBtn = document.createElement('button');
    zoomBtn.className = 'card-btn';
    zoomBtn.textContent = 'Zoom';
    zoomBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openAreaLightbox(design.id);
    });
    actions.appendChild(zoomBtn);

    head.appendChild(titleWrap);
    head.appendChild(actions);

    const frame = document.createElement('div');
    frame.className = 'screen-frame';
    frame.addEventListener('click', () => openAreaLightbox(design.id));

    const img = document.createElement('img');
    img.src = src;
    img.alt = `${area.num} ${area.title} — ${design.letter} ${design.name} (${theme})`;
    img.loading = 'lazy';
    frame.appendChild(img);

    card.appendChild(head);
    card.appendChild(frame);
    return card;
  }

  function renderSideBySide() {
    const area = getArea(state.areaSlug);
    const count = state.selectedDesigns.length;
    const grid = document.createElement('div');
    grid.className = `sbs-grid sbs-grid--${count}`;

    state.selectedDesigns.forEach((id) => {
      const design = getDesign(id);
      const actions = [];
      if (count > 1) {
        actions.push({
          label: '✕',
          title: `Remove ${design.letter} from comparison`,
          onClick: () => {
            state.selectedDesigns = state.selectedDesigns.filter((d) => d !== id);
            render();
          }
        });
      }
      grid.appendChild(createScreenCard(area, design, state.theme, actions));
    });

    els.viewport.innerHTML = '';
    els.viewport.appendChild(grid);
  }

  function renderSlider() {
    const area = getArea(state.areaSlug);
    const leftDesign = getDesign(state.sliderLeft);
    const rightDesign = getDesign(state.sliderRight);

    const leftTheme = state.sliderThemeCompare ? 'dark' : state.theme;
    const rightTheme = state.sliderThemeCompare ? 'light' : state.theme;
    const rightActualDesign = state.sliderThemeCompare ? leftDesign : rightDesign;

    const leftSrc = getScreenPath(area, leftDesign.id, leftTheme);
    const rightSrc = getScreenPath(area, rightActualDesign.id, rightTheme);

    const leftLabel = `${leftDesign.letter} · ${leftDesign.name} (${leftTheme.toUpperCase()})`;
    const rightLabel = `${rightActualDesign.letter} · ${rightActualDesign.name} (${rightTheme.toUpperCase()})`;

    const stage = document.createElement('div');
    stage.className = 'slider-stage';

    const legend = document.createElement('div');
    legend.className = 'slider-legend';
    legend.innerHTML = `
      <span>Drag divider or use ← / → keys · <strong id="slider-pct">${Math.round(state.sliderPos)}%</strong></span>
      <span>${leftLabel} vs ${rightLabel}</span>
    `;

    const container = document.createElement('div');
    container.className = 'slider-container';
    container.tabIndex = 0;
    container.style.setProperty('--split', `${state.sliderPos}%`);
    container.innerHTML = `
      <img class="slider-img slider-img--right" src="${rightSrc}" alt="${rightLabel}" />
      <img class="slider-img slider-img--left" src="${leftSrc}" alt="${leftLabel}" />
      <div class="slider-divider"></div>
      <div class="slider-handle" aria-hidden="true">⇄</div>
      <div class="slider-tag slider-tag--left">${leftLabel}</div>
      <div class="slider-tag slider-tag--right">${rightLabel}</div>
    `;

    const updatePos = (pct) => {
      state.sliderPos = Math.max(0, Math.min(100, pct));
      container.style.setProperty('--split', `${state.sliderPos}%`);
      const pctEl = document.getElementById('slider-pct');
      if (pctEl) pctEl.textContent = `${Math.round(state.sliderPos)}%`;
    };

    const setFromPointer = (clientX) => {
      const rect = container.getBoundingClientRect();
      const pct = ((clientX - rect.left) / rect.width) * 100;
      updatePos(pct);
    };

    let dragging = false;
    container.addEventListener('pointerdown', (e) => {
      dragging = true;
      container.setPointerCapture(e.pointerId);
      setFromPointer(e.clientX);
    });
    container.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      setFromPointer(e.clientX);
    });
    container.addEventListener('pointerup', () => {
      dragging = false;
    });
    container.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        updatePos(state.sliderPos - 2);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        updatePos(state.sliderPos + 2);
      }
    });

    stage.appendChild(legend);
    stage.appendChild(container);
    els.viewport.innerHTML = '';
    els.viewport.appendChild(stage);
  }

  function renderOverview() {
    const area = getArea(state.areaSlug);
    const grid = document.createElement('div');
    grid.className = 'overview-grid';

    DATA.designs.forEach((design) => {
      const inCompare = state.selectedDesigns.includes(design.id);
      const actions = [
        {
          label: inCompare ? 'In Compare' : '+ Compare',
          title: 'Add to Side-by-Side comparison',
          onClick: () => {
            if (!inCompare) {
              if (state.selectedDesigns.length >= 4) {
                state.selectedDesigns = [...state.selectedDesigns.slice(1), design.id];
              } else {
                state.selectedDesigns = [...state.selectedDesigns, design.id];
              }
            }
            state.mode = 'side-by-side';
            render();
          }
        }
      ];
      grid.appendChild(createScreenCard(area, design, state.theme, actions));
    });

    els.viewport.innerHTML = '';
    els.viewport.appendChild(grid);
  }

  function renderSpecial() {
    const slide = DATA.specialSlides.find((s) => s.id === state.specialId) || DATA.specialSlides[0];
    const stack = document.createElement('div');
    stack.className = 'special-stack';

    if (slide.type === 'constraint-studio') {
      slide.sections.forEach((sec) => {
        const box = document.createElement('section');
        box.className = 'special-section';
        box.innerHTML = `
          <div class="special-head">
            <div>
              <h2>${sec.title}</h2>
              <p>${sec.desc}</p>
            </div>
          </div>
        `;
        const pair = document.createElement('div');
        pair.className = 'special-pair';

        ['dark', 'light'].forEach((t) => {
          const src = `assets/appendix/cs-${sec.slug}_${t}.webp`;
          const card = document.createElement('article');
          card.className = 'screen-card';
          card.innerHTML = `
            <div class="screen-card-head">
              <div class="card-title-wrap">
                <span class="card-letter">F</span>
                <span class="card-name">${t.toUpperCase()}</span>
                <span class="card-sub">${sec.title}</span>
              </div>
              <div class="card-actions">
                <button class="card-btn">Zoom</button>
              </div>
            </div>
            <div class="screen-frame">
              <img src="${src}" alt="${sec.title} (${t})" loading="lazy" />
            </div>
          `;
          card.querySelector('.card-btn').addEventListener('click', () => {
            openCustomLightbox(src, `Constraint Studio · ${sec.title} (${t.toUpperCase()})`);
          });
          card.querySelector('.screen-frame').addEventListener('click', () => {
            openCustomLightbox(src, `Constraint Studio · ${sec.title} (${t.toUpperCase()})`);
          });
          pair.appendChild(card);
        });

        box.appendChild(pair);
        stack.appendChild(box);
      });
    } else if (slide.type === 'reference') {
      const box = document.createElement('section');
      box.className = 'special-section';
      const grid = document.createElement('div');
      grid.className = 'special-ref-grid';

      slide.items.forEach((item) => {
        const card = document.createElement('article');
        card.className = 'screen-card';
        card.innerHTML = `
          <div class="screen-card-head">
            <div class="card-title-wrap">
              <span class="card-letter">REF</span>
              <span class="card-name">${item.title}</span>
              <span class="card-sub">${item.desc}</span>
            </div>
            <div class="card-actions">
              <button class="card-btn">Zoom</button>
            </div>
          </div>
          <div class="screen-frame">
            <img src="${item.file}" alt="${item.title}" loading="lazy" />
          </div>
        `;
        card.querySelector('.card-btn').addEventListener('click', () => {
          openCustomLightbox(item.file, item.title);
        });
        card.querySelector('.screen-frame').addEventListener('click', () => {
          openCustomLightbox(item.file, item.title);
        });
        grid.appendChild(card);
      });

      box.appendChild(grid);
      stack.appendChild(box);
    }

    els.viewport.innerHTML = '';
    els.viewport.appendChild(stack);
  }

  function renderViewport() {
    if (state.mode === 'side-by-side') renderSideBySide();
    else if (state.mode === 'slider') renderSlider();
    else if (state.mode === 'overview') renderOverview();
    else if (state.mode === 'special') renderSpecial();
  }

  function render() {
    renderTopbar();
    renderSidebar();
    renderControlBar();
    renderViewport();
    syncHash();
  }

  // Lightbox
  function openAreaLightbox(designId) {
    state.lightbox = { type: 'area', designId, theme: state.theme };
    updateLightbox();
  }

  function openCustomLightbox(src, title) {
    state.lightbox = { type: 'custom', src, title };
    updateLightbox();
  }

  function updateLightbox() {
    if (!state.lightbox) {
      els.lightbox.classList.add('hidden');
      return;
    }
    els.lightbox.classList.remove('hidden');

    if (state.lightbox.type === 'area') {
      const area = getArea(state.areaSlug);
      const design = getDesign(state.lightbox.designId);
      const t = state.lightbox.theme;
      els.lightboxImg.src = getScreenPath(area, design.id, t);
      els.lightboxMeta.textContent = `${area.num} · ${area.title} — ${design.letter} / ${design.name} (${t.toUpperCase()})`;
      els.lightboxThemeBtn.classList.remove('hidden');
      els.lightboxThemeBtn.textContent = t === 'dark' ? 'Switch to Light' : 'Switch to Dark';
      els.lightboxPrevBtn.classList.remove('hidden');
      els.lightboxNextBtn.classList.remove('hidden');
    } else {
      els.lightboxImg.src = state.lightbox.src;
      els.lightboxMeta.textContent = state.lightbox.title;
      els.lightboxThemeBtn.classList.add('hidden');
      els.lightboxPrevBtn.classList.add('hidden');
      els.lightboxNextBtn.classList.add('hidden');
    }
  }

  function stepLightbox(delta) {
    if (!state.lightbox || state.lightbox.type !== 'area') return;
    const idx = DATA.designs.findIndex((d) => d.id === state.lightbox.designId);
    const next = (idx + delta + DATA.designs.length) % DATA.designs.length;
    state.lightbox.designId = DATA.designs[next].id;
    updateLightbox();
  }

  // Events
  els.modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mode = btn.dataset.mode;
      render();
    });
  });

  els.themeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.theme = btn.dataset.theme;
      render();
    });
  });

  els.sbsClearBtn.addEventListener('click', () => {
    state.selectedDesigns = ['a', 'f'];
    render();
  });

  els.sliderLeftSelect.addEventListener('change', (e) => {
    state.sliderLeft = e.target.value;
    render();
  });
  els.sliderRightSelect.addEventListener('change', (e) => {
    state.sliderRight = e.target.value;
    render();
  });
  els.sliderSwapBtn.addEventListener('click', () => {
    const tmp = state.sliderLeft;
    state.sliderLeft = state.sliderRight;
    state.sliderRight = tmp;
    render();
  });
  els.sliderThemeCompare.addEventListener('change', (e) => {
    state.sliderThemeCompare = e.target.checked;
    render();
  });

  els.copyLinkBtn.addEventListener('click', () => {
    syncHash();
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    els.toast.classList.remove('hidden');
    setTimeout(() => els.toast.classList.add('hidden'), 2000);
  });

  els.lightboxCloseBtn.addEventListener('click', () => {
    state.lightbox = null;
    updateLightbox();
  });
  els.lightbox.addEventListener('click', (e) => {
    if (e.target === els.lightbox || e.target.id === 'lightbox-body') {
      state.lightbox = null;
      updateLightbox();
    }
  });
  els.lightboxThemeBtn.addEventListener('click', () => {
    if (!state.lightbox || state.lightbox.type !== 'area') return;
    state.lightbox.theme = state.lightbox.theme === 'dark' ? 'light' : 'dark';
    updateLightbox();
  });
  els.lightboxPrevBtn.addEventListener('click', () => stepLightbox(-1));
  els.lightboxNextBtn.addEventListener('click', () => stepLightbox(1));

  document.addEventListener('keydown', (e) => {
    if (!state.lightbox) return;
    if (e.key === 'Escape') {
      state.lightbox = null;
      updateLightbox();
    } else if (e.key === 'ArrowLeft') {
      stepLightbox(-1);
    } else if (e.key === 'ArrowRight') {
      stepLightbox(1);
    }
  });

  // Init
  populateSelects();
  parseHash();
  render();
})();
