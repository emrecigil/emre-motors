/*
  Gaz pedalı durumu — React state yerine modül objesi: her frame'de
  Canvas içinden (useFrame) ve pedal UI'dan re-render tetiklemeden okunur.
*/
export const throttle = {
  held: false, // pedala basılı mı
  vel: 0, // anlık hız (dünya birimi/sn)
  boost: 0, // scroll koreografisine eklenen yatay ofset
  exited: false, // araba pedalla ekrandan çıktı mı (tek seferlik tetik)
}

export const MAX_VEL = 9
