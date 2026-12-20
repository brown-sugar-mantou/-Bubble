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
    bg_light_normal: "assets/backgrounds/w1_soda_beach_light_normal.jpg",
    bg_light_fever: "assets/backgrounds/w1_soda_beach_light_fever.jpg",
    bg_dark_normal: "assets/backgrounds/w1_soda_beach_dark_normal.jpg",
    bg_dark_fever: "assets/backgrounds/w1_soda_beach_dark_fever.jpg",

    // Island Maps
    map_light: "assets/maps/w1_island_map_light.jpg",
    map_dark: "assets/maps/w1_island_map_dark.jpg",

    // Boss (World 1 Slime King)
    boss_slime_idle: "assets/sliced/bosses/w1_slime_01_idle.png",
    boss_slime_hit: "assets/sliced/bosses/w1_slime_02_hit.png",
    boss_slime_charge: "assets/sliced/bosses/w1_slime_03_charge.png",
    boss_slime_cry: "assets/sliced/bosses/w1_slime_04_cry.png",

    // Bubbles
    bubble_red: "assets/sliced/bubbles/bubble_red.png",
    bubble_yellow: "assets/sliced/bubbles/bubble_yellow.png",
    bubble_blue: "assets/sliced/bubbles/bubble_blue.png",
    bubble_bomb: "assets/sliced/bubbles/bubble_bomb.png",
    bubble_rainbow: "assets/sliced/bubbles/bubble_rainbow.png",
    bubble_ice: "assets/sliced/bubbles/bubble_ice.png",
    bubble_stone: "assets/sliced/bubbles/bubble_stone.png",
    bubble_rescue_starfish: "assets/sliced/bubbles/bubble_rescue_starfish.png",
    bubble_dye: "assets/sliced/bubbles/bubble_dye.png",

    // Launchers
    launcher_base_light: "assets/sliced/ui/launcher/launcher_base_light.png",
    launcher_barrel_light: "assets/sliced/ui/launcher/launcher_barrel_light.png",
    launcher_base_dark: "assets/sliced/ui/launcher/launcher_base_dark.png",
    launcher_barrel_dark: "assets/sliced/ui/launcher/launcher_barrel_dark.png",

    // Core UI
    next_slot_light: "assets/sliced/ui/core_light/next_slot.png",
    next_slot_dark: "assets/sliced/ui/core_dark/next_slot.png",
    icon_coin_light: "assets/sliced/ui/core_light/icon_coin.png",
    icon_coin_dark: "assets/sliced/ui/core_dark/icon_coin.png",
    icon_star_on_light: "assets/sliced/ui/core_light/icon_star_on.png",
    icon_star_off_light: "assets/sliced/ui/core_light/icon_star_off.png",
    icon_star_on_dark: "assets/sliced/ui/core_dark/icon_star_on.png",
    icon_star_off_dark: "assets/sliced/ui/core_dark/icon_star_off.png",
    btn_theme_light: "assets/sliced/ui/core_light/btn_theme.png",
    btn_replay_light: "assets/sliced/ui/core_light/btn_replay.png",
    btn_settings_light: "assets/sliced/ui/core_light/btn_settings.png",
    btn_pause_light: "assets/sliced/ui/core_light/btn_pause.png",
    btn_theme_dark: "assets/sliced/ui/core_dark/btn_theme.png",
    btn_replay_dark: "assets/sliced/ui/core_dark/btn_replay.png",
    btn_settings_dark: "assets/sliced/ui/core_dark/btn_settings.png",
    btn_pause_dark: "assets/sliced/ui/core_dark/btn_pause.png",

    // VFX
    vfx_pop_splash: "assets/sliced/vfx/vfx_pop_splash.png",
    vfx_bomb_boom: "assets/sliced/vfx/vfx_bomb_boom.png",
    vfx_lightning: "assets/sliced/vfx/vfx_lightning.png",
    vfx_star_burst: "assets/sliced/vfx/vfx_star_burst.png",
    vfx_rainbow_ring: "assets/sliced/vfx/vfx_rainbow_ring.png",
    vfx_confetti: "assets/sliced/vfx/vfx_confetti.png",
    vfx_ice_shatter: "assets/sliced/vfx/vfx_ice_shatter.png",
    vfx_coin_trail: "assets/sliced/vfx/vfx_coin_trail.png",
    vfx_combo_hearts: "assets/sliced/vfx/vfx_combo_hearts.png",
  };

  for (const path of ["bomb", "laser", "avalanche", "fever"]) {
    for (let tier = 1; tier <= 3; tier++) {
      IMAGE_MANIFEST[`badge_${path}_${tier}`] = `assets/sliced/ui/badges/badge_${path}_${tier}.png`;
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
    IMAGE_MANIFEST[`modal_${name}`] = `assets/sliced/ui/modals/${name}.png`;
  }

  for (const pet of PET_IDS) {
    for (const pose of PET_POSES) {
      IMAGE_MANIFEST[`pet_${pet}_${pose}`] = `assets/sliced/characters/${pet}/${pose}.png`;
    }
  }


  for (const name of [
    "hole_mid_score", "hole_mid_split", "hole_mid_cannon",
    "hole_mid_portal", "hole_mid_shell_jackpot", "hole_mid_ammo",
    "hole_bottom_basic", "hole_bottom_basic_alt", "hole_bottom_capacitor",
    "hole_bottom_fever", "hole_bottom_gold", "hole_bottom_bomb_feed",
    "gadget_rainbow_arch", "gadget_coin_wheel", "gadget_crystal_ramp", "gadget_soda_vortex",
    "peg_shell", "peg_coral",
    "ball_soda", "ball_gold", "ball_aqua", "ball_bomb", "ball_rainbow", "ball_starfish",
  ]) {
    IMAGE_MANIFEST[`pinball_${name}`] = `assets/sliced/pinball/${name}.png`;
  }

  class AssetLoader {
    constructor() {
      this.images = {};
    }

    loadAll(onProgress) {
      const entries = Object.entries(IMAGE_MANIFEST);
      let loaded = 0;
      return Promise.all(
        entries.map(([key, src]) => {
          return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
              this.images[key] = img;
              loaded++;
              if (onProgress) onProgress(loaded / entries.length);
              resolve();
            };
            img.onerror = () => {
              loaded++;
              if (onProgress) onProgress(loaded / entries.length);
              resolve();
            };
            img.src = src;
          });
        })
      ).then(() => this.images);
    }

    get(key) {
      return this.images[key] || null;
    }
  }

  BubbleGame.AssetLoader = AssetLoader;
  BubbleGame.PET_IDS = PET_IDS;
})(window);
