"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notDiscoveredByAnyOtherPlayer = exports.notDiscoveredByAnyPlayer = exports.notDiscoveredByPlayer = exports.discoveredByPlayer = void 0;
const PlayerResearchRegistry_1 = require("@civ-clone/core-science/PlayerResearchRegistry");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
/** A `Criterion` on a city or unit: its player has discovered `AdvanceType`. */
const discoveredByPlayer = (AdvanceType, playerResearchRegistry = PlayerResearchRegistry_1.instance) => new Criterion_1.default((item) => playerResearchRegistry.getByPlayer(item.player()).completed(AdvanceType));
exports.discoveredByPlayer = discoveredByPlayer;
/** A `Criterion` on a city or unit: its player hasn't discovered `AdvanceType` (always met for `null`). */
const notDiscoveredByPlayer = (AdvanceType, playerResearchRegistry = PlayerResearchRegistry_1.instance) => new Criterion_1.default((item) => AdvanceType === null ||
    !playerResearchRegistry.getByPlayer(item.player()).completed(AdvanceType));
exports.notDiscoveredByPlayer = notDiscoveredByPlayer;
/**
 * A `Criterion`: no civilization has discovered `AdvanceType` (always met for `null`). What the Barbarians know doesn't
 *  count, as it doesn't in `isObsolete` (civ-clone/web-renderer#1626).
 */
const notDiscoveredByAnyPlayer = (AdvanceType, playerResearchRegistry = PlayerResearchRegistry_1.instance) => new Criterion_1.default(() => AdvanceType === null ||
    !playerResearchRegistry.some((playerResearch) => playerResearch.completed(AdvanceType) &&
        !(0, isBarbarian_1.default)(playerResearch.player())));
exports.notDiscoveredByAnyPlayer = notDiscoveredByAnyPlayer;
/**
 * For a `Complete` rule: true only for the first player to discover `AdvanceType`, because by the time `Complete` is
 *  processed the discovering player's research already includes it. This is the moment `notDiscoveredByAnyPlayer`
 *  stops holding, so it is never the Barbarians' to discover first, and the first civilization to is still the first
 *  if they knew it already.
 */
const notDiscoveredByAnyOtherPlayer = (AdvanceType, playerResearchRegistry = PlayerResearchRegistry_1.instance) => new Criterion_1.default((discoveringPlayerResearch) => !(0, isBarbarian_1.default)(discoveringPlayerResearch.player()) &&
    !playerResearchRegistry.some((playerResearch) => playerResearch !== discoveringPlayerResearch &&
        playerResearch.completed(AdvanceType) &&
        !(0, isBarbarian_1.default)(playerResearch.player())));
exports.notDiscoveredByAnyOtherPlayer = notDiscoveredByAnyOtherPlayer;
//# sourceMappingURL=hasDiscovered.js.map