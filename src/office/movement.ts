export type Facing = 'left' | 'right';

/** 가로 이동이 있을 때만 시선을 바꾸고, 세로 이동·정지 중에는 마지막 시선을 유지한다. */
export function facingAfterMove(previousX: number, currentX: number, facing: Facing): Facing {
  if (currentX < previousX) return 'left';
  if (currentX > previousX) return 'right';
  return facing;
}
