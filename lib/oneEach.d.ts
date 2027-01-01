import { Build } from '@civ-clone/core-city-build/Rules/Build';
import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import Yield from '@civ-clone/core-yield/Yield';
/** Whether `player` has a `Type` standing in any of their cities. */
export declare const hasOne: (
  player: Player,
  Type: typeof CityImprovement,
  { cityImprovements }: Pick<Game, 'cityImprovements'>
) => boolean;
/**
 * The rules for a `Kind` of building that each player may have one of each of, as Civilization III's small Wonders and
 *  Civilization IV's national wonders are:
 *
 * - `<prefix>:city/build/one-each`: none can be built by who has one. Lost with its city, it can be again.
 * - `<prefix>:city/building-complete/one-each`, `Low`: its player's other cities stop building the same once it stands.
 * - `<prefix>:city/process-yield/one-each`, `High`: so does a city that came to its player with one under way, or that a
 *   saved game has building one, as its production goes in. What was made is kept.
 */
export declare const oneEachRules: (
  prefix: string,
  Kind: typeof CityImprovement,
  Production: typeof Yield,
  game: Pick<Game, 'cityBuilds' | 'cityImprovements'>
) => (Build | BuildingComplete | ProcessYield)[];
export default oneEachRules;
