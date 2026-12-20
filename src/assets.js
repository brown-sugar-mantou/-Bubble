// 美術資源載入器（Phase 2：新增小島關卡地圖與 World 1 果凍史萊姆王 Boss 4 狀態）
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});

  const PET_IDS = ["cat", "shiba", "rabbit", "hamster"];
  const PET_POSES = [
    "01_idle", "02_aim", "03_shoot",
    "04_combo", "05_fever", "06_victory",
    "07_run", "08_collect", "09_danger",
  ];

  const IMAGE_MANIFEST = {
    // Backgrounds
    bg_light_normal: "assets/backgrounds/w1_soda_beach_light_normal.webp",
    bg_light_fever: "assets/backgrounds/w1_soda_beach_light_fever.webp",
    bg_dark_normal: "assets/backgrounds/w1_soda_beach_dark_normal.webp",
    bg_dark_fever: "assets/backgrounds/w1_soda_beach_dark_fever.webp",

    // Island Maps
    map_light: "assets/maps/w1_island_map_light.webp",
    map_dark: "assets/maps/w1_island_map_dark.webp",

    // Boss (World 1 Slime King)
    boss_slime_idle: "assets/sliced/bosses/w1_slime_01_idle.webp",
    boss_slime_hit: "assets/sliced/bosses/w1_slime_02_hit.webp",
    boss_slime_charge: "assets/sliced/bosses/w1_slime_03_charge.webp",
    boss_slime_cry: "assets/sliced/bosses/w1_slime_04_cry.webp",

    // Bubbles
    bubble_red: "assets/sliced/bubbles/bubble_red.webp",
    bubble_yellow: "assets/sliced/bubbles/bubble_yellow.webp",
    bubble_blue: "assets/sliced/bubbles/bubble_blue.webp",
    bubble_bomb: "assets/sliced/bubbles/bubble_bomb.webp",
    bubble_rainbow: "assets/sliced/bubbles/bubble_rainbow.webp",
    bubble_ice: "assets/sliced/bubbles/bubble_ice.webp",
    bubble_stone: "assets/sliced/bubbles/bubble_stone.webp",
    bubble_rescue_starfish: "assets/sliced/bubbles/bubble_rescue_starfish.webp",
    bubble_dye: "assets/sliced/bubbles/bubble_dye.webp",

    // Launchers
    launcher_base_light: "assets/sliced/ui/launcher/launcher_base_light.webp",
    launcher_barrel_light: "assets/sliced/ui/launcher/launcher_barrel_light.webp",
    launcher_base_dark: "assets/sliced/ui/launcher/launcher_base_dark.webp",
    launcher_barrel_dark: "assets/sliced/ui/launcher/launcher_barrel_dark.webp",

    // Core UI
    next_slot_light: "assets/sliced/ui/core_light/next_slot.webp",
    next_slot_dark: "assets/sliced/ui/core_dark/next_slot.webp",
    icon_coin_light: "assets/sliced/ui/core_light/icon_coin.webp",
    icon_coin_dark: "assets/sliced/ui/core_dark/icon_coin.webp",
    icon_star_on_light: "assets/sliced/ui/core_light/icon_star_on.webp",
    icon_star_off_light: "assets/sliced/ui/core_light/icon_star_off.webp",
    icon_star_on_dark: "assets/sliced/ui/core_dark/icon_star_on.webp",
    icon_star_off_dark: "assets/sliced/ui/core_dark/icon_star_off.webp",
    btn_theme_light: "assets/sliced/ui/core_light/btn_theme.webp",
    btn_replay_light: "assets/sliced/ui/core_light/btn_replay.webp",
    btn_settings_light: "assets/sliced/ui/core_light/btn_settings.webp",
    btn_pause_light: "assets/sliced/ui/core_light/btn_pause.webp",
    btn_theme_dark: "assets/sliced/ui/core_dark/btn_theme.webp",
    btn_replay_dark: "assets/sliced/ui/core_dark/btn_replay.webp",
    btn_settings_dark: "assets/sliced/ui/core_dark/btn_settings.webp",
    btn_pause_dark: "assets/sliced/ui/core_dark/btn_pause.webp",

    // VFX
    vfx_pop_splash: "assets/sliced/vfx/vfx_pop_splash.webp",
    vfx_bomb_boom: "assets/sliced/vfx/vfx_bomb_boom.webp",
    vfx_lightning: "assets/sliced/vfx/vfx_lightning.webp",
    vfx_star_burst: "assets/sliced/vfx/vfx_star_burst.webp",
    vfx_rainbow_ring: "assets/sliced/vfx/vfx_rainbow_ring.webp",
    vfx_confetti: "assets/sliced/vfx/vfx_confetti.webp",
    vfx_ice_shatter: "assets/sliced/vfx/vfx_ice_shatter.webp",
    vfx_coin_trail: "assets/sliced/vfx/vfx_coin_trail.webp",
    vfx_combo_hearts: "assets/sliced/vfx/vfx_combo_hearts.webp",
  };

  for (const path of ["bomb", "laser", "avalanche", "fever"]) {
    for (let tier = 1; tier <= 3; tier++) {
      IMAGE_MANIFEST[`badge_${path}_${tier}`] = `assets/sliced/ui/badges/badge_${path}_${tier}.webp`;
    }
  }

  for (const name of [
    "frame_light", "frame_dark",
    "btn_pink", "btn_amber", "btn_green", "btn_blue", "btn_gray", "btn_red",
    "ribbon_light", "ribbon_dark", "ribbon_victory", "ribbon_defeat",
    "btn_close_light", "btn_close_dark",
    "tab_active_light", "tab_inactive_light", "tab_active_dark", "tab_inactive_dark",
    "socket_light", "socket_dark", "icon_lock",
  ]) {
    IMAGE_MANIFEST[`modal_${name}`] = `assets/sliced/ui/modals/${name}.webp`;
  }

  for (const pet of PET_IDS) {
    for (const pose of PET_POSES) {
      IMAGE_MANIFEST[`pet_${pet}_${pose}`] = `assets/sliced/characters/${pet}/${pose}.webp`;
    }
  }


  for (const name of [
    "hole_mid_score", "hole_mid_split", "hole_mid_cannon",
    "hole_mid_portal", "hole_mid_shell_jackpot", "hole_mid_ammo",
    "hole_bottom_basic", "hole_bottom_basic_alt", "hole_bottom_capacitor",
    "hole_bottom_fever", "hole_bottom_gold", "hole_bottom_bomb_feed",
    "gadget_rainbow_arch", "gadget_coin_wheel", "gadget_crystal_ramp", "gadget_soda_vortex",
    "peg_shell", "floor_beach",
    "ball_soda", "ball_gold", "ball_aqua", "ball_bomb", "ball_rainbow", "ball_starfish",
  ]) {
    IMAGE_MANIFEST[`pinball_${name}`] = `assets/sliced/pinball/${name}.webp`;
  }

  // 開場就要用到的圖（標題、地圖、HUD、彈窗、待機姿勢）先載入，其餘在背景接著載
  const CRITICAL_KEY = /^(bg_(light|dark)_normal|map_|bubble_|launcher_|next_slot_|icon_|btn_|modal_)|^pet_\w+_01_idle$/;

  class AssetLoader {
    constructor() {
      this.images = {};
      this.allReady = Promise.resolve(this.images);
      this.isAllLoaded = false;
    }

    _loadEntries(entries, onEach) {
      return Promise.all(
        entries.map(([key, src]) => new Promise((resolve) => {
          const img = new Image();
          img.decoding = "async";
          img.onload = () => { this.images[key] = img; if (onEach) onEach(); resolve(); };
          img.onerror = () => { if (onEach) onEach(); resolve(); };
          img.src = src;
        }))
      );
    }

    /**
     * 先載入開場必要的圖，完成後回傳的 Promise 即 resolve（可以顯示開始鈕）；
     * 其餘圖片接著在背景載入，全部完成時 this.allReady resolve。
     */
    loadAll(onProgress) {
      const entries = Object.entries(IMAGE_MANIFEST);
      const critical = entries.filter(([key]) => CRITICAL_KEY.test(key));
      const deferred = entries.filter(([key]) => !CRITICAL_KEY.test(key));
      let loaded = 0;
      const critPromise = this._loadEntries(critical, () => {
        loaded++;
        if (onProgress) onProgress(loaded / critical.length);
      });
      this.allReady = critPromise
        .then(() => this._loadEntries(deferred))
        .then(() => { this.isAllLoaded = true; return this.images; });
      return critPromise.then(() => this.images);
    }

    /** 進關前呼叫：圖片都到齊就立即 resolve，否則等背景載入完成 */
    whenAllLoaded() {
      return this.allReady;
    }

    get(key) {
      return this.images[key] || null;
    }
  }

  BubbleGame.AssetLoader = AssetLoader;
  BubbleGame.PET_IDS = PET_IDS;
})(window);
