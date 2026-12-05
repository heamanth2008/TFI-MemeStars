export type RoomRole = 'player' | 'spectator'
export interface RoomSeat {
  peerId: string
  role: RoomRole
}
export interface LeaderboardEntry {
  fighterId: string
  displayName: string
  score: number
}
