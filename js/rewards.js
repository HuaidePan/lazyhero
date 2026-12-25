/* rewards.js — XP、升级、掉落、扭蛋 */
(function () {

  const XP_GAIN = {
    easy:   { base: 10, spread: 5 },
    medium: { base: 20, spread: 8 },
    hard:   { base: 40, spread: 15 },
  };

  const EASTER_EGGS = [
    '你居然做到了，历史性的一步',
    '这一步小到可笑，你还是做到了',
    '连这都能拖延，你真的很厉害',
    '恭喜完成了这个荒谬的小步骤',
    '勇者迈出了令人发指的微小一步',
    '这一步连懒狗都能做到，但你做了',
    '也许你没那么懒，只是效率另辟蹊径',
    '勇者战胜了……这个？',
  ];

  function rollDrop(difficulty) {
    const r = Math.random();
    if (r < 0.70) {
      return { type: 'xp', amount: calcXP(difficulty) };
    } else if (r < 0.90) {
      return { type: 'ticket', amount: 1 };
    } else {
      return { type: 'easter', msg: randomEgg() };
    }
  }

  function calcXP(difficulty) {
    const cfg = XP_GAIN[difficulty] || XP_GAIN.easy;
    return cfg.base + Math.floor((Math.random() * 2 - 1) * cfg.spread);
  }

  function randomEgg() {
    return EASTER_EGGS[Math.floor(Math.random() * EASTER_EGGS.length)];
  }

  function applyDrop(data, drop) {
    const result = { leveled: false, oldLevel: data.character.level };

    if (drop.type === 'xp') {
      data.character.xp += drop.amount;
      const levelResult = checkLevelUp(data);
      result.leveled = levelResult.leveled;
      result.newLevel = data.character.level;
    } else if (drop.type === 'ticket') {
      data.character.tickets += drop.amount;
    }

    return result;
  }

  function checkLevelUp(data) {
    let leveled = false;
    while (data.character.xp >= data.character.xpToNext) {
      data.character.xp -= data.character.xpToNext;
      data.character.level++;
      data.character.xpToNext = Math.floor(100 * Math.pow(data.character.level, 1.4));
      data.character.tickets += 1;   // level-up bonus
      leveled = true;
    }
    return { leveled };
  }

  function applyGachaResult(data, result) {
    const { id, slot } = result;
    if (!data.character.owned[slot]) data.character.owned[slot] = [];
    const alreadyOwned = data.character.owned[slot].includes(id);
    if (!alreadyOwned) {
      data.character.owned[slot].push(id);
    }
    data.character.tickets = Math.max(0, data.character.tickets - 1);
    return { alreadyOwned };
  }

  function xpPercent(data) {
    const xp = data.character.xp;
    const next = data.character.xpToNext;
    return Math.min(100, Math.round((xp / next) * 100));
  }

  window.Rewards = {
    rollDrop,
    applyDrop,
    applyGachaResult,
    xpPercent,
  };
})();
