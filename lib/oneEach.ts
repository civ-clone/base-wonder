import Buildable, {
  BuildableInstance,
} from '@civ-clone/core-city-build/Buildable';
import { Build, IBuildCriterion } from '@civ-clone/core-city-build/Rules/Build';
import { High, Low } from '@civ-clone/core-rule/Priorities';
import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { IConstructor } from '@civ-clone/core-registry/Registry';
import Player from '@civ-clone/core-player/Player';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import Yield from '@civ-clone/core-yield/Yield';

const isKind = (Kind: typeof CityImprovement, Item: unknown): boolean =>
  Object.prototype.isPrototypeOf.call(Kind, Item as object);

/** Whether `player` has a `Type` standing in any of their cities. */
export const hasOne = (
  player: Player,
  Type: typeof CityImprovement,
  { cityImprovements }: Pick<Game, 'cityImprovements'>
): boolean =>
  cityImprovements
    .getByType(Type)
    .some((built) => built.city().player() === player);

/**
 * The rules for a `Kind` of building that each player may have one of each of, as Civilization III's small Wonders and
 *  Civilization IV's national wonders are:
 *
 * - `<prefix>:city/build/one-each`: none can be built by who has one. Lost with its city, it can be again.
 * - `<prefix>:city/building-complete/one-each`, `Low`: its player's other cities stop building the same once it stands.
 * - `<prefix>:city/process-yield/one-each`, `High`: so does a city that came to its player with one under way, or that a
 *   saved game has building one, as its production goes in. What was made is kept.
 */
export const oneEachRules = (
  prefix: string,
  Kind: typeof CityImprovement,
  Production: typeof Yield,
  game: Pick<Game, 'cityBuilds' | 'cityImprovements'>
): (Build | BuildingComplete | ProcessYield)[] => [
  new Build(
    `${prefix}:city/build/one-each`,
    Kind,
    new Criterion((city: City, BuildItem: IConstructor): boolean =>
      isKind(Kind, BuildItem)
    ),
    new Effect(
      (city: City, BuildItem: IConstructor): IBuildCriterion =>
        new Criterion(
          (): boolean =>
            !hasOne(
              city.player(),
              BuildItem as unknown as typeof CityImprovement,
              game
            )
        )
    )
  ),
  new BuildingComplete(
    `${prefix}:city/building-complete/one-each`,
    new Low(),
    new Criterion(
      (cityBuild: CityBuild, built: BuildableInstance): boolean =>
        built instanceof Kind
    ),
    new Effect((cityBuild: CityBuild, built: BuildableInstance): void =>
      game.cityBuilds
        .filter(
          (other: CityBuild): boolean =>
            other !== cityBuild &&
            other.city().player() === cityBuild.city().player() &&
            other.building()?.item() ===
              (built.constructor as unknown as typeof Buildable)
        )
        .forEach((other: CityBuild): void => other.revalidate())
    )
  ),
  new ProcessYield(
    `${prefix}:city/process-yield/one-each`,
    new High(),
    new Criterion(
      (cityYield: Yield): boolean => cityYield instanceof Production
    ),
    new Criterion((cityYield: Yield, city: City): boolean => {
      const Item = game.cityBuilds.getByCity(city)?.building()?.item();

      return (
        isKind(Kind, Item) &&
        hasOne(city.player(), Item as unknown as typeof CityImprovement, game)
      );
    }),
    new Effect((cityYield: Yield, city: City): void =>
      game.cityBuilds.getByCity(city).revalidate()
    )
  ),
];

export default oneEachRules;
