import { hasOne, oneEachRules } from '../lib/oneEach';
import { Build } from '@civ-clone/core-city-build/Rules/Build';
import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Yield from '@civ-clone/core-yield/Yield';
import { expect } from 'chai';

class NationalWonder extends CityImprovement {}
class Epic extends NationalWonder {}
class Theatre extends NationalWonder {}
class Library extends CityImprovement {}
class Production extends Yield {}
class Food extends Yield {}

const setUp = () => {
  const us = { name: 'us' },
    them = { name: 'them' },
    checked: string[] = [],
    standing: { Type: typeof CityImprovement; city: any }[] = [],
    builds: any[] = [],
    found = (name: string, player: object, Item: unknown = null) => {
      const city = { player: () => player },
        build = {
          city: () => city,
          building: () => (Item === null ? null : { item: () => Item }),
          revalidate: () => checked.push(name),
        };

      builds.push(build);

      return { city: city as any, build: build as any };
    },
    rules = new RuleRegistry();

  rules.register(
    ...(oneEachRules('test', NationalWonder, Production, {
      cityBuilds: {
        filter: (test: (build: any) => boolean) => builds.filter(test),
        getByCity: (city: any) => builds.find((build) => build.city() === city),
      },
      cityImprovements: {
        getByType: (Type: typeof CityImprovement) =>
          standing
            .filter((built) => built.Type === Type)
            .map(({ city }) => ({ city: () => city })),
      },
    } as any) as any[])
  );

  return {
    checked,
    found,
    rules,
    standing,
    them,
    us,
    allowed: (city: any, Item: unknown): boolean[] =>
      (rules.get(Build as any) as any[])
        .filter((rule) => rule.validate(city, Item))
        .map((rule) => rule.process(city, Item).validate()),
  };
};

describe('oneEachRules', (): void => {
  it('should let each player have one of each, and another once it’s lost', (): void => {
    const { allowed, found, standing, them, us } = setUp(),
      { city } = found('first', us),
      second = found('second', us).city,
      theirs = found('theirs', them).city;

    expect(allowed(second, Epic)).to.eql([true]);
    standing.push({ Type: Epic, city });
    expect(allowed(second, Epic)).to.eql([false]);
    expect(allowed(city, Epic)).to.eql([false]);
    expect(allowed(second, Theatre)).to.eql([true]);
    expect(allowed(theirs, Epic)).to.eql([true]);
    // It says nothing of any other building.
    expect(allowed(second, Library)).to.eql([]);

    standing.pop();
    expect(allowed(second, Epic)).to.eql([true]);
  });

  it('should stop its player’s other cities building the same', (): void => {
    const { checked, found, rules, them, us } = setUp(),
      { build, city } = found('first', us, Epic);

    found('second', us, Epic);
    found('third', us, Theatre);
    found('idle', us);
    found('theirs', them, Epic);
    rules.process(
      BuildingComplete as any,
      build,
      Object.assign(Object.create(Epic.prototype), { city: () => city })
    );
    expect(checked).to.eql(['second']);
    rules.process(
      BuildingComplete as any,
      build,
      Object.create(Library.prototype)
    );
    expect(checked).to.eql(['second']);

    // Nor of a building everybody may have any number of.
    const library = found('fourth', us, Library);

    found('fifth', us, Library);
    rules.process(
      BuildingComplete as any,
      library.build,
      Object.create(Library.prototype)
    );
    expect(checked).to.eql(['second']);
  });

  it('should stop a city that comes with one under way, as its production goes in', (): void => {
    const { checked, found, rules, standing, us } = setUp(),
      { city } = found('first', us),
      second = found('second', us, Epic).city,
      idle = found('idle', us).city;

    rules.process(ProcessYield as any, new Production(3), second, []);
    expect(checked).to.eql([]);
    standing.push({ Type: Epic, city });
    rules.process(ProcessYield as any, new Food(3), second, []);
    rules.process(ProcessYield as any, new Production(3), idle, []);
    standing.push({ Type: Library, city });
    rules.process(
      ProcessYield as any,
      new Production(3),
      found('third', us, Library).city,
      []
    );
    expect(checked).to.eql([]);
    rules.process(ProcessYield as any, new Production(3), second, []);
    expect(checked).to.eql(['second']);
  });

  it('should be known by the ids a city’s refusal is told with', (): void => {
    const { rules } = setUp();

    expect(
      [Build, BuildingComplete, ProcessYield].map((Type) =>
        (rules.get(Type as any) as any[]).map((rule) => rule.id())
      )
    ).to.eql([
      ['test:city/build/one-each'],
      ['test:city/building-complete/one-each'],
      ['test:city/process-yield/one-each'],
    ]);
  });

  it('should go before the production is spent, and after the wonder stands', (): void => {
    const { rules } = setUp();

    expect(
      [ProcessYield, BuildingComplete].map((Type) =>
        (rules.get(Type as any) as any[])[0].priority().value()
      )
    ).to.eql([1000, 3000]);
  });
});

describe('hasOne', (): void => {
  it('should be theirs, and not somebody else’s', (): void => {
    const us = {} as any,
      game = {
        cityImprovements: {
          getByType: () => [{ city: () => ({ player: () => us }) }],
        },
      } as any;

    expect(hasOne(us, Epic, game)).to.equal(true);
    expect(hasOne({} as any, Epic, game)).to.equal(false);
  });
});
