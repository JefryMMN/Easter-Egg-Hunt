export enum TileType {
  SNOW = 0,
  TREE = 1,
  ROCK = 2,
  DECORATION = 3,
  WATER = 4,
}

export interface Position {
  x: number;
  y: number;
}

export interface GameState {
  playerPos: Position;
  eggPos: Position;
  isWon: boolean;
  score: number;
  moves: number;
  seed: string;
}

export interface ClueResponse {
  clue: string;
}
