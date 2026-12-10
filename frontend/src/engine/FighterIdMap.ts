/**
 * Fighter ID Compatibility Mapping
 * Maps legacy fighter IDs to new original character IDs.
 * Used for save migration, custom asset migration, and network compatibility.
 */

export const OLD_TO_NEW: Record<string, string> = {
  kill_bill_pandu: 'ledger_lallu',
  simham_babai: 'granite_gopal',
  pushpa_raju: 'orchard_outrider',
  deadpan_babu: 'quiet_quartermaster',
  tiger_chari: 'tiffin_tempest',
  power_gabbar: 'meter_maharaja',
  mahishmati_rebel: 'rivet_rani',
  megaboss_indra: 'monsoon_marshal',
  mass_khiladi: 'carnival_comet',
  burning_star_sampoo: 'lantern_lad',
  techie_kishore: 'deadline_dev',
  boondi_sunil: 'pocket_pavan',
  boss_director_spoof: 'retake_raja',
  boss_box_office_titan: 'ticket_titan',
  farmhouse_boss: 'dryland_dada',
  global_techie: 'cloud_clerk',
  dhammu_chief: 'drumbeat_dara',
  button_master: 'switchboard_shashi',
  vision_senior: 'prism_planner',
  peace_apostle: 'garden_mediator',
  paalammina_star: 'bridge_builder_bala',
  blade_bhakth: 'chrome_courier',
} as const;

export const NEW_TO_OLD: Record<string, string> = Object.fromEntries(
  Object.entries(OLD_TO_NEW).map(([k, v]) => [v, k])
) as Record<string, string>;

export const LEGACY_IDS = Object.keys(OLD_TO_NEW) as readonly string[];
export const NEW_IDS = Object.values(OLD_TO_NEW) as readonly string[];

export type LegacyFighterId = keyof typeof OLD_TO_NEW;
export type NewFighterId = typeof NEW_IDS[number];

/**
 * Migrate a legacy fighter ID to the new ID.
 * If the ID is already a new ID, returns it unchanged.
 */
export function migrateId(id: string): string {
  return OLD_TO_NEW[id] ?? id;
}

/**
 * Check if an ID is a legacy (old) fighter ID.
 */
export function isLegacyId(id: string): boolean {
  return id in OLD_TO_NEW;
}

/**
 * Check if an ID is a new (current) fighter ID.
 */
export function isNewId(id: string): boolean {
  return id in NEW_TO_OLD;
}

/**
 * Get all legacy IDs that map to a given new ID (should be 0 or 1).
 */
export function getLegacyIdsFor(newId: string): string[] {
  return Object.entries(OLD_TO_NEW)
    .filter(([, v]) => v === newId)
    .map(([k]) => k);
}

/**
 * Validate that a fighter ID is known (either legacy or new).
 */
export function isKnownFighterId(id: string): boolean {
  return isLegacyId(id) || isNewId(id);
}