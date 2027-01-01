"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.oneEachRules = exports.hasOne = void 0;
const Build_1 = require("@civ-clone/core-city-build/Rules/Build");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const BulidingComplete_1 = require("@civ-clone/core-city-build/Rules/BulidingComplete");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const ProcessYield_1 = require("@civ-clone/core-city/Rules/ProcessYield");
const isKind = (Kind, Item) => Object.prototype.isPrototypeOf.call(Kind, Item);
/** Whether `player` has a `Type` standing in any of their cities. */
const hasOne = (player, Type, { cityImprovements }) => cityImprovements
    .getByType(Type)
    .some((built) => built.city().player() === player);
exports.hasOne = hasOne;
/**
 * The rules for a `Kind` of building that each player may have one of each of, as Civilization III's small Wonders and
 *  Civilization IV's national wonders are:
 *
 * - `<prefix>:city/build/one-each`: none can be built by who has one. Lost with its city, it can be again.
 * - `<prefix>:city/building-complete/one-each`, `Low`: its player's other cities stop building the same once it stands.
 * - `<prefix>:city/process-yield/one-each`, `High`: so does a city that came to its player with one under way, or that a
 *   saved game has building one, as its production goes in. What was made is kept.
 */
const oneEachRules = (prefix, Kind, Production, game) => [
    new Build_1.Build(`${prefix}:city/build/one-each`, Kind, new Criterion_1.default((city, BuildItem) => isKind(Kind, BuildItem)), new Effect_1.default((city, BuildItem) => new Criterion_1.default(() => !(0, exports.hasOne)(city.player(), BuildItem, game)))),
    new BulidingComplete_1.default(`${prefix}:city/building-complete/one-each`, new Priorities_1.Low(), new Criterion_1.default((cityBuild, built) => built instanceof Kind), new Effect_1.default((cityBuild, built) => game.cityBuilds
        .filter((other) => {
        var _a;
        return other !== cityBuild &&
            other.city().player() === cityBuild.city().player() &&
            ((_a = other.building()) === null || _a === void 0 ? void 0 : _a.item()) ===
                built.constructor;
    })
        .forEach((other) => other.revalidate()))),
    new ProcessYield_1.default(`${prefix}:city/process-yield/one-each`, new Priorities_1.High(), new Criterion_1.default((cityYield) => cityYield instanceof Production), new Criterion_1.default((cityYield, city) => {
        var _a, _b;
        const Item = (_b = (_a = game.cityBuilds.getByCity(city)) === null || _a === void 0 ? void 0 : _a.building()) === null || _b === void 0 ? void 0 : _b.item();
        return (isKind(Kind, Item) &&
            (0, exports.hasOne)(city.player(), Item, game));
    }), new Effect_1.default((cityYield, city) => game.cityBuilds.getByCity(city).revalidate())),
];
exports.oneEachRules = oneEachRules;
exports.default = exports.oneEachRules;
//# sourceMappingURL=oneEach.js.map