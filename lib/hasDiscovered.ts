import {
  PlayerResearchRegistry,
  instance as playerResearchRegistryInstance,
} from '@civ-clone/core-science/PlayerResearchRegistry';
import Advance from '@civ-clone/core-science/Advance';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Unit from '@civ-clone/core-unit/Unit';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';

/** A `Criterion` on a city or unit: its player has discovered `AdvanceType`. */
export const discoveredByPlayer = (
  AdvanceType: typeof Advance,
  playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance
) =>
  new Criterion((item: City | Unit): boolean =>
    playerResearchRegistry.getByPlayer(item.player()).completed(AdvanceType)
  );

/** A `Criterion` on a city or unit: its player hasn't discovered `AdvanceType` (always met for `null`). */
export const notDiscoveredByPlayer = (
  AdvanceType: typeof Advance | null,
  playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance
) =>
  new Criterion(
    (item: City | Unit): boolean =>
      AdvanceType === null ||
      !playerResearchRegistry.getByPlayer(item.player()).completed(AdvanceType)
  );

/**
 * A `Criterion`: no civilization has discovered `AdvanceType` (always met for `null`). What the Barbarians know doesn't
 *  count, as it doesn't in `isObsolete` (civ-clone/web-renderer#1626).
 */
export const notDiscoveredByAnyPlayer = (
  AdvanceType: typeof Advance | null,
  playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance
) =>
  new Criterion(
    (): boolean =>
      AdvanceType === null ||
      !playerResearchRegistry.some(
        (playerResearch) =>
          playerResearch.completed(AdvanceType) &&
          !isBarbarian(playerResearch.player())
      )
  );

/**
 * For a `Complete` rule: true only for the first player to discover `AdvanceType`, because by the time `Complete` is
 *  processed the discovering player's research already includes it. This is the moment `notDiscoveredByAnyPlayer`
 *  stops holding, so it is never the Barbarians' to discover first, and the first civilization to is still the first
 *  if they knew it already.
 */
export const notDiscoveredByAnyOtherPlayer = (
  AdvanceType: typeof Advance,
  playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance
) =>
  new Criterion(
    (discoveringPlayerResearch: PlayerResearch): boolean =>
      !isBarbarian(discoveringPlayerResearch.player()) &&
      !playerResearchRegistry.some(
        (playerResearch) =>
          playerResearch !== discoveringPlayerResearch &&
          playerResearch.completed(AdvanceType) &&
          !isBarbarian(playerResearch.player())
      )
  );
