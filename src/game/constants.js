// src/game/constants.js
// 左側泡泡機台共用常數（邏輯座標 600×800、六角格尺寸、發射台位置、顏色與存檔鍵）
(function (global) {
  "use strict";
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});

  const W = 600;
  const H = 800;
  const BOARD_LEFT = 36;
  const BOARD_RIGHT = 564;
  const BOARD_W = BOARD_RIGHT - BOARD_LEFT;
  const R = 29;
  const DIAM = R * 2;
  const COLLISION_DIST = DIAM * 0.87;
  const ROW_H = R * Math.sqrt(3);
  const GRID_X0 = BOARD_LEFT + (BOARD_W - 9 * DIAM) / 2 + R;
  const MAX_ROWS = 11;

  const LAUNCHER_X = 300;
  const LAUNCHER_Y = 690;
  const PET_HOME_X = 116;
  const PET_HOME_Y = 758;
  const NEXT_SLOT_X = 442;
  const NEXT_SLOT_Y = 690;
  const FEVER_BAR_X = 524;
  const FEVER_BAR_Y = 690;

  const COLORS = ["red", "yellow", "blue"];
  const COLOR_HEX = {
    red: "#d9736b",
    yellow: "#d9a441",
    blue: "#65a5ad",
    bomb: "#c9923e",
    rainbow: "#d98ea0",
    dye: "#9b7eb5",
  };

  const SAVE_KEY_V3 = "bubble_incremental_save_v3";
  const SAVE_KEY_V2 = "bubble_incremental_save_v2";
  const SAVE_KEY_V1 = "bubble_incremental_phase1_save_v1";


  BubbleGame.GameConst = Object.freeze({
    W,
    H,
    BOARD_LEFT,
    BOARD_RIGHT,
    BOARD_W,
    R,
    DIAM,
    COLLISION_DIST,
    ROW_H,
    GRID_X0,
    MAX_ROWS,
    LAUNCHER_X,
    LAUNCHER_Y,
    PET_HOME_X,
    PET_HOME_Y,
    NEXT_SLOT_X,
    NEXT_SLOT_Y,
    FEVER_BAR_X,
    FEVER_BAR_Y,
    COLORS,
    COLOR_HEX,
    SAVE_KEY_V3,
    SAVE_KEY_V2,
    SAVE_KEY_V1,
  });
})(window);
