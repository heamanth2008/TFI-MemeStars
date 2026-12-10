export interface DailyChallenge {
  date: string
  seed: number
  fighter: number
  rival: number
  stage: number
}

export async function deriveDailyChallenge(
  date = new Date().toISOString().slice(0, 10),
): Promise<DailyChallenge> {
  const bytes = new TextEncoder().encode(date)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  const day = new DataView(digest).getUint32(0, false)
  return {
    date,
    seed: day,
    fighter: day % 12,
    rival: ((day % 12) + 1 + (day % 11)) % 12,
    stage: day % 11,
  }
}

export const VALID_FIGHTER_IDS = new Set<string>([
  'ledger_lallu',
  'granite_gopal',
  'orchard_outrider',
  'quiet_quartermaster',
  'tiffin_tempest',
  'meter_maharaja',
  'rivet_rani',
  'monsoon_marshal',
  'carnival_comet',
  'lantern_lad',
  'deadline_dev',
  'pocket_pavan',
  'retake_raja',
  'ticket_titan',
  'dryland_dada',
  'cloud_clerk',
  'drumbeat_dara',
  'switchboard_shashi',
  'prism_planner',
  'garden_mediator',
  'bridge_builder_bala',
  'chrome_courier',
])
