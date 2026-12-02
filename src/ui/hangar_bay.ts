import type {
  CockpitThemeId,
  DecalId,
  EngineColorId,
  EquipmentId,
  PaintPattern,
  PilotProfile,
  ShipId,
  UpgradeKey,
} from '../game/types';
import {
  computeEffectiveShipStats,
  EQUIPMENT_CATALOG,
  getShipDefinition,
  getUpgradeCost,
  purchaseShip,
  purchaseUpgrade,
  SHIPS,
  toggleEquipment,
  UPGRADE_CATALOG,
} from '../game/progression';
import { HangarActivityAnimator } from '../scene/hangar_scene';

export interface HangarCallbacks {
  onUpdate: () => void;
  onToast: (msg: string) => void;
}

export class HangarBayUI {
  private dialog: HTMLDialogElement;
  private animator = new HangarActivityAnimator();
  private rafId = 0;

  constructor(
    private getProfile: () => PilotProfile,
    private callbacks: HangarCallbacks
  ) {
    this.dialog = document.createElement('dialog');
    this.dialog.id = 'hangar-bay-dialog';
    this.dialog.className = 'modal wide-modal hangar-bay-modal';
    this.dialog.setAttribute('aria-labelledby', 'hangar-bay-title');
    document.body.appendChild(this.dialog);

    this.dialog.addEventListener('close', () => {
      cancelAnimationFrame(this.rafId);
    });
  }

  open(): void {
    this.render();
    this.dialog.showModal();
    this.startHangarLoop();
  }

