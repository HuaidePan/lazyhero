/* character.js — Canvas 角色绘制、装扮目录、动画 */
/* Canvas logical size: 64×96  (CSS scaled 2× → 128×192 on mobile) */
(function () {

  /* ── 基础颜色 ────────────────────────────────────────── */
  const C = {
    skin:   '#FFCBA4',
    skinD:  '#E8A070',
    hair:   '#4A3728',
    hairH:  '#6a5040',
    eye:    '#222244',
    iris:   '#3355bb',
    shoe:   '#2a2a2a',
    shoeH:  '#484848',
    white:  '#F4F4F4',
  };

  /* ══════════════════════════════════════════════════════
     CHARACTER BODY  (new proportions)

     Canvas 64×96 — anchor points:
       Head skin : x=23-40  y=6-23   (18×18)
       Neck      : x=29-35  y=23-28  (6×5)
       Body/torso: x=24-40  y=28-43  (16×15) ← covered by top cosmetic
       L arm     : x=13-24  y=28-41  (11×13)
       R arm     : x=40-51  y=28-41  (11×13)
       L hand    : x=12-24  y=41-47  (12×6)
       R hand    : x=40-52  y=41-47  (12×6)
       L leg     : x=25-32  y=43-59  (7×16)
       R leg     : x=33-40  y=43-59  (7×16)
       L shoe    : x=21-34  y=59-64  (13×5)
       R shoe    : x=30-43  y=59-64  (13×5)
  ══════════════════════════════════════════════════════ */

  function drawBody(ctx, yOff, opts) {
    const y   = Math.round(yOff || 0);
    const exp = (opts && opts.expression) || 'normal';

    /* --- hair (back layer) --- */
    ctx.fillStyle = C.hair;
    ctx.fillRect(22, 2+y, 20, 14);   // back mass

    /* --- face skin --- */
    ctx.fillStyle = C.skin;
    ctx.fillRect(23, 6+y, 18, 18);   // face (18×18)

    /* --- hair (front/top covers face top) --- */
    ctx.fillStyle = C.hair;
    ctx.fillRect(22, 2+y, 20, 7);    // crown
    ctx.fillRect(22, 6+y, 3, 14);    // left side
    ctx.fillRect(39, 6+y, 3, 14);    // right side
    ctx.fillStyle = C.hairH;
    ctx.fillRect(24, 3+y, 16, 3);    // shine stripe

    /* --- ears --- */
    ctx.fillStyle = C.skinD;
    ctx.fillRect(20, 12+y, 4, 7);
    ctx.fillRect(40, 12+y, 4, 7);
    ctx.fillStyle = '#e08858';
    ctx.fillRect(21, 13+y, 2, 5);
    ctx.fillRect(41, 13+y, 2, 5);

    /* --- left eye: lash(4×1) + body(4×3), shine top-left --- */
    ctx.fillStyle = C.eye;
    ctx.fillRect(26, 11+y, 4, 1);    // lash row
    ctx.fillRect(26, 12+y, 4, 3);    // eye body (dark)
    ctx.fillStyle = C.iris;
    ctx.fillRect(27, 13+y, 2, 1);    // iris tint center-bottom
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(26, 12+y, 1, 1);    // shine top-left

    if (exp === 'yawn') {
      ctx.fillStyle = C.skin;
      ctx.fillRect(26, 12+y, 4, 2);  // cover top → droopy
      ctx.fillStyle = C.eye;
      ctx.fillRect(26, 14+y, 4, 1);  // bottom lid stays
    }

    /* --- right eye: mirror of left (shine top-right) --- */
    ctx.fillStyle = C.eye;
    ctx.fillRect(34, 11+y, 4, 1);
    ctx.fillRect(34, 12+y, 4, 3);
    ctx.fillStyle = C.iris;
    ctx.fillRect(35, 13+y, 2, 1);    // iris tint center-bottom
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(37, 12+y, 1, 1);    // shine top-right (mirrored)

    if (exp === 'yawn') {
      ctx.fillStyle = C.skin;
      ctx.fillRect(34, 12+y, 4, 2);
      ctx.fillStyle = C.eye;
      ctx.fillRect(34, 14+y, 4, 1);
    }

    /* --- tiny nose --- */
    ctx.fillStyle = C.skinD;
    ctx.fillRect(31, 19+y, 2, 1);

    /* --- blush --- */
    ctx.fillStyle = '#ffaaaa';
    ctx.fillRect(23, 19+y, 4, 2);
    ctx.fillRect(37, 19+y, 4, 2);

    /* --- mouth --- */
    if (exp === 'yawn') {
      ctx.fillStyle = '#993333';
      ctx.fillRect(27, 21+y, 10, 5);
      ctx.fillStyle = '#cc5555';
      ctx.fillRect(28, 22+y, 8, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(28, 22+y, 8, 1);  // teeth
    } else if (exp === 'celebrate') {
      ctx.fillStyle = '#993333';
      ctx.fillRect(27, 21+y, 10, 3);
      ctx.fillStyle = '#ee5555';
      ctx.fillRect(28, 22+y, 8, 1);
    } else {
      // small pixel smile
      ctx.fillStyle = '#883333';
      ctx.fillRect(29, 22+y, 6, 1);
      ctx.fillRect(29, 21+y, 1, 1);
      ctx.fillRect(34, 21+y, 1, 1);
    }

    /* --- neck --- */
    ctx.fillStyle = C.skin;
    ctx.fillRect(29, 24+y, 6, 5);

    /* --- arms (skin base, covered by top cosmetic sleeves) --- */
    ctx.fillStyle = C.skin;
    ctx.fillRect(19, 28+y, 5, 14);   // left arm
    ctx.fillRect(40, 28+y, 5, 14);   // right arm
    ctx.fillStyle = C.skinD;
    ctx.fillRect(19, 40+y, 5, 2);
    ctx.fillRect(40, 40+y, 5, 2);

    /* --- hands --- */
    ctx.fillStyle = C.skin;
    ctx.fillRect(18, 41+y, 6, 6);    // left hand
    ctx.fillRect(40, 41+y, 6, 6);    // right hand
    ctx.fillStyle = C.skinD;
    ctx.fillRect(18, 46+y, 6, 1);
    ctx.fillRect(40, 46+y, 6, 1);

    /* --- legs (skin, covered by bottom cosmetic) --- */
    ctx.fillStyle = C.skin;
    ctx.fillRect(25, 43+y, 7, 16);   // left leg
    ctx.fillRect(33, 43+y, 7, 16);   // right leg  (1-px gap at x=32)
    ctx.fillStyle = C.skinD;
    ctx.fillRect(25, 56+y, 7, 3);
    ctx.fillRect(33, 56+y, 7, 3);

    /* --- shoes --- */
    ctx.fillStyle = C.shoe;
    ctx.fillRect(21, 59+y, 13, 5);
    ctx.fillRect(30, 59+y, 13, 5);
    ctx.fillStyle = C.shoeH;
    ctx.fillRect(21, 59+y, 13, 2);
    ctx.fillRect(30, 59+y, 13, 2);
    ctx.fillStyle = '#111111';
    ctx.fillRect(21, 63+y, 13, 1);
    ctx.fillRect(30, 63+y, 13, 1);
  }

  /* ══════════════════════════════════════════════════════
     COSMETICS
     All coordinates reference the body anchor points above.
  ══════════════════════════════════════════════════════ */
  const COSMETICS = {

    /* ── HEAD ─────────────────────────────────────────── */
    head: {
      baseball_cap: {
        name: '棒球帽', rarity: 'common', slot: 'head',
        draw(ctx, y) {
          ctx.fillStyle = '#555555';
          ctx.fillRect(22, 3+y, 20, 3);    // brim
          ctx.fillStyle = '#444444';
          ctx.fillRect(23, -3+y, 18, 7);   // cap body
          ctx.fillStyle = '#666666';
          ctx.fillRect(24, -2+y, 16, 2);   // highlight
          ctx.fillStyle = '#333333';
          ctx.fillRect(30, -4+y, 4, 2);    // top button
        }
      },
      cat_ears: {
        name: '猫耳', rarity: 'rare', slot: 'head',
        draw(ctx, y) {
          ctx.fillStyle = C.hair;
          ctx.fillRect(23, -4+y, 6, 5); ctx.fillRect(24, -8+y, 4, 5);
          ctx.fillStyle = '#ffaabb';
          ctx.fillRect(24, -6+y, 3, 6);
          ctx.fillStyle = C.hair;
          ctx.fillRect(35, -4+y, 6, 5); ctx.fillRect(36, -8+y, 4, 5);
          ctx.fillStyle = '#ffaabb';
          ctx.fillRect(36, -6+y, 3, 6);
        }
      },
      bunny_ears: {
        name: '兔耳', rarity: 'rare', slot: 'head',
        draw(ctx, y) {
          ctx.fillStyle = '#f0f0f0';
          ctx.fillRect(26, -18+y, 5, 20);
          ctx.fillStyle = '#ffb8cc';
          ctx.fillRect(27, -16+y, 3, 16);
          ctx.fillStyle = '#f0f0f0';
          ctx.fillRect(33, -18+y, 5, 20);
          ctx.fillStyle = '#ffb8cc';
          ctx.fillRect(34, -16+y, 3, 16);
        }
      },
      wizard_hat: {
        name: '巫师帽', rarity: 'epic', slot: 'head',
        draw(ctx, y) {
          ctx.fillStyle = '#2d1b6b';
          ctx.fillRect(20, 4+y, 24, 3);    // brim
          ctx.fillStyle = '#3d2b8b';
          ctx.fillRect(24, -1+y, 16, 6);
          ctx.fillRect(26, -7+y, 12, 7);
          ctx.fillRect(28, -13+y, 8, 7);
          ctx.fillRect(30, -17+y, 4, 5);
          ctx.fillStyle = '#ffd700';
          ctx.fillRect(30, 0+y, 4, 3);     // star
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(31, 0+y, 2, 2);
        }
      },
      crown: {
        name: '皇冠', rarity: 'epic', slot: 'head',
        draw(ctx, y) {
          ctx.fillStyle = '#c8921a';
          ctx.fillRect(23, 4+y, 18, 5);
          ctx.fillRect(23, -1+y, 4, 6);
          ctx.fillRect(30, -4+y, 4, 9);
          ctx.fillRect(37, -1+y, 4, 6);
          ctx.fillStyle = '#e0a820';
          ctx.fillRect(23, 5+y, 18, 2);
          ctx.fillStyle = '#e04040';
          ctx.fillRect(24, 0+y, 2, 2);
          ctx.fillStyle = '#4488ff';
          ctx.fillRect(31, -2+y, 2, 2);
          ctx.fillStyle = '#44cc44';
          ctx.fillRect(38, 0+y, 2, 2);
        }
      },
      halo: {
        name: '光环', rarity: 'legendary', slot: 'head',
        draw(ctx, y) {
          ctx.fillStyle = '#ffd700';
          ctx.fillRect(27, -10+y, 10, 2);
          ctx.fillRect(25, -9+y, 2, 2); ctx.fillRect(37, -9+y, 2, 2);
          ctx.fillRect(24, -8+y, 2, 3); ctx.fillRect(38, -8+y, 2, 3);
          ctx.fillRect(25, -6+y, 2, 2); ctx.fillRect(37, -6+y, 2, 2);
          ctx.fillRect(27, -5+y, 4, 2); ctx.fillRect(33, -5+y, 4, 2);
          ctx.fillStyle = '#ffe06640';
          ctx.fillRect(22, -12+y, 20, 10);
        }
      },
    },

    /* ── TOP ──────────────────────────────────────────── */
    top: {
      white_tshirt: {
        name: '白T', rarity: 'common', slot: 'top', isDefault: true,
        draw(ctx, y) {
          ctx.fillStyle = '#eeeeee';
          ctx.fillRect(24, 28+y, 16, 15);   // torso
          ctx.fillRect(19, 28+y, 5, 14);    // L sleeve
          ctx.fillRect(40, 28+y, 5, 14);    // R sleeve
          ctx.fillStyle = '#dddddd';
          ctx.fillRect(29, 28+y, 6, 5);     // collar
          ctx.fillRect(24, 28+y, 2, 15);    // L shadow
          ctx.fillRect(38, 28+y, 2, 15);    // R shadow
          ctx.fillRect(19, 40+y, 5, 2);     // L cuff
          ctx.fillRect(40, 40+y, 5, 2);     // R cuff
        }
      },
      stripe_shirt: {
        name: '条纹衫', rarity: 'common', slot: 'top',
        draw(ctx, y) {
          ctx.fillStyle = '#f4f4f4';
          ctx.fillRect(24, 28+y, 16, 15);
          ctx.fillRect(19, 28+y, 5, 14);
          ctx.fillRect(40, 28+y, 5, 14);
          ctx.fillStyle = '#1a3a7a';
          ctx.fillRect(19, 32+y, 26, 3);
          ctx.fillRect(19, 38+y, 26, 3);
          ctx.fillStyle = '#dddddd';
          ctx.fillRect(29, 28+y, 6, 5);
          ctx.fillRect(19, 40+y, 5, 2);
          ctx.fillRect(40, 40+y, 5, 2);
        }
      },
      hoodie: {
        name: '连帽衫', rarity: 'rare', slot: 'top',
        draw(ctx, y) {
          ctx.fillStyle = '#3a5a9a';
          ctx.fillRect(24, 28+y, 16, 15);
          ctx.fillRect(19, 28+y, 5, 14);
          ctx.fillRect(40, 28+y, 5, 14);
          ctx.fillRect(21, 18+y, 22, 12);   // hood (behind head)
          ctx.fillStyle = '#2a4a8a';
          ctx.fillRect(27, 36+y, 10, 7);
          ctx.fillRect(31, 36+y, 2, 7);
          ctx.fillStyle = '#4a6aaa';
          ctx.fillRect(29, 28+y, 6, 4);
          ctx.fillRect(19, 40+y, 5, 2);
          ctx.fillRect(40, 40+y, 5, 2);
        }
      },
      suit: {
        name: '西装', rarity: 'rare', slot: 'top',
        draw(ctx, y) {
          ctx.fillStyle = '#2c2c3e';
          ctx.fillRect(24, 28+y, 16, 15);
          ctx.fillRect(19, 28+y, 5, 14);
          ctx.fillRect(40, 28+y, 5, 14);
          ctx.fillStyle = '#f0f0f0';
          ctx.fillRect(30, 28+y, 4, 15);
          ctx.fillStyle = '#3c3c50';
          ctx.fillRect(24, 28+y, 8, 13);
          ctx.fillRect(32, 28+y, 8, 13);
          ctx.fillStyle = '#f0f0f0';
          ctx.fillRect(29, 28+y, 6, 6);
          ctx.fillStyle = '#cc2222';
          ctx.fillRect(31, 30+y, 2, 10);
          ctx.fillRect(30, 34+y, 4, 4);
          ctx.fillStyle = '#111122';
          ctx.fillRect(19, 40+y, 5, 2);
          ctx.fillRect(40, 40+y, 5, 2);
        }
      },
      armor: {
        name: '铠甲', rarity: 'epic', slot: 'top',
        draw(ctx, y) {
          ctx.fillStyle = '#607080';
          ctx.fillRect(24, 28+y, 16, 15);
          ctx.fillRect(19, 28+y, 5, 14);
          ctx.fillRect(40, 28+y, 5, 14);
          ctx.fillStyle = '#90aabb';
          ctx.fillRect(25, 29+y, 14, 3);
          ctx.fillRect(25, 34+y, 14, 3);
          ctx.fillRect(25, 39+y, 14, 3);
          ctx.fillStyle = '#506070';
          ctx.fillRect(31, 28+y, 2, 15);
          // shoulder guards (narrowed)
          ctx.fillStyle = '#a0c0d0';
          ctx.fillRect(16, 27+y, 8, 8);
          ctx.fillRect(40, 27+y, 8, 8);
          ctx.fillStyle = '#607080';
          ctx.fillRect(19, 35+y, 5, 7);
          ctx.fillRect(40, 35+y, 5, 7);
        }
      },
      robe: {
        name: '法师袍', rarity: 'epic', slot: 'top',
        draw(ctx, y) {
          ctx.fillStyle = '#4a1a7a';
          ctx.fillRect(24, 28+y, 16, 15);
          ctx.fillRect(19, 28+y, 5, 14);
          ctx.fillRect(40, 28+y, 5, 14);
          ctx.fillStyle = '#c8a000';
          ctx.fillRect(19, 28+y, 26, 2);    // top trim
          ctx.fillRect(19, 40+y, 5, 2);
          ctx.fillRect(40, 40+y, 5, 2);
          ctx.fillRect(31, 28+y, 2, 15);    // center gold
          ctx.fillStyle = '#9b3fb6';
          ctx.fillRect(25, 32+y, 5, 5);
          ctx.fillRect(34, 32+y, 5, 5);
          ctx.fillStyle = '#c8a000';
          ctx.fillRect(26, 33+y, 3, 3);
          ctx.fillRect(35, 33+y, 3, 3);
        }
      },
      legendary_armor: {
        name: '传说战甲', rarity: 'legendary', slot: 'top',
        draw(ctx, y) {
          ctx.fillStyle = '#7a6010';
          ctx.fillRect(24, 28+y, 16, 15);
          ctx.fillRect(19, 28+y, 5, 14);
          ctx.fillRect(40, 28+y, 5, 14);
          ctx.fillStyle = '#ffd700';
          ctx.fillRect(25, 29+y, 14, 2);
          ctx.fillRect(25, 34+y, 14, 2);
          ctx.fillRect(25, 39+y, 14, 2);
          ctx.fillRect(16, 27+y, 8, 8);    // L shoulder
          ctx.fillRect(40, 27+y, 8, 8);    // R shoulder
          ctx.fillRect(31, 28+y, 2, 15);
          ctx.fillStyle = '#00e8ff';
          ctx.fillRect(30, 32+y, 4, 4);     // gem
          ctx.fillStyle = '#88ffff';
          ctx.fillRect(31, 33+y, 2, 2);
        }
      },
    },

    /* ── BOTTOM ───────────────────────────────────────── */
    bottom: {
      shorts: {
        name: '短裤', rarity: 'common', slot: 'bottom', isDefault: true,
        draw(ctx, y) {
          ctx.fillStyle = '#4a7ac8';
          ctx.fillRect(23, 43+y, 18, 10);
          ctx.fillStyle = '#3a5a9a';
          ctx.fillRect(23, 43+y, 18, 2);    // belt
          ctx.fillRect(31, 45+y, 2, 8);     // seam
        }
      },
      jeans: {
        name: '牛仔裤', rarity: 'common', slot: 'bottom',
        draw(ctx, y) {
          ctx.fillStyle = '#3a5080';
          ctx.fillRect(25, 43+y, 7, 16);
          ctx.fillRect(33, 43+y, 7, 16);
          ctx.fillStyle = '#9a7010';
          ctx.fillRect(23, 43+y, 18, 2);    // belt
          ctx.fillStyle = '#4a6090';
          ctx.fillRect(26, 53+y, 5, 4);     // L knee
          ctx.fillRect(34, 53+y, 5, 4);     // R knee
          ctx.fillStyle = '#2a4070';
          ctx.fillRect(31, 43+y, 2, 8);
        }
      },
      skirt: {
        name: '短裙', rarity: 'rare', slot: 'bottom',
        draw(ctx, y) {
          ctx.fillStyle = '#c03878';
          ctx.fillRect(23, 43+y, 18, 5);
          ctx.fillRect(20, 48+y, 24, 10);
          ctx.fillStyle = '#a02858';
          ctx.fillRect(23, 43+y, 18, 2);
          ctx.fillStyle = '#e060a0';
          ctx.fillRect(21, 49+y, 22, 2);
        }
      },
      leggings: {
        name: '紧身裤', rarity: 'rare', slot: 'bottom',
        draw(ctx, y) {
          ctx.fillStyle = '#1a1a2a';
          ctx.fillRect(25, 43+y, 7, 16);
          ctx.fillRect(33, 43+y, 7, 16);
          ctx.fillStyle = '#2a2a3a';
          ctx.fillRect(26, 47+y, 3, 10);
          ctx.fillRect(34, 47+y, 3, 10);
        }
      },
      armor_skirt: {
        name: '铠甲裙', rarity: 'epic', slot: 'bottom',
        draw(ctx, y) {
          ctx.fillStyle = '#506070';
          ctx.fillRect(21, 43+y, 22, 14);
          ctx.fillStyle = '#80a0b0';
          for (let i = 0; i < 4; i++) {
            ctx.fillRect(21 + i*6, 43+y, 5, 12);
          }
          ctx.fillStyle = '#405060';
          for (let i = 1; i < 4; i++) {
            ctx.fillRect(21 + i*6 - 1, 43+y, 1, 12);
          }
        }
      },
      thigh_highs: {
        name: '过膝袜', rarity: 'epic', slot: 'bottom',
        draw(ctx, y) {
          // stockings
          ctx.fillStyle = '#e8e8e8';
          ctx.fillRect(25, 43+y, 7, 16);
          ctx.fillRect(33, 43+y, 7, 16);
          ctx.fillStyle = '#cccccc';
          ctx.fillRect(25, 43+y, 7, 3);
          ctx.fillRect(33, 43+y, 7, 3);
          // mini shorts on top
          ctx.fillStyle = '#4a7ac8';
          ctx.fillRect(23, 43+y, 18, 6);
          ctx.fillStyle = '#cccccc';
          ctx.fillRect(25, 48+y, 7, 11);
          ctx.fillRect(33, 48+y, 7, 11);
        }
      },
      legendary_pants: {
        name: '传说战袍', rarity: 'legendary', slot: 'bottom',
        draw(ctx, y) {
          ctx.fillStyle = '#1a0a3a';
          ctx.fillRect(25, 43+y, 7, 16);
          ctx.fillRect(33, 43+y, 7, 16);
          ctx.fillStyle = '#ffd700';
          ctx.fillRect(25, 43+y, 2, 16); ctx.fillRect(30, 43+y, 2, 16);
          ctx.fillRect(33, 43+y, 2, 16); ctx.fillRect(38, 43+y, 2, 16);
          ctx.fillStyle = '#8040ff';
          ctx.fillRect(25, 58+y, 7, 1);
          ctx.fillRect(33, 58+y, 7, 1);
          ctx.fillStyle = '#6020cc';
          ctx.fillRect(25, 57+y, 7, 1);
          ctx.fillRect(33, 57+y, 7, 1);
        }
      },
    },

    /* ── BACK ─────────────────────────────────────────── */
    back: {
      backpack: {
        name: '双肩包', rarity: 'common', slot: 'back',
        draw(ctx, y) {
          ctx.fillStyle = '#7a5030';
          ctx.fillRect(38, 29+y, 10, 15);
          ctx.fillStyle = '#5a3820';
          ctx.fillRect(37, 29+y, 2, 13);
          ctx.fillRect(47, 29+y, 2, 13);
          ctx.fillStyle = '#6a4428';
          ctx.fillRect(39, 38+y, 8, 5);
          ctx.fillStyle = '#4a2a10';
          ctx.fillRect(40, 39+y, 6, 3);
        }
      },
      cape: {
        name: '斗篷', rarity: 'rare', slot: 'back',
        draw(ctx, y) {
          ctx.fillStyle = '#8b0000';
          ctx.fillRect(18, 27+y, 28, 4);
          ctx.fillRect(19, 31+y, 26, 22);
          ctx.fillRect(21, 53+y, 22, 8);
          ctx.fillRect(23, 61+y, 18, 5);
          ctx.fillStyle = '#aa1515';
          ctx.fillRect(21, 35+y, 2, 28);
          ctx.fillRect(41, 35+y, 2, 28);
          ctx.fillStyle = '#c8a000';
          ctx.fillRect(18, 27+y, 28, 2);
        }
      },
      sword: {
        name: '长剑', rarity: 'rare', slot: 'back',
        draw(ctx, y) {
          ctx.fillStyle = '#8b6914';
          ctx.fillRect(41, 14+y, 5, 9);     // grip
          ctx.fillStyle = '#c8a820';
          ctx.fillRect(38, 21+y, 11, 3);    // crossguard
          ctx.fillStyle = '#c8ccd0';
          ctx.fillRect(42, 24+y, 3, 38);    // blade
          ctx.fillStyle = '#e0e4e8';
          ctx.fillRect(43, 24+y, 1, 36);    // shine
          ctx.fillRect(43, 60+y, 1, 4);     // tip
        }
      },
      wings: {
        name: '天使翅膀', rarity: 'epic', slot: 'back',
        draw(ctx, y) {
          ctx.fillStyle = '#e8e8ff';
          ctx.fillRect(4, 18+y, 16, 6); ctx.fillRect(2, 24+y, 18, 10);
          ctx.fillRect(4, 34+y, 14, 7); ctx.fillRect(8, 41+y, 10, 5);
          ctx.fillStyle = '#c0c0e8';
          ctx.fillRect(5, 19+y, 2, 22); ctx.fillRect(9, 20+y, 2, 18);
          ctx.fillRect(13, 20+y, 2, 14);
          // right
          ctx.fillStyle = '#e8e8ff';
          ctx.fillRect(44, 18+y, 16, 6); ctx.fillRect(44, 24+y, 18, 10);
          ctx.fillRect(46, 34+y, 14, 7); ctx.fillRect(46, 41+y, 10, 5);
          ctx.fillStyle = '#c0c0e8';
          ctx.fillRect(57, 19+y, 2, 22); ctx.fillRect(53, 20+y, 2, 18);
          ctx.fillRect(49, 20+y, 2, 14);
        }
      },
      bow: {
        name: '弓', rarity: 'epic', slot: 'back',
        draw(ctx, y) {
          ctx.fillStyle = '#7a5010';
          ctx.fillRect(8, 20+y, 4, 2); ctx.fillRect(6, 22+y, 4, 4);
          ctx.fillRect(4, 26+y, 4, 8); ctx.fillRect(6, 34+y, 4, 4);
          ctx.fillRect(8, 38+y, 4, 2);
          ctx.fillStyle = '#c8a820';
          ctx.fillRect(4, 20+y, 2, 2); ctx.fillRect(4, 38+y, 2, 2);
          ctx.fillStyle = '#d0c8a0';
          ctx.fillRect(11, 22+y, 1, 18);
          ctx.fillStyle = '#9a8030';
          ctx.fillRect(5, 29+y, 22, 2);
          ctx.fillStyle = '#c8a000';
          ctx.fillRect(4, 28+y, 5, 4);
          ctx.fillStyle = '#cc4422';
          ctx.fillRect(26, 29+y, 3, 2); ctx.fillRect(25, 28+y, 2, 4);
        }
      },
      dragon_wings: {
        name: '龙翼', rarity: 'legendary', slot: 'back',
        draw(ctx, y) {
          // left wing
          ctx.fillStyle = '#0d0404';
          ctx.fillRect(0, 12+y, 20, 6); ctx.fillRect(-2, 18+y, 22, 14);
          ctx.fillRect(0, 32+y, 20, 10); ctx.fillRect(4, 42+y, 14, 8);
          ctx.fillStyle = '#5a0808';
          ctx.fillRect(1, 13+y, 18, 4); ctx.fillRect(-1, 19+y, 20, 12);
          ctx.fillRect(1, 33+y, 18, 8);
          ctx.fillStyle = '#0d0404';
          ctx.fillRect(2, 12+y, 3, 32); ctx.fillRect(8, 12+y, 3, 28);
          ctx.fillRect(14, 12+y, 3, 22);
          // right wing
          ctx.fillStyle = '#0d0404';
          ctx.fillRect(44, 12+y, 20, 6); ctx.fillRect(44, 18+y, 22, 14);
          ctx.fillRect(44, 32+y, 20, 10); ctx.fillRect(46, 42+y, 14, 8);
          ctx.fillStyle = '#5a0808';
          ctx.fillRect(45, 13+y, 18, 4); ctx.fillRect(45, 19+y, 20, 12);
          ctx.fillRect(45, 33+y, 18, 8);
          ctx.fillStyle = '#0d0404';
          ctx.fillRect(59, 12+y, 3, 32); ctx.fillRect(53, 12+y, 3, 28);
          ctx.fillRect(47, 12+y, 3, 22);
          // wing eyes
          ctx.fillStyle = '#ff3000';
          ctx.fillRect(4, 14+y, 4, 4); ctx.fillRect(56, 14+y, 4, 4);
          ctx.fillStyle = '#ff8040';
          ctx.fillRect(5, 15+y, 2, 2); ctx.fillRect(57, 15+y, 2, 2);
        }
      },
    },
  };

  /* ── Gacha pool ──────────────────────────────────────── */
  const GACHA_POOL = {
    common:    [
      { id: 'baseball_cap', slot: 'head' }, { id: 'stripe_shirt', slot: 'top' },
      { id: 'jeans', slot: 'bottom' },      { id: 'backpack', slot: 'back' },
    ],
    rare:      [
      { id: 'cat_ears', slot: 'head' },   { id: 'bunny_ears', slot: 'head' },
      { id: 'hoodie', slot: 'top' },       { id: 'suit', slot: 'top' },
      { id: 'skirt', slot: 'bottom' },     { id: 'leggings', slot: 'bottom' },
      { id: 'cape', slot: 'back' },        { id: 'sword', slot: 'back' },
    ],
    epic:      [
      { id: 'wizard_hat', slot: 'head' }, { id: 'crown', slot: 'head' },
      { id: 'armor', slot: 'top' },        { id: 'robe', slot: 'top' },
      { id: 'armor_skirt', slot: 'bottom' },{ id: 'thigh_highs', slot: 'bottom' },
      { id: 'wings', slot: 'back' },       { id: 'bow', slot: 'back' },
    ],
    legendary: [
      { id: 'halo', slot: 'head' },
      { id: 'legendary_armor', slot: 'top' },
      { id: 'legendary_pants', slot: 'bottom' },
      { id: 'dragon_wings', slot: 'back' },
    ],
  };

  /* ── Core draw ───────────────────────────────────────── */
  function drawEquipped(ctx, equipped, yOff) {
    const y = yOff || 0;
    // back accessories first
    if (equipped.back && COSMETICS.back[equipped.back]) {
      COSMETICS.back[equipped.back].draw(ctx, y);
    }
    // body (head + skin)
    drawBody(ctx, y, { expression: _animState.expression });
    // clothing layers
    if (equipped.top && COSMETICS.top[equipped.top]) {
      COSMETICS.top[equipped.top].draw(ctx, y);
    }
    if (equipped.bottom && COSMETICS.bottom[equipped.bottom]) {
      COSMETICS.bottom[equipped.bottom].draw(ctx, y);
    }
    // head accessories on top
    if (equipped.head && COSMETICS.head[equipped.head]) {
      COSMETICS.head[equipped.head].draw(ctx, y);
    }
  }

  function fullDraw(ctx, equipped, yOff, particles) {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    drawEquipped(ctx, equipped, yOff);
    if (particles && particles.length) {
      for (const p of particles) {
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
    }
  }

  /* ── Animation state ─────────────────────────────────── */
  const _animState = {
    frame: 0,
    expression: 'normal',
    yawnTimer: 500 + Math.floor(Math.random() * 300),
    yawnDuration: 0,
    isCelebrating: false,
    celebrateFrame: 0,
    particles: [],
    jumpOffset: 0,
  };

  function tickAnimation() {
    _animState.frame++;
    const f = _animState.frame;

    if (_animState.isCelebrating) {
      _animState.celebrateFrame++;
      const cf = _animState.celebrateFrame;
      if (cf < 60) {
        _animState.jumpOffset = -Math.abs(Math.sin((cf / 20) * Math.PI)) * 5;
        _animState.expression = 'celebrate';
      } else {
        _animState.isCelebrating = false;
        _animState.jumpOffset = 0;
        _animState.expression = 'normal';
        _animState.celebrateFrame = 0;
        _animState.particles = [];
      }
      for (const p of _animState.particles) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.15; p.life--;
      }
      _animState.particles = _animState.particles.filter(p => p.life > 0);
      return Math.round(_animState.jumpOffset);
    }

    // breathing
    const breath = Math.sin(f * 0.04) * 1.2;

    // yawn
    if (_animState.expression !== 'yawn') {
      _animState.yawnTimer--;
      if (_animState.yawnTimer <= 0) {
        _animState.expression = 'yawn';
        _animState.yawnDuration = 90;
        _animState.yawnTimer = 500 + Math.floor(Math.random() * 500);
      }
    } else {
      _animState.yawnDuration--;
      if (_animState.yawnDuration <= 0) _animState.expression = 'normal';
    }

    return Math.round(breath);
  }

  function triggerCelebrate() {
    _animState.isCelebrating = true;
    _animState.celebrateFrame = 0;
    _animState.particles = spawnParticles(32, 28);
  }

  function spawnParticles(cx, cy) {
    const colors = ['#ffd700','#ff4444','#44ff44','#4488ff','#ff44ff','#44ffff','#ffffff'];
    return Array.from({ length: 22 }, (_, i) => {
      const angle = (i / 22) * Math.PI * 2;
      const speed = 1.5 + Math.random() * 2.5;
      return {
        x: cx, y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() < 0.3 ? 3 : 2,
        life: 40 + Math.floor(Math.random() * 20),
      };
    });
  }

  /* ── Animation loop ──────────────────────────────────── */
  let _charCanvas = null;
  let _desktopCanvas = null;
  let _wardrobeCanvas = null;
  let _getEquipped = null;
  let _animRunning = false;

  function startLoop(charCanvas, wardrobeCanvas, getEquippedFn, desktopCharCanvas) {
    _charCanvas = charCanvas;
    _wardrobeCanvas = wardrobeCanvas;
    _getEquipped = getEquippedFn;
    _desktopCanvas = desktopCharCanvas || null;
    if (_animRunning) return;
    _animRunning = true;
    loop();
  }

  function loop() {
    const yOff = tickAnimation();
    const equipped = _getEquipped ? _getEquipped() : {};

    [_charCanvas, _desktopCanvas].forEach(canvas => {
      if (!canvas) return;
      fullDraw(canvas.getContext('2d'), equipped, yOff, _animState.particles);
    });

    if (_wardrobeCanvas) {
      fullDraw(_wardrobeCanvas.getContext('2d'), equipped, yOff, null);
    }

    requestAnimationFrame(loop);
  }

  /* ── Static item preview ─────────────────────────────── */
  function drawItemPreview(canvas, slot, itemId) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const equipped = { head: null, top: 'white_tshirt', bottom: 'shorts', back: null };
    equipped[slot] = itemId;
    fullDraw(ctx, equipped, 0, null);
  }

  /* ── Gacha globe ─────────────────────────────────────── */
  let _gachaCanvas = null;
  let _gachaAngle = 0;

  function initGachaCanvas(canvas) {
    _gachaCanvas = canvas;
    drawGlobe(0);
  }

  function drawGlobe(angle) {
    if (!_gachaCanvas) return;
    const ctx = _gachaCanvas.getContext('2d');
    const W = _gachaCanvas.width, H = _gachaCanvas.height;
    const cx = W / 2, cy = H / 2, r = 48;
    ctx.clearRect(0, 0, W, H);

    ctx.fillStyle = '#1a1a3a';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = '#4060cc'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();

    const items = [
      { a: angle,               r: 28, color: '#ffd700', size: 6 },
      { a: angle + Math.PI*0.7, r: 20, color: '#ff80c0', size: 4 },
      { a: angle + Math.PI*1.4, r: 32, color: '#80e0ff', size: 4 },
    ];
    for (const it of items) {
      ctx.fillStyle = it.color;
      ctx.fillRect(
        Math.round(cx + Math.cos(it.a) * it.r) - it.size/2,
        Math.round(cy + Math.sin(it.a) * it.r * 0.6) - it.size/2,
        it.size, it.size
      );
    }
    ctx.fillStyle = '#ffffff18';
    ctx.beginPath(); ctx.ellipse(cx-14, cy-16, 11, 7, -0.5, 0, Math.PI*2); ctx.fill();

    ctx.fillStyle = '#2a2a5a';
    ctx.fillRect(cx-28, cy+r-4, 56, 10);
    ctx.fillStyle = '#4060cc';
    ctx.fillRect(cx-33, cy+r+4, 66, 6);
  }

  function spinGacha(onDone) {
    let speed = 0.12, duration = 80 + Math.floor(Math.random() * 40);
    function frame() {
      _gachaAngle += speed;
      speed = Math.min(speed + 0.018, 0.32);
      drawGlobe(_gachaAngle);
      duration--;
      if (duration > 20) requestAnimationFrame(frame);
      else slowDown();
    }
    function slowDown() {
      speed *= 0.88;
      _gachaAngle += speed;
      drawGlobe(_gachaAngle);
      if (speed > 0.015) requestAnimationFrame(slowDown);
      else if (onDone) onDone();
    }
    requestAnimationFrame(frame);
  }

  /* ── Gacha roll ──────────────────────────────────────── */
  function rollGacha() {
    const r = Math.random();
    const rarity = r < 0.60 ? 'common' : r < 0.85 ? 'rare' : r < 0.97 ? 'epic' : 'legendary';
    const pool = GACHA_POOL[rarity];
    const item = pool[Math.floor(Math.random() * pool.length)];
    return { id: item.id, slot: item.slot, rarity };
  }

  const RARITY_COLORS = { common:'#888899', rare:'#4fc3f7', epic:'#ce93d8', legendary:'#ffd54f' };
  const RARITY_NAMES  = { common:'普通', rare:'稀有', epic:'史诗', legendary:'传说' };

  function getCosmeticInfo(slot, id) {
    return COSMETICS[slot] && COSMETICS[slot][id] ? COSMETICS[slot][id] : null;
  }
  function getAllInSlot(slot) {
    return Object.entries(COSMETICS[slot] || {}).map(([id, info]) => ({ id, ...info }));
  }

  window.Character = {
    startLoop, triggerCelebrate, drawItemPreview,
    initGachaCanvas, spinGacha, rollGacha, fullDraw, drawBody,
    COSMETICS, GACHA_POOL, RARITY_COLORS, RARITY_NAMES,
    getCosmeticInfo, getAllInSlot,
  };
})();
