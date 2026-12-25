/* app.js — UI 协调主入口 */
(function () {

  /* ═══════════════════════════════════════════════════════
     State
  ═══════════════════════════════════════════════════════ */
  let _data = null;
  let _currentSlot = 'head';
  let _pendingSteps = [];
  let _lastGachaResult = null;

  /* ═══════════════════════════════════════════════════════
     Init
  ═══════════════════════════════════════════════════════ */
  document.addEventListener('DOMContentLoaded', function () {
    _data = Storage.load();

    // Start character animation (mobile canvas + desktop sidebar canvas)
    const charCanvas = el('char-canvas');
    const wardrobeCanvas = el('wardrobe-canvas');
    const desktopCanvas = el('d-char-canvas');
    Character.startLoop(charCanvas, wardrobeCanvas, () => _data.character.equipped, desktopCanvas);

    // Init gacha globe
    Character.initGachaCanvas(el('gacha-canvas'));

    // Init result canvas (static)
    const resultCanvas = el('result-canvas');
    if (resultCanvas) {
      resultCanvas.width = 64;
      resultCanvas.height = 96;
    }

    bindEvents();
    render();
  });

  /* ═══════════════════════════════════════════════════════
     Event Binding
  ═══════════════════════════════════════════════════════ */
  function bindEvents() {

    // ── Navigation (bottom nav + desktop sidebar nav) ──
    document.querySelectorAll('.nav-btn, .sidebar-nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const view = btn.dataset.view;
        if (view) switchView(view);
      });
    });

    // ── Desktop sidebar settings button ───────────────
    const dSettings = el('d-btn-settings');
    if (dSettings) {
      dSettings.addEventListener('click', () => {
        el('settings-name').value = _data.character.name;
        show('settings-modal');
      });
    }

    // ── Back buttons ───────────────────────────────────
    document.querySelectorAll('[data-back]').forEach(btn => {
      btn.addEventListener('click', () => switchView(btn.dataset.back));
    });

    // ── Settings ───────────────────────────────────────
    el('btn-settings').addEventListener('click', () => {
      el('settings-name').value = _data.character.name;
      show('settings-modal');
    });
    el('btn-close-settings').addEventListener('click', () => hide('settings-modal'));
    el('btn-save-name').addEventListener('click', () => {
      const name = el('settings-name').value.trim();
      if (name) {
        _data.character.name = name;
        Storage.save(_data);
        renderCharMeta();
        hide('settings-modal');
      }
    });
    el('btn-reset').addEventListener('click', () => {
      showConfirm(
        '清空存档',
        '确定要清空所有存档吗？此操作不可撤销。',
        () => {
          _data = Storage.reset();
          Character.initGachaCanvas(el('gacha-canvas'));
          render();
          hide('settings-modal');
        }
      );
    });

    // ── Level-up modal ─────────────────────────────────
    el('btn-close-levelup').addEventListener('click', () => hide('levelup-modal'));

    // ── Confirm modal ──────────────────────────────────
    el('btn-confirm-no').addEventListener('click', () => hide('confirm-modal'));

    // ── Add task view ──────────────────────────────────
    el('btn-toggle-key').addEventListener('click', () => {
      const input = el('apikey-input');
      input.type = input.type === 'password' ? 'text' : 'password';
    });

    el('apikey-input').addEventListener('change', () => {
      _data.apiKey = el('apikey-input').value.trim();
      Storage.save(_data);
    });

    el('btn-breakdown').addEventListener('click', handleBreakdown);

    el('btn-confirm-task').addEventListener('click', handleConfirmTask);

    // ── Main task view ─────────────────────────────────
    el('btn-clear-task').addEventListener('click', () => {
      showConfirm('放弃任务', '确定要放弃当前任务吗？', () => {
        Tasks.clearActiveTask(_data);
        Storage.save(_data);
        renderTaskPanel();
      });
    });

    // ── Wardrobe ───────────────────────────────────────
    el('slot-tabs').addEventListener('click', e => {
      const tab = e.target.closest('.slot-tab');
      if (!tab) return;
      _currentSlot = tab.dataset.slot;
      document.querySelectorAll('.slot-tab').forEach(t => t.classList.toggle('active', t === tab));
      renderItemsGrid();
    });

    // ── Gacha ──────────────────────────────────────────
    el('btn-gacha').addEventListener('click', handleGacha);
    el('btn-equip-result').addEventListener('click', handleEquipResult);
    el('btn-close-result').addEventListener('click', () => {
      hide('gacha-result');
      _lastGachaResult = null;
    });
  }

  /* ═══════════════════════════════════════════════════════
     View Switching
  ═══════════════════════════════════════════════════════ */
  function switchView(viewId) {
    document.querySelectorAll('.view').forEach(v => {
      v.classList.toggle('active', v.id === 'view-' + viewId);
      v.classList.toggle('hidden', v.id !== 'view-' + viewId);
    });
    // Sync active state on both nav sets
    document.querySelectorAll('.nav-btn, .sidebar-nav-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === viewId);
    });

    if (viewId === 'main') {
      renderTaskPanel();
      renderCharMeta();
    }
    if (viewId === 'add') {
      el('apikey-input').value = _data.apiKey || '';
      resetAddView();
    }
    if (viewId === 'wardrobe') {
      renderItemsGrid();
    }
    if (viewId === 'gacha') {
      el('gacha-tickets').textContent = _data.character.tickets;
      hide('gacha-result');
    }
  }

  function resetAddView() {
    el('task-input').value = '';
    hide('loading-msg');
    hide('error-msg');
    hide('steps-preview');
    el('breakdown-label').textContent = '拆解它！';
    el('btn-breakdown').disabled = false;
    _pendingSteps = [];
  }

  /* ═══════════════════════════════════════════════════════
     Render
  ═══════════════════════════════════════════════════════ */
  function render() {
    renderCharMeta();
    renderTaskPanel();
  }

  function renderCharMeta() {
    const c = _data.character;
    const xpPct = Rewards.xpPercent(_data) + '%';
    const xpText = c.xp + ' / ' + c.xpToNext;
    // Mobile elements
    setText('char-name', c.name);
    setText('char-level', c.level);
    setStyle('xp-fill', 'width', xpPct);
    setText('xp-label', xpText);
    setText('tickets-display', c.tickets);
    // Desktop sidebar elements
    setText('d-char-name', c.name);
    setText('d-char-level', c.level);
    setStyle('d-xp-fill', 'width', xpPct);
    setText('d-xp-label', xpText);
    setText('d-tickets-display', c.tickets);
    // Wardrobe
    setText('wardrobe-char-name', c.name);
  }

  function setText(id, val) {
    const e = el(id); if (e) e.textContent = val;
  }
  function setStyle(id, prop, val) {
    const e = el(id); if (e) e.style[prop] = val;
  }

  function renderTaskPanel() {
    const task = Tasks.getActiveTask(_data);
    if (!task) {
      show('no-task');
      hide('task-active');
      return;
    }
    hide('no-task');
    show('task-active');
    el('task-title-text').textContent = task.title;

    const { done, total } = Tasks.getProgress(task);
    el('task-progress-fill').style.width = total ? Math.round(done / total * 100) + '%' : '0%';
    el('task-progress-label').textContent = done + '/' + total;

    const ul = el('steps-ul');
    ul.innerHTML = '';
    task.steps.forEach(step => {
      const li = document.createElement('li');
      li.className = 'step-item' + (step.completed ? ' done' : '');
      li.dataset.stepId = step.id;
      li.dataset.taskId = task.id;

      const text = document.createElement('span');
      text.className = 'step-text';
      text.textContent = step.text;

      const right = document.createElement('div');
      right.className = 'step-right';

      const badge = document.createElement('span');
      badge.className = 'step-badge badge-' + step.difficulty;
      badge.textContent = diffLabel(step.difficulty);
      right.appendChild(badge);

      if (step.optional) {
        const opt = document.createElement('span');
        opt.className = 'step-badge badge-opt';
        opt.textContent = '选';
        right.appendChild(opt);
      }

      if (!step.completed) {
        const doneBtn = document.createElement('button');
        doneBtn.className = 'step-done-btn';
        doneBtn.textContent = '完成';
        doneBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          handleStepClick(task.id, step.id);
        });
        right.appendChild(doneBtn);
      } else {
        const checkEl = document.createElement('span');
        checkEl.className = 'step-done-check';
        checkEl.textContent = '✓';
        right.appendChild(checkEl);
      }

      li.appendChild(text);
      li.appendChild(right);
      ul.appendChild(li);
    });
  }

  function renderItemsGrid() {
    const grid = el('items-grid');
    grid.innerHTML = '';

    const slot = _currentSlot;
    const owned = _data.character.owned[slot] || [];
    const equipped = _data.character.equipped[slot];

    // "无" option
    if (slot !== 'top' && slot !== 'bottom') {
      const card = makeItemCard(slot, null, equipped);
      grid.appendChild(card);
    }

    // Owned items
    const allItems = Character.getAllInSlot(slot);
    const ownedItems = allItems.filter(item => owned.includes(item.id) || item.isDefault);

    ownedItems.forEach(item => {
      const card = makeItemCard(slot, item.id, equipped, item);
      grid.appendChild(card);
    });

    if (ownedItems.length === 0 && slot === 'head' || slot === 'back') {
      const empty = document.createElement('div');
      empty.className = 'item-none';
      empty.style.gridColumn = '1 / -1';
      empty.textContent = '还没有装备，去扭蛋！';
      grid.appendChild(empty);
    }
  }

  function makeItemCard(slot, itemId, equipped, info) {
    const card = document.createElement('div');
    const isNone = itemId === null;
    const isEquipped = equipped === itemId;

    if (isNone) {
      card.className = 'item-card rarity-common' + (isEquipped ? ' equipped' : '');
      card.innerHTML = '<div class="item-none" style="padding:8px 0">（无）</div><div class="item-rarity-dot"></div>';
    } else {
      const rarity = info ? info.rarity : 'common';
      card.className = 'item-card rarity-' + rarity + (isEquipped ? ' equipped' : '');

      const preview = document.createElement('canvas');
      preview.className = 'item-preview-canvas';
      preview.width = 48;
      preview.height = 72;
      preview.style.width = '60px';
      preview.style.height = '90px';
      Character.drawItemPreview(preview, slot, itemId);

      const nameEl = document.createElement('div');
      nameEl.className = 'item-name';
      nameEl.textContent = info ? info.name : itemId;

      const dot = document.createElement('div');
      dot.className = 'item-rarity-dot';

      card.appendChild(preview);
      card.appendChild(nameEl);
      card.appendChild(dot);

      if (isEquipped) {
        const badge = document.createElement('div');
        badge.className = 'item-equip-badge';
        badge.textContent = '▶';
        card.appendChild(badge);
      }
    }

    card.addEventListener('click', () => {
      _data.character.equipped[slot] = itemId;
      Storage.save(_data);
      renderItemsGrid();
    });

    return card;
  }

  /* ═══════════════════════════════════════════════════════
     Task Breakdown (Add view)
  ═══════════════════════════════════════════════════════ */
  async function handleBreakdown() {
    const taskText = el('task-input').value.trim();
    const apiKey = el('apikey-input').value.trim();

    if (!taskText) {
      showError('请先描述你在拖延什么');
      return;
    }

    _data.apiKey = apiKey;
    Storage.save(_data);

    el('btn-breakdown').disabled = true;
    el('breakdown-label').textContent = '拆解中…';
    show('loading-msg');
    hide('error-msg');
    hide('steps-preview');

    try {
      const steps = await API.breakdownTask(taskText, apiKey);
      _pendingSteps = steps;
      renderStepsPreview(steps);
      show('steps-preview');
    } catch (err) {
      showError(err.message || '拆解失败，请重试');
    } finally {
      hide('loading-msg');
      el('btn-breakdown').disabled = false;
      el('breakdown-label').textContent = '重新拆解';
    }
  }

  function renderStepsPreview(steps) {
    const ul = el('preview-ul');
    ul.innerHTML = '';
    steps.forEach((step, i) => {
      const li = document.createElement('li');
      li.className = 'preview-item';

      const text = document.createElement('span');
      text.className = 'preview-item-text';
      text.textContent = (i + 1) + '. ' + step.text;

      const select = document.createElement('select');
      select.className = 'difficulty-select';
      ['easy', 'medium', 'hard'].forEach(d => {
        const opt = document.createElement('option');
        opt.value = d;
        opt.textContent = diffLabel(d);
        if (d === step.difficulty) opt.selected = true;
        select.appendChild(opt);
      });
      select.addEventListener('change', () => {
        _pendingSteps[i].difficulty = select.value;
      });

      li.appendChild(text);
      li.appendChild(select);
      ul.appendChild(li);
    });
  }

  function handleConfirmTask() {
    const title = el('task-input').value.trim();
    if (!title || _pendingSteps.length === 0) return;

    const task = Tasks.addTask(_data, title, _pendingSteps);
    Storage.save(_data);
    _pendingSteps = [];
    renderTaskPanel();
    switchView('main');
  }

  /* ═══════════════════════════════════════════════════════
     Step Complete
  ═══════════════════════════════════════════════════════ */
  function handleStepClick(taskId, stepId) {
    const task = _data.tasks.find(t => t.id === taskId);
    const step = task && task.steps.find(s => s.id === stepId);
    if (!step || step.completed) return;

    const result = Tasks.completeStep(_data, taskId, stepId);
    if (!result) return;

    const drop = Rewards.rollDrop(step.difficulty);
    const applyResult = Rewards.applyDrop(_data, drop);
    Storage.save(_data);

    // Trigger celebration
    Character.triggerCelebrate();

    // Show reward toast
    showRewardToast(drop);

    // Show level-up modal if leveled
    if (applyResult.leveled) {
      setTimeout(() => showLevelUp(applyResult.oldLevel, applyResult.newLevel), 800);
    }

    renderCharMeta();
    renderTaskPanel();
  }

  function showRewardToast(drop) {
    let msg = '';
    if (drop.type === 'xp') {
      msg = '+' + drop.amount + ' XP ！';
    } else if (drop.type === 'ticket') {
      msg = '🎫 扭蛋券 ×1 ！';
    } else if (drop.type === 'easter') {
      msg = drop.msg;
    }

    const toast = el('reward-toast');
    const inner = el('reward-toast-inner');
    inner.textContent = msg;
    toast.classList.remove('hidden');
    // Re-trigger animation
    inner.style.animation = 'none';
    inner.offsetHeight; // reflow
    inner.style.animation = '';

    setTimeout(() => toast.classList.add('hidden'), 2600);
  }

  function showLevelUp(oldLevel, newLevel) {
    el('levelup-info').textContent = 'Lv.' + oldLevel + ' → Lv.' + newLevel;
    show('levelup-modal');
  }

  /* ═══════════════════════════════════════════════════════
     Gacha
  ═══════════════════════════════════════════════════════ */
  function handleGacha() {
    if (_data.character.tickets <= 0) {
      showError('没有扭蛋券了，完成任务步骤来获取！');
      return;
    }

    el('btn-gacha').disabled = true;
    hide('gacha-result');

    Character.spinGacha(() => {
      const result = Character.rollGacha();
      _lastGachaResult = result;

      const applyResult = Rewards.applyGachaResult(_data, result);
      Storage.save(_data);

      // Update ticket displays
      el('gacha-tickets').textContent = _data.character.tickets;
      renderCharMeta();

      // Draw result
      const resultCanvas = el('result-canvas');
      const ctx = resultCanvas.getContext('2d');
      const tempEquipped = { head: null, top: 'white_tshirt', bottom: 'shorts', back: null };
      tempEquipped[result.slot] = result.id;
      Character.fullDraw(ctx, tempEquipped, 0, null);

      const info = Character.getCosmeticInfo(result.slot, result.id);
      const rarityColor = Character.RARITY_COLORS[result.rarity];
      const rarityName = Character.RARITY_NAMES[result.rarity];

      const rarityEl = el('result-rarity-text');
      rarityEl.textContent = '【' + rarityName + '】';
      rarityEl.style.color = rarityColor;

      el('result-name-text').textContent = info ? info.name : result.id;

      // Glow
      const glow = el('result-glow');
      glow.style.background = rarityColor;
      glow.style.animation = 'none';
      glow.offsetHeight;
      glow.style.animation = '';

      // Show result
      show('gacha-result');

      if (applyResult.alreadyOwned) {
        el('btn-equip-result').textContent = '已拥有';
        el('btn-equip-result').disabled = true;
      } else {
        el('btn-equip-result').textContent = '立刻装备';
        el('btn-equip-result').disabled = false;
      }

      el('btn-gacha').disabled = false;
    });
  }

  function handleEquipResult() {
    if (!_lastGachaResult) return;
    const { id, slot } = _lastGachaResult;
    _data.character.equipped[slot] = id;
    Storage.save(_data);
    el('btn-equip-result').textContent = '已装备 ✓';
    el('btn-equip-result').disabled = true;
    renderItemsGrid();
  }

  /* ═══════════════════════════════════════════════════════
     Utilities
  ═══════════════════════════════════════════════════════ */
  function el(id) { return document.getElementById(id); }

  function show(id) {
    const e = el(id);
    if (e) { e.classList.remove('hidden'); }
  }

  function hide(id) {
    const e = el(id);
    if (e) { e.classList.add('hidden'); }
  }

  function showError(msg) {
    const e = el('error-msg');
    if (e) {
      e.textContent = msg;
      e.classList.remove('hidden');
    }
  }

  function diffLabel(d) {
    return { easy: '简单', medium: '中等', hard: '困难' }[d] || d;
  }

  let _confirmCallback = null;
  function showConfirm(title, msg, onConfirm) {
    el('confirm-title').textContent = title;
    el('confirm-msg').textContent = msg;
    _confirmCallback = onConfirm;
    show('confirm-modal');

    el('btn-confirm-yes').onclick = () => {
      hide('confirm-modal');
      if (_confirmCallback) _confirmCallback();
      _confirmCallback = null;
    };
  }
})();