  private startHangarLoop(): void {
    cancelAnimationFrame(this.rafId);
    let last = performance.now();
    const tick = (now: number) => {
      if (!this.dialog.open) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const reduced = document.getElementById('app')?.dataset.motion === 'reduced';
      const state = this.animator.step(dt, reduced);
      const stage = this.dialog.querySelector<HTMLElement>('#hangar-stage-drones');
      if (stage) {
        stage.innerHTML = state.drones
          .map(
            d =>
              `<span class="hangar-drone" style="left:${d.x.toFixed(1)}%;top:${d.y.toFixed(1)}%" title="${d.task}"></span>`
          )
          .join('') +
          state.vents
            .map(
              v =>
                `<span class="hangar-steam ${v.active ? 'active' : ''}" style="left:${v.x}%;top:${v.y}%"></span>`
            )
            .join('');
        stage.style.setProperty('--hangar-pulse', String(state.lightPulse));
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  render(): void {
    const profile = this.getProfile();
    const activeShip = getShipDefinition(profile.activeShip);
    const stats = computeEffectiveShipStats(profile);

    this.dialog.innerHTML = `
      <div class="dialog-heading">
        <span class="eyebrow">ORBITAL DOCKYARD · HANGAR BAY 04</span>
        <button class="icon-button" id="close-hangar-bay" aria-label="Close hangar bay">✕</button>
      </div>
      <div class="hangar-header-bar">
        <div>
          <h2 id="hangar-bay-title">${profile.appearance.shipName || activeShip.name} <span class="badge">${activeShip.callsign}</span></h2>
          <p class="muted-copy">${activeShip.role} · Pilot Rank ${profile.rank} · <strong>${profile.credits.toLocaleString()} CR</strong></p>
        </div>
        <div class="hangar-stage" aria-label="Live hangar maintenance bay">
          <div class="hangar-ship-silhouette">${activeShip.name.toUpperCase()}</div>
          <div id="hangar-stage-drones" class="hangar-stage-drones"></div>
        </div>
      </div>

      <div class="hangar-grid">
        <section class="hangar-card">
          <h3>01 / FLEET &amp; HULLS</h3>
          <div class="ship-list">
            ${SHIPS.map(s => {
              const owned = profile.unlockedShips.includes(s.id);
              const selected = profile.activeShip === s.id;
              return `
                <button class="ship-option ${selected ? 'selected' : ''}" data-ship-id="${s.id}">
                  <div>
                    <strong>${s.name}</strong>
                    <span>${s.role} · ${s.equipmentSlots} slots</span>
                  </div>
                  <span>${selected ? 'ACTIVE' : owned ? 'SELECT' : `${s.cost.toLocaleString()} CR · R${s.unlockRank}`}</span>
                </button>`;
            }).join('')}
          </div>
          <div class="stats-grid">
            <div><span>CRUISE</span><strong>${stats.maxSpeed} m/s</strong></div>
            <div><span>HULL</span><strong>${stats.hullMax}</strong></div>
            <div><span>FUEL</span><strong>${stats.fuelMax}</strong></div>
            <div><span>SCANNER</span><strong>${stats.scannerRange} m</strong></div>
            <div><span>TRACTOR</span><strong>${stats.tractorRange} m</strong></div>
            <div><span>CARGO</span><strong>${stats.cargoCapacity} bays</strong></div>
          </div>
        </section>

        <section class="hangar-card">
          <h3>02 / SUBSYSTEM UPGRADES</h3>
          <div class="upgrade-list">
            ${(Object.keys(UPGRADE_CATALOG) as UpgradeKey[]).map(key => {
              const def = UPGRADE_CATALOG[key];
              const lvl = profile.upgrades[key];
              const cost = getUpgradeCost(key, lvl);
              const maxed = lvl >= def.maxLevel;
              return `
                <div class="upgrade-row">
                  <div>
                    <strong>${def.label} · Lv.${lvl}/${def.maxLevel}</strong>
                    <p>${def.perLevelLabel} — ${def.description}</p>
                  </div>
                  <button class="toggle-button" data-upgrade="${key}" ${maxed ? 'disabled' : ''}>
                    ${maxed ? 'MAX' : `${cost.toLocaleString()} CR`}
                  </button>
                </div>`;
            }).join('')}
          </div>
        </section>

        <section class="hangar-card">
          <h3>03 / SPECIALIST EQUIPMENT (${profile.equipped.length}/${activeShip.equipmentSlots})</h3>
          <div class="equipment-list">
            ${EQUIPMENT_CATALOG.map(eq => {
              const equipped = profile.equipped.includes(eq.id);
              const owned = profile.unlockedCosmetics.includes(`eq:${eq.id}`);
              return `
                <div class="equipment-row">
                  <div>
                    <strong>${eq.name}</strong>
                    <p>${eq.description} <em>Tradeoff: ${eq.tradeoff}</em></p>
                  </div>
                  <button class="toggle-button" data-equipment="${eq.id}" aria-pressed="${equipped}">
                    ${equipped ? 'EQUIPPED' : owned ? 'EQUIP' : `${eq.cost.toLocaleString()} CR`}
                  </button>
                </div>`;
            }).join('')}
          </div>
        </section>

        <section class="hangar-card">
          <h3>04 / APPEARANCE &amp; COCKPIT</h3>
          <div class="appearance-form">
            <label>Ship Name <input id="custom-ship-name" type="text" maxlength="22" value="${profile.appearance.shipName}"></label>
            <label>Paint Pattern
              <select id="custom-pattern">
                ${(['solid', 'stripe', 'chevron', 'hazard', 'orbital'] as PaintPattern[]).map(p => `<option value="${p}" ${profile.appearance.pattern === p ? 'selected' : ''}>${p.toUpperCase()}</option>`).join('')}
              </select>
            </label>
            <label>Hull Decal
              <select id="custom-decal">
                ${(['none', 'compass', 'phoenix', 'guild_crest', 'frontier_star', 'rescue_cross'] as DecalId[]).map(d => `<option value="${d}" ${profile.appearance.decal === d ? 'selected' : ''}>${d.replace('_', ' ').toUpperCase()}</option>`).join('')}
              </select>
            </label>
            <label>Engine Flame
              <select id="custom-engine-color">
                ${(['mint', 'amber', 'cobalt', 'crimson', 'violet'] as EngineColorId[]).map(c => `<option value="${c}" ${profile.appearance.engineColor === c ? 'selected' : ''}>${c.toUpperCase()}</option>`).join('')}
              </select>
            </label>
            <label>Cockpit Display
              <select id="custom-cockpit-theme">
                ${(['mint_ops', 'amber_industrial', 'cobalt_tactical', 'high_contrast'] as CockpitThemeId[]).map(t => `<option value="${t}" ${profile.appearance.cockpitTheme === t ? 'selected' : ''}>${t.replace('_', ' ').toUpperCase()}</option>`).join('')}
              </select>
            </label>
          </div>
        </section>
      </div>
    `;

    this.dialog.querySelector('#close-hangar-bay')?.addEventListener('click', () => this.dialog.close());

    this.dialog.querySelectorAll<HTMLButtonElement>('[data-ship-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const res = purchaseShip(profile, btn.dataset.shipId as ShipId);
        if (!res.ok && res.reason) this.callbacks.onToast(res.reason);
        else {
          this.callbacks.onToast(`Active vessel: ${getShipDefinition(profile.activeShip).name}`);
          this.callbacks.onUpdate();
        }
        this.render();
      });
    });

    this.dialog.querySelectorAll<HTMLButtonElement>('[data-upgrade]').forEach(btn => {
      btn.addEventListener('click', () => {
        const res = purchaseUpgrade(profile, btn.dataset.upgrade as UpgradeKey);
        if (!res.ok && res.reason) this.callbacks.onToast(res.reason);
        else {
          this.callbacks.onToast('Subsystem upgraded.');
          this.callbacks.onUpdate();
        }
        this.render();
      });
    });

    this.dialog.querySelectorAll<HTMLButtonElement>('[data-equipment]').forEach(btn => {
      btn.addEventListener('click', () => {
        const res = toggleEquipment(profile, btn.dataset.equipment as EquipmentId);
        if (!res.ok && res.reason) this.callbacks.onToast(res.reason);
        else this.callbacks.onUpdate();
        this.render();
      });
    });

    const nameInput = this.dialog.querySelector<HTMLInputElement>('#custom-ship-name');
    nameInput?.addEventListener('change', () => {
      profile.appearance.shipName = nameInput.value.trim() || activeShip.name;
      this.callbacks.onUpdate();
      this.render();
    });

    this.dialog.querySelector<HTMLSelectElement>('#custom-pattern')?.addEventListener('change', e => {
      profile.appearance.pattern = (e.target as HTMLSelectElement).value as PaintPattern;
      this.callbacks.onUpdate();
    });
    this.dialog.querySelector<HTMLSelectElement>('#custom-decal')?.addEventListener('change', e => {
      profile.appearance.decal = (e.target as HTMLSelectElement).value as DecalId;
      this.callbacks.onUpdate();
    });
    this.dialog.querySelector<HTMLSelectElement>('#custom-engine-color')?.addEventListener('change', e => {
      profile.appearance.engineColor = (e.target as HTMLSelectElement).value as EngineColorId;
      this.callbacks.onUpdate();
    });
    this.dialog.querySelector<HTMLSelectElement>('#custom-cockpit-theme')?.addEventListener('change', e => {
      profile.appearance.cockpitTheme = (e.target as HTMLSelectElement).value as CockpitThemeId;
      this.callbacks.onUpdate();
    });
  }
}
