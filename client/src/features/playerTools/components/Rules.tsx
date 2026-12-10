import {
  LuDice6,
  LuSword,
  LuShield,
  LuMove,
  LuTarget,
  LuZap,
  LuFlame,
  LuHeart,
  LuSparkles,
} from "react-icons/lu";
import { useState, useEffect, useRef } from "react";

// Static, so it lives outside the component (keeps the effect's deps empty)
const sections = [
  { id: "dice-rolling", label: "Dice Rolling", icon: LuDice6 },
  { id: "combat-basics", label: "Combat Basics", icon: LuSword },
  { id: "momentum", label: "Momentum", icon: LuZap },
  { id: "attacks-saves", label: "Attacks & Saves", icon: LuTarget },
  { id: "movement", label: "Movement & Positioning", icon: LuMove },
  { id: "cover", label: "Cover", icon: LuShield },
  { id: "critical-hits", label: "Critical Hits", icon: LuFlame },
  { id: "hp-mp", label: "HP & MP", icon: LuHeart },
  { id: "affinities", label: "Affinities", icon: LuSparkles },
];

export function Rules() {
  const [activeSection, setActiveSection] = useState("dice-rolling");
  const isScrollingTo = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (isScrollingTo.current) return;

        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: "-20% 0px -60% 0px",
        threshold: [0, 0.25, 0.5, 0.75, 1],
      },
    );

    sections.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    isScrollingTo.current = true;

    const element = document.getElementById(id);
    if (element) {
      const offset = 100;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;
      window.scrollTo({ top: offsetPosition, behavior: "smooth" });

      setTimeout(() => {
        isScrollingTo.current = false;
      }, 800);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-100 via-stone-50 to-stone-100 dark:from-stone-900 dark:via-stone-800 dark:to-stone-900 text-stone-900 dark:text-white">
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="mb-8 md:mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-amber-700 dark:text-amber-400">
            Basic Rules
          </h1>
          <p className="text-xl text-stone-600 dark:text-stone-300">
            Essential mechanics and rules for gameplay
          </p>
        </div>

        <div className="flex gap-8">
          {/* Sidebar Navigation */}
          <aside className="w-64 flex-shrink-0 sticky top-24 self-start hidden lg:block">
            <nav className="bg-white/70 dark:bg-transparent rounded-xl p-4 border border-emerald-500/20 backdrop-blur-sm shadow-sm dark:shadow-none">
              <h3 className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 mb-4 uppercase tracking-wider">
                Quick Navigation
              </h3>
              <ul className="space-y-2">
                {sections.map((section) => {
                  const Icon = section.icon;
                  return (
                    <li key={section.id}>
                      <button
                        onClick={() => scrollToSection(section.id)}
                        className={`w-full text-left px-3 py-2 rounded-lg transition-all duration-200 flex items-center space-x-3 ${
                          activeSection === section.id
                            ? "bg-emerald-100 dark:bg-emerald-600/20 text-emerald-700 dark:text-emerald-300 border-l-2 border-emerald-500 dark:border-emerald-400"
                            : "text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-stone-700/50"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-sm">{section.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </aside>

          {/* Main Content */}
          <main className="flex-1 space-y-12">
            {/* Dice Rolling */}
            <section id="dice-rolling" className="scroll-mt-24">
              <div className="bg-white/80 dark:bg-stone-800/50 rounded-xl p-8 border border-emerald-500/20 backdrop-blur-sm shadow-sm dark:shadow-none">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="bg-emerald-700 rounded-lg p-2">
                    <LuDice6 className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-3xl font-bold text-stone-900 dark:text-white">
                    Dice Rolling
                  </h2>
                </div>

                <div className="space-y-4 text-stone-700 dark:text-stone-200 leading-relaxed">
                  <p>
                    The d20 is the foundation of all checks and actions in the
                    game. When the outcome of an action is uncertain, roll a
                    d20, apply any relevant modifiers, and compare the result
                    against a target number.
                  </p>

                  <div className="bg-stone-50 dark:bg-stone-900/50 rounded-lg p-4 border-l-4 border-emerald-500">
                    <h4 className="font-semibold text-emerald-700 dark:text-emerald-300 mb-2">
                      The d20 — Checks, Attacks & Saves
                    </h4>
                    <p>
                      Roll a twenty-sided die whenever you attempt an action
                      with an uncertain outcome. This includes attack rolls,
                      ability checks, and saving throws. Add the relevant bonus
                      and compare the total against a target number. Meeting the
                      target number counts as a success.
                    </p>
                    <p className="mt-2">
                      On an attack roll, save or skill check, a{" "}
                      <strong>natural 20</strong> always succeeds and a{" "}
                      <strong>natural 1</strong> always fails.
                    </p>
                  </div>
                  <div className="bg-stone-50 dark:bg-stone-900/50 rounded-lg p-4 border-l-4 border-emerald-500">
                    <h4 className="font-semibold text-emerald-700 dark:text-emerald-300 mb-2">
                      Skill Checks
                    </h4>
                    <p>
                      Roll d20 + your skill bonus against a DC. Each skill rank
                      adds <strong>+2</strong>, and no combat stat is added.
                      Typical DCs are 10 (easy), 15 (moderate), 20 (hard) and 25
                      (heroic).
                    </p>
                  </div>

                  <div className="bg-stone-50 dark:bg-stone-900/50 rounded-lg p-4 border-l-4 border-amber-500">
                    <h4 className="font-semibold text-amber-700 dark:text-amber-300 mb-2">
                      Damage Dice — Techniques, Spells & Skills
                    </h4>
                    <p>
                      Weapons do not have a fixed damage value. Damage is
                      determined entirely by the technique, spell, or skill
                      being used. When you hit or a save is failed, the ability
                      you used dictates which dice you roll and how many —
                      consult the ability's description for its damage formula.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Combat Basics */}
            <section id="combat-basics" className="scroll-mt-24">
              <div className="bg-white/80 dark:bg-stone-800/50 rounded-xl p-8 border border-emerald-500/20 backdrop-blur-sm shadow-sm dark:shadow-none">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="bg-emerald-700 rounded-lg p-2">
                    <LuSword className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-3xl font-bold text-stone-900 dark:text-white">
                    Combat Basics
                  </h2>
                </div>

                <div className="space-y-4 text-stone-700 dark:text-stone-300 leading-relaxed">
                  <p>
                    Combat flows in rounds and turns. Each round represents a
                    brief moment of intense action. On your turn you have access
                    to three types of actions: a Major Action, a Minor Action,
                    and a Reaction.
                  </p>

                  <div className="bg-stone-50 dark:bg-stone-900/50 rounded-lg p-4">
                    <h4 className="font-semibold text-emerald-700 dark:text-emerald-300 mb-3">
                      Action Types
                    </h4>
                    <ul className="space-y-3 ml-2">
                      <li className="flex items-start gap-3">
                        <span className="mt-0.5 inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 flex-shrink-0" />
                        <span>
                          <strong className="text-stone-900 dark:text-white">
                            Major Action:
                          </strong>{" "}
                          Your primary action each turn. Used for attacks,
                          casting spells, activating powerful abilities, or
                          other significant actions.
                        </span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="mt-0.5 inline-block w-2.5 h-2.5 rounded-full bg-amber-500 flex-shrink-0" />
                        <span>
                          <strong className="text-stone-900 dark:text-white">
                            Minor Action:
                          </strong>{" "}
                          A secondary action used for quicker activities —
                          moving, drawing a weapon, using a simple item, or
                          other short tasks.
                        </span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="mt-0.5 inline-block w-2.5 h-2.5 rounded-full bg-stone-400 flex-shrink-0" />
                        <span>
                          <strong className="text-stone-900 dark:text-white">
                            Reaction:
                          </strong>{" "}
                          A special action triggered by a specific condition,
                          taken outside of your normal turn. You have one
                          Reaction per round; it refreshes at the start of your
                          turn.
                        </span>
                      </li>
                    </ul>
                  </div>

                  <div className="bg-stone-50 dark:bg-stone-900/50 rounded-lg p-4">
                    <h4 className="font-semibold text-emerald-700 dark:text-emerald-300 mb-2">
                      Initiative
                    </h4>
                    <p>
                      At the start of combat, all participants roll d20 +
                      Initiative to determine turn order. Highest result goes
                      first.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Momentum */}
            <section id="momentum" className="scroll-mt-24">
              <div className="bg-white/80 dark:bg-stone-800/50 rounded-xl p-8 border border-emerald-500/20 backdrop-blur-sm shadow-sm dark:shadow-none">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="bg-emerald-700 rounded-lg p-2">
                    <LuZap className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-3xl font-bold text-stone-900 dark:text-white">
                    Momentum
                  </h2>
                </div>

                <div className="space-y-4 text-stone-700 dark:text-stone-300 leading-relaxed">
                  <p>
                    Momentum represents the flow and intensity of combat — the
                    pressure you build as a fight continues. You start every
                    fight with none, gain it each turn, and spend it on extra
                    actions. After combat it resets to 0.
                  </p>

                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="bg-stone-50 dark:bg-stone-900/50 rounded-lg p-4 text-center border border-emerald-500/20">
                      <div className="text-3xl font-bold text-emerald-700 dark:text-emerald-400 mb-1">
                        0
                      </div>
                      <div className="text-sm font-semibold text-stone-700 dark:text-stone-300">
                        Starting Momentum
                      </div>
                    </div>
                    <div className="bg-stone-50 dark:bg-stone-900/50 rounded-lg p-4 text-center border border-amber-500/20">
                      <div className="text-3xl font-bold text-amber-700 dark:text-amber-400 mb-1">
                        5
                      </div>
                      <div className="text-sm font-semibold text-stone-700 dark:text-stone-300">
                        Maximum Momentum
                      </div>
                    </div>
                    <div className="bg-stone-50 dark:bg-stone-900/50 rounded-lg p-4 text-center border border-emerald-500/20">
                      <div className="text-3xl font-bold text-emerald-700 dark:text-emerald-400 mb-1">
                        +1
                      </div>
                      <div className="text-sm font-semibold text-stone-700 dark:text-stone-300">
                        Gained Per Turn
                      </div>
                    </div>
                  </div>

                  <div className="bg-stone-50 dark:bg-stone-900/50 rounded-lg p-4 border-l-4 border-emerald-500">
                    <h4 className="font-semibold text-emerald-700 dark:text-emerald-300 mb-2">
                      Spending Momentum
                    </h4>
                    <p>
                      Momentum buys extra actions and nothing else. No power
                      costs Momentum.
                    </p>
                    <ul className="list-disc list-inside space-y-1 ml-4 mt-2">
                      <li>
                        Extra Major Action: <strong>3 Momentum</strong>
                      </li>
                      <li>
                        Extra Reaction: <strong>2 Momentum</strong>
                      </li>
                      <li>
                        Extra Minor Action: <strong>1 Momentum</strong>
                      </li>
                    </ul>
                    <p className="mt-2">
                      If a trait lets you start a fight with Momentum, you can't
                      spend it on an extra Major Action in round 1.
                    </p>
                  </div>

                  <div className="bg-stone-50 dark:bg-stone-900/50 rounded-lg p-4 border-l-4 border-amber-500">
                    <h4 className="font-semibold text-amber-700 dark:text-amber-300 mb-2">
                      Gaining Momentum
                    </h4>
                    <p>
                      You naturally gain 1 Momentum at the start of each of your
                      turns. Additional Momentum can be gained through specific
                      abilities, traits, or features — these will note the
                      amount and condition in their descriptions.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Attacks & Saving Throws */}
            <section id="attacks-saves" className="scroll-mt-24">
              <div className="bg-white/80 dark:bg-stone-800/50 rounded-xl p-8 border border-emerald-500/20 backdrop-blur-sm shadow-sm dark:shadow-none">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="bg-emerald-700 rounded-lg p-2">
                    <LuTarget className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-3xl font-bold text-stone-900 dark:text-white">
                    Attacks & Saves
                  </h2>
                </div>

                <div className="space-y-4 text-stone-700 dark:text-stone-300 leading-relaxed">
                  <p>
                    Offensive actions resolve through one of two tracks: attack
                    rolls for single-target strikes, and saving throws for area,
                    control and status effects. Each track uses different stats
                    on both sides of the exchange.
                  </p>

                  <div className="bg-stone-50 dark:bg-stone-900/50 rounded-lg p-4 border-l-4 border-emerald-500">
                    <h4 className="font-semibold text-emerald-700 dark:text-emerald-300 mb-3">
                      Attack Rolls — Accuracy vs. Evasion
                    </h4>
                    <p className="mb-2">
                      Used for targeted attacks against a specific creature. The
                      attacker rolls using their <strong>Accuracy</strong>{" "}
                      against 10 + the target's <strong>Evasion</strong>.
                    </p>
                    <div className="bg-stone-200/70 dark:bg-stone-800/70 rounded p-3 font-mono text-sm text-emerald-700 dark:text-emerald-200 mt-2">
                      d20 + Accuracy vs. 10 + target's Evasion
                    </div>
                    <p className="mt-3 text-sm text-stone-500 dark:text-stone-400">
                      If the total meets or beats the target number, the attack
                      hits and you roll damage. A natural 20 always hits and a
                      natural 1 always misses.
                    </p>
                  </div>

                  <div className="bg-stone-50 dark:bg-stone-900/50 rounded-lg p-4 border-l-4 border-amber-500">
                    <h4 className="font-semibold text-amber-700 dark:text-amber-300 mb-3">
                      Saving Throws — Dominance vs. Resolve
                    </h4>
                    <p className="mb-2">
                      Used for area damage and for any control or status effect,
                      even on a single target. The DC comes from the user's{" "}
                      <strong>Dominance</strong>. Every affected creature rolls
                      with its <strong>Resolve</strong> to resist.
                    </p>
                    <div className="bg-stone-200/70 dark:bg-stone-800/70 rounded p-3 font-mono text-sm text-amber-700 dark:text-amber-200 mt-2">
                      DC = 11 + Dominance &nbsp;|&nbsp; Target rolls d20 +
                      Resolve
                    </div>
                    <p className="mt-3 text-sm text-stone-500 dark:text-stone-400">
                      Creatures that meet or beat the DC avoid the effect
                      entirely: no damage and no status, unless the power says
                      otherwise. An effect that lasts more than 1 turn lets the
                      target save again at the end of each of its turns, with a
                      bonus that grows by +2 each time.
                    </p>
                  </div>

                  <div className="bg-stone-50 dark:bg-stone-900/50 rounded-lg p-4 border-l-4 border-stone-400 dark:border-stone-500">
                    <h4 className="font-semibold text-stone-700 dark:text-stone-300 mb-3">
                      Damage — Might vs. Resilience
                    </h4>
                    <p>
                      Roll the power's damage dice and add your{" "}
                      <strong>Might</strong>. Might adds to all damage, spells
                      and techniques alike. The target then subtracts its{" "}
                      <strong>Resilience</strong>. A hit always deals at least 1
                      damage, unless an affinity cancels it.
                    </p>
                    <div className="bg-stone-200/70 dark:bg-stone-800/70 rounded p-3 font-mono text-sm text-stone-600 dark:text-stone-300 mt-3">
                      Final damage = dice + Might − target's Resilience
                    </div>
                  </div>

                  <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-4 border border-emerald-400/40 dark:border-emerald-500/30 mt-4">
                    <p className="text-emerald-800 dark:text-emerald-200 font-semibold">
                      ⚔️ Rule of Thumb: A strike on one target = Accuracy vs.
                      Evasion. Area damage, control and status effects =
                      Dominance vs. Resolve.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Movement & Positioning */}
            <section id="movement" className="scroll-mt-24">
              <div className="bg-white/80 dark:bg-stone-800/50 rounded-xl p-8 border border-emerald-500/20 backdrop-blur-sm shadow-sm dark:shadow-none">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="bg-emerald-700 rounded-lg p-2">
                    <LuMove className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-3xl font-bold text-stone-900 dark:text-white">
                    Movement & Positioning
                  </h2>
                </div>

                <div className="space-y-4 text-stone-700 dark:text-stone-300 leading-relaxed">
                  <p>
                    Tactical positioning matters. Where you stand relative to
                    enemies and terrain can meaningfully affect what you and
                    your allies are capable of each turn.
                  </p>

                  <div className="bg-stone-50 dark:bg-stone-900/50 rounded-lg p-4">
                    <h4 className="font-semibold text-emerald-700 dark:text-emerald-300 mb-2">
                      Standard Movement
                    </h4>
                    <p className="mb-2">
                      Most creatures have a base movement speed of{" "}
                      <strong className="text-stone-900 dark:text-white">
                        30 feet per turn
                      </strong>
                      , equal to approximately{" "}
                      <strong className="text-stone-900 dark:text-white">
                        6 tiles
                      </strong>{" "}
                      on a standard 5-foot grid. Each point of the Movement stat
                      adds 5 feet. Moving uses your Minor Action.
                    </p>
                    <ul className="list-disc list-inside space-y-1 ml-4 mt-2">
                      <li>
                        You can split your movement before and after your Major
                        Action
                      </li>
                      <li>
                        Difficult terrain costs 2 feet for every 1 foot moved
                      </li>
                      <li>
                        Standing up from prone costs half your movement speed
                      </li>
                    </ul>
                  </div>

                  <div className="bg-stone-50 dark:bg-stone-900/50 rounded-lg p-4">
                    <h4 className="font-semibold text-emerald-700 dark:text-emerald-300 mb-2">
                      Positioning & Reach
                    </h4>
                    <p>
                      Most melee attacks have a reach of 5 feet. Some weapons or
                      abilities extend this. Ranged attacks and spells have
                      their own listed ranges — check each ability's
                      description.
                    </p>
                  </div>

                  <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-4 border border-amber-400/40 dark:border-amber-500/30">
                    <p className="text-amber-800 dark:text-amber-200 text-sm">
                      <strong>Note:</strong> Opportunity attacks are not a
                      baseline rule. Some traits and class features may grant
                      the ability to make attacks of opportunity — check your
                      character's traits for details.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Cover */}
            <section id="cover" className="scroll-mt-24">
              <div className="bg-white/80 dark:bg-stone-800/50 rounded-xl p-8 border border-emerald-500/20 backdrop-blur-sm shadow-sm dark:shadow-none">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="bg-emerald-700 rounded-lg p-2">
                    <LuShield className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-3xl font-bold text-stone-900 dark:text-white">
                    Cover
                  </h2>
                </div>

                <div className="space-y-4 text-stone-700 dark:text-stone-300 leading-relaxed">
                  <p>
                    Environmental obstacles between you and an attacker provide
                    cover, making you harder to hit. Cover is a property of the
                    terrain itself — it cannot be granted by traits or features,
                    and applies to anyone in the relevant position regardless of
                    class or build.
                  </p>
                  <p>
                    Cover adds to the number an attacker needs to hit you (10 +{" "}
                    <strong>Evasion</strong>) and to your{" "}
                    <strong>Resolve</strong> saves against effects originating
                    from the opposite side of the obstacle.
                  </p>

                  <div className="grid md:grid-cols-2 gap-4 mt-4">
                    <div className="bg-stone-50 dark:bg-stone-900/50 rounded-lg p-4 border-l-4 border-emerald-500">
                      <h4 className="font-semibold text-emerald-700 dark:text-emerald-300 mb-2">
                        Half Cover
                      </h4>
                      <div className="text-2xl font-bold text-stone-900 dark:text-white mb-2">
                        +2
                      </div>
                      <p className="text-sm">
                        An obstacle covers at least half of your body — low
                        walls, large furniture, narrow tree trunks, or a
                        crouching creature.
                      </p>
                    </div>

                    <div className="bg-stone-50 dark:bg-stone-900/50 rounded-lg p-4 border-l-4 border-amber-500">
                      <h4 className="font-semibold text-amber-700 dark:text-amber-300 mb-2">
                        Three-Quarters Cover
                      </h4>
                      <div className="text-2xl font-bold text-stone-900 dark:text-white mb-2">
                        +5
                      </div>
                      <p className="text-sm">
                        An obstacle blocks at least three-quarters of your body
                        — portcullises, arrow slits, thick tree trunks, or
                        similar substantial barriers.
                      </p>
                    </div>
                  </div>

                  <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-4 border border-emerald-400/40 dark:border-emerald-500/30 mt-4">
                    <p className="text-emerald-800 dark:text-emerald-200">
                      <strong>Note:</strong> Cover bonuses also apply to Resolve
                      saves against attacks and effects that originate from
                      beyond the covering obstacle.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Critical Hits */}
            <section id="critical-hits" className="scroll-mt-24">
              <div className="bg-white/80 dark:bg-stone-800/50 rounded-xl p-8 border border-emerald-500/20 backdrop-blur-sm shadow-sm dark:shadow-none">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="bg-emerald-700 rounded-lg p-2">
                    <LuFlame className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-3xl font-bold text-stone-900 dark:text-white">
                    Critical Hits
                  </h2>
                </div>

                <div className="space-y-4 text-stone-700 dark:text-stone-300 leading-relaxed">
                  <p>
                    Critical hits represent moments of exceptional precision in
                    combat, dealing dramatically increased damage when your
                    attack lands far beyond what was needed to hit.
                  </p>

                  <div className="bg-stone-50 dark:bg-stone-900/50 rounded-lg p-4 border-l-4 border-emerald-500">
                    <h4 className="font-semibold text-emerald-700 dark:text-emerald-300 mb-3">
                      Critical Threat Range
                    </h4>
                    <p className="mb-3">
                      This system uses a{" "}
                      <strong>threshold-based approach</strong> — a critical is
                      triggered not by rolling a specific number, but by how far
                      your attack beats the target number (10 + Evasion). A{" "}
                      <strong>natural 20</strong> is always a critical threat.
                    </p>
                    <div className="bg-stone-200/70 dark:bg-stone-800/70 rounded p-4 mt-3">
                      <p className="font-semibold text-stone-900 dark:text-white mb-2">
                        How It Works:
                      </p>
                      <ol className="list-decimal list-inside space-y-2 ml-4">
                        <li>Roll your attack normally (d20 + Accuracy)</li>
                        <li>
                          If your <strong>total</strong> beats 10 + Evasion by{" "}
                          <strong>10 or more</strong>, it's a critical threat
                        </li>
                        <li>
                          Roll a confirmation roll (another d20 + Accuracy)
                        </li>
                        <li>
                          If the confirmation roll meets 10 + Evasion, the
                          critical hit is confirmed
                        </li>
                      </ol>
                    </div>
                  </div>

                  <div className="bg-amber-50 dark:bg-amber-500/10 rounded-lg p-6 border border-emerald-400/30 dark:border-emerald-500/30">
                    <h4 className="font-semibold text-stone-900 dark:text-white mb-3 text-xl">
                      Critical Damage
                    </h4>
                    <p className="text-emerald-800 dark:text-emerald-200 mb-2">
                      On a confirmed critical hit, roll all damage dice{" "}
                      <strong>twice</strong> and add Might and other modifiers
                      only once.
                    </p>
                    <div className="bg-stone-200/50 dark:bg-stone-800/50 rounded p-3 mt-3 font-mono text-sm">
                      <p className="text-stone-600 dark:text-stone-300">
                        Normal hit with Might 3: 1d8 + 3
                      </p>
                      <p className="text-amber-700 dark:text-amber-300">
                        Critical hit with Might 3: 2d8 + 3
                      </p>
                    </div>
                  </div>

                  <div className="bg-stone-50 dark:bg-stone-900/50 rounded-lg p-4">
                    <h4 className="font-semibold text-emerald-700 dark:text-emerald-300 mb-3">
                      Critical Hit Examples
                    </h4>
                    <div className="space-y-3 text-sm">
                      <div className="bg-stone-100 dark:bg-stone-800/50 rounded p-3">
                        <p className="text-stone-500 dark:text-stone-400 mb-1">
                          Evasion 5 (needs 15) | Attack Roll: 26 total
                        </p>
                        <p className="text-stone-900 dark:text-white">
                          26 − 15 = 11 (exceeds by 10+) →{" "}
                          <span className="text-emerald-700 dark:text-emerald-300">
                            Critical Threat!
                          </span>
                        </p>
                        <p className="text-stone-500 dark:text-stone-400 mt-1">
                          Confirmation Roll: 18 (meets 15) →{" "}
                          <span className="text-amber-700 dark:text-amber-300 font-semibold">
                            Confirmed Critical!
                          </span>
                        </p>
                      </div>
                      <div className="bg-stone-100 dark:bg-stone-800/50 rounded p-3">
                        <p className="text-stone-500 dark:text-stone-400 mb-1">
                          Evasion 8 (needs 18) | Attack Roll: 27 total
                        </p>
                        <p className="text-stone-900 dark:text-white">
                          27 − 18 = 9 (doesn't exceed by 10) →{" "}
                          <span className="text-stone-500 dark:text-stone-300">
                            Normal Hit
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-4 border border-emerald-400/40 dark:border-emerald-500/30 mt-4">
                    <p className="text-emerald-800 dark:text-emerald-200 text-sm">
                      <strong>Improved Critical:</strong> Some weapons, traits,
                      or abilities may lower the threshold for triggering a
                      critical threat — for example, threatening on an excess of
                      8 rather than 10. Check the relevant ability or weapon
                      description for details.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* HP & MP */}
            <section id="hp-mp" className="scroll-mt-24">
              <div className="bg-white/80 dark:bg-stone-800/50 rounded-xl p-8 border border-emerald-500/20 backdrop-blur-sm shadow-sm dark:shadow-none">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="bg-emerald-700 rounded-lg p-2">
                    <LuHeart className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-3xl font-bold text-stone-900 dark:text-white">
                    HP & MP
                  </h2>
                </div>

                <div className="space-y-4 text-stone-700 dark:text-stone-300 leading-relaxed">
                  <p>
                    Two core pools track your character's vitality and magical
                    capacity throughout play.
                  </p>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="bg-stone-50 dark:bg-stone-900/50 rounded-lg p-5 border-l-4 border-emerald-500">
                      <h4 className="font-semibold text-emerald-700 dark:text-emerald-300 mb-2 text-lg">
                        HP — Hit Points
                      </h4>
                      <p className="text-sm">
                        HP represents your character's physical health and
                        capacity to absorb punishment. When you take damage, it
                        comes off your HP. At 0 HP you're downed.
                      </p>
                    </div>

                    <div className="bg-stone-50 dark:bg-stone-900/50 rounded-lg p-5 border-l-4 border-amber-500">
                      <h4 className="font-semibold text-amber-700 dark:text-amber-300 mb-2 text-lg">
                        MP — Mana Points
                      </h4>
                      <p className="text-sm">
                        MP fuels spells, techniques, and other resource-driven
                        abilities. Each ability that costs MP will list how much
                        in its description. Running out of MP limits which
                        abilities you can use, but does not directly harm you.
                      </p>
                    </div>
                  </div>

                  <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-4 border border-emerald-400/40 dark:border-emerald-500/30 mt-2">
                    <p className="text-emerald-800 dark:text-emerald-200 text-sm">
                      Both pools are on your character sheet. Your maximums come
                      from your class, species and gear, and grow every level.
                    </p>
                  </div>
                  <div className="bg-stone-50 dark:bg-stone-900/50 rounded-lg p-4 border-l-4 border-emerald-500">
                    <h4 className="font-semibold text-emerald-700 dark:text-emerald-300 mb-2">
                      Downed
                    </h4>
                    <p className="mb-2">
                      At 0 HP you're downed and can't act. At the start of your
                      next turn, choose one:
                    </p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>
                        <strong>Fall unconscious:</strong> you're out of the
                        fight until someone revives you. Any hit while you're
                        unconscious at 0 HP kills you.
                      </li>
                      <li>
                        <strong>Rally:</strong> roll d20 + Resolve against DC
                        10. On a success you're back up with a quarter of your
                        maximum HP and take your turn. On a failure you fall
                        unconscious. You can rally successfully once per fight.
                      </li>
                    </ul>
                    <p className="mt-2">
                      If the damage left over after you reach 0 HP is at least
                      half your maximum HP, you die outright.
                    </p>
                  </div>
                  <div className="bg-stone-50 dark:bg-stone-900/50 rounded-lg p-4 border-l-4 border-amber-500">
                    <h4 className="font-semibold text-amber-700 dark:text-amber-300 mb-2">
                      Resting
                    </h4>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>
                        <strong>Short rest (about an hour):</strong> regain a
                        quarter of your maximum HP and MP.
                      </li>
                      <li>
                        <strong>Long rest (about 8 hours):</strong> regain all
                        HP and MP. Once every 24 hours.
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            {/* Affinities */}
            <section id="affinities" className="scroll-mt-24">
              <div className="bg-white/80 dark:bg-stone-800/50 rounded-xl p-8 border border-emerald-500/20 backdrop-blur-sm shadow-sm dark:shadow-none">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="bg-emerald-700 rounded-lg p-2">
                    <LuSparkles className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-3xl font-bold text-stone-900 dark:text-white">
                    Affinities
                  </h2>
                </div>

                <div className="space-y-4 text-stone-700 dark:text-stone-300 leading-relaxed">
                  <p>
                    Affinities describe a creature's relationship to specific
                    damage types. They are rare — most creatures have none — but
                    when present they can dramatically change how combat plays
                    out. They usually come from your species, your gear, or a
                    creature's statblock.
                  </p>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="bg-stone-50 dark:bg-stone-900/50 rounded-lg p-4 border-l-4 border-emerald-500">
                      <h4 className="font-semibold text-emerald-700 dark:text-emerald-300 mb-2">
                        Resistance
                      </h4>
                      <p className="text-sm">
                        Damage of the relevant type is <strong>halved</strong>{" "}
                        after Resilience is applied. Resistance is one of the
                        more common affinities and appears on both player traits
                        and certain enemies.
                      </p>
                    </div>

                    <div className="bg-stone-50 dark:bg-stone-900/50 rounded-lg p-4 border-l-4 border-amber-500">
                      <h4 className="font-semibold text-amber-700 dark:text-amber-300 mb-2">
                        Vulnerability
                      </h4>
                      <p className="text-sm">
                        Damage of the relevant type is <strong>doubled</strong>{" "}
                        before Resilience is applied. Vulnerability can turn
                        even modest hits into serious threats.
                      </p>
                    </div>

                    <div className="bg-stone-50 dark:bg-stone-900/50 rounded-lg p-4 border-l-4 border-stone-400 dark:border-stone-500">
                      <h4 className="font-semibold text-stone-700 dark:text-stone-300 mb-2">
                        Immunity
                      </h4>
                      <p className="text-sm">
                        The creature takes <strong>no damage</strong> from the
                        relevant type. Immunity also typically negates any
                        secondary effects of that damage type. It is rare and
                        noteworthy when encountered.
                      </p>
                    </div>

                    <div className="bg-amber-50 dark:bg-amber-500/10 rounded-lg p-4 border border-emerald-400/30 dark:border-emerald-500/30">
                      <h4 className="font-semibold text-stone-900 dark:text-white mb-2">
                        Absorption
                      </h4>
                      <p className="text-sm">
                        Damage of the relevant type is converted to{" "}
                        <strong>healing</strong> instead. The creature recovers
                        HP equal to <strong>half</strong> the damage rolled,
                        before Resilience. Absorption is the rarest affinity.
                      </p>
                    </div>
                  </div>

                  <div className="bg-stone-50 dark:bg-stone-900/50 rounded-lg p-4 border-l-4 border-emerald-500">
                    <h4 className="font-semibold text-emerald-700 dark:text-emerald-300 mb-2">
                      Damage Types
                    </h4>
                    <ul className="space-y-1 text-sm">
                      <li>
                        <strong>Physical:</strong> slashing, piercing,
                        bludgeoning
                      </li>
                      <li>
                        <strong>Energy:</strong> fire, ice, lightning, light,
                        dark
                      </li>
                      <li>
                        <strong>Matter:</strong> earth, water, air, acid
                      </li>
                      <li>
                        <strong>Life and death:</strong> necrotic, blight,
                        poison
                      </li>
                      <li>
                        <strong>Mind:</strong> psychic
                      </li>
                      <li>
                        <strong>Space:</strong> force
                      </li>
                    </ul>
                  </div>
                  <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-4 border border-amber-400/40 dark:border-amber-500/30 mt-2">
                    <p className="text-amber-800 dark:text-amber-200 text-sm">
                      <strong>Note:</strong> Affinities are listed on a
                      creature's statblock or in the relevant trait or feature
                      description. Unless a specific source grants an affinity,
                      assume a creature has none.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}
