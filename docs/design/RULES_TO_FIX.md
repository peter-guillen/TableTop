# Game rules to fix

Numbers 59 to 77 belong to the same series as [ROADMAP.md](../../ROADMAP.md).

From an audit of the rules, the code and the live game data (2026-12-09). **Every fix here is a suggestion: none has been decided yet (Peter).** Suggested order: 59, 60, 65, 66 and 72 first, because players meet them in their first session. § means a section of [GAME_RULES.md](GAME_RULES.md).

Changes to live items, powers or conditions need an update script that Peter runs. Never re-seed the live database.

## Rules that contradict each other

| # | Problem | Suggested fix |
| --- | --- | --- |
| 59 | **Weapon damage.** §1 says weapons add no damage without a rider, but ordinary weapons have damage dice (Longsword 1d8). Read strictly, Slash deals 2d8 | Remove the dice from ordinary weapons, and keep real riders such as Flametongue's fire |
| 60 | **Fancy armor doesn't protect.** Steel Mail gives +1 Resilience. Dragonscale Cuirass, Shackled Plate, Aegis of the Sunborn Line and Husk of the Devoured King give none | Give each its material's baseline (BALANCE_ITEMS B4) |
| 61 | **Armor and weapon proficiencies do nothing.** Class pages show them, but no rule uses them. All six classes have the same list, and the Rogue's doesn't cover their Rapier | Remove both and keep skill proficiencies. Touches the model, the client types and the form |
| 62 | **Mana for muscle.** §7 says MP fuels magic, but Power Strike and Sprint cost MP, while tier 3 and 4 techniques cost none | Describe MP as energy, not magic |
| 63 | **"Traits can't grant cover"** (§6 and the rules page), but the Ranger trait Fieldcraft does (open question PQ-19) | Allow cover that someone physically builds |
| 64 | **Round 1 Momentum.** §4 sets a limit on extra Major Actions, and also says the limit is no longer needed | Delete the outdated line |

## Rules that do nothing

| # | Problem | Suggested fix |
| --- | --- | --- |
| 65 | **Rally or fall unconscious.** Rallying is free, and failing only means unconscious, so there's never a reason not to try | Make the rally automatic, or give failure a cost |
| 66 | **Evasion penalties at Evasion 0.** Evasion can't go below 0, and four of the six classes start there. Stunned's -2 does nothing to them | Give attackers a bonus instead |
| 67 | **Deafened's -2 Initiative.** Initiative is rolled once, when combat starts | Drop it |
| 68 | **Hamstring and Hamstring Cut** cost and deal the same, but Hamstring Cut's effect is much stronger | Delete Hamstring |
| 69 | **Two-handed weapons** get nothing for using both hands. The Longsword is tagged heavy and still leaves room for a shield | Add a two-handed bonus, or take "heavy" off the Longsword |

## Rules that feel arbitrary

| # | Problem | Suggested fix |
| --- | --- | --- |
| 70 | **Iron beats steel.** Iron armor gives +2 Resilience (and -1 Evasion), steel +1, though iron is "cheap and crude" | Swap them |
| 71 | **Willpower dodges fireballs.** Every save uses Resolve, so the Rogue is the worst at avoiding explosions | Use Evasion against area damage. The biggest change here: it affects every class's balance, so discuss it on its own first |
| 72 | **Basic actions are locked.** Dodge takes a trait slot, Shove and Trip need certain weapons, and no rule trades a Major Action for movement | Let everyone Dodge, Shove, Trip and run |
| 73 | **One shared property unlocks a technique,** so a thrown dagger can use Rain of Ruin and a Quarterstaff can Impale | Tighten the worst cases |
| 74 | **Waking a sleeping ally** takes damage, and a melee hit on a sleeper is a critical threat | An ally can wake them with a Minor Action |
| 75 | **Shouts are spells,** so Battle Cry can be dispelled and can't be used in beast form | Exempt shouts |
| 76 | **Stat gains ignore the class.** All four martial classes gain Might and Resilience, so Rogues never gain Accuracy. Classless characters start one combat stat point short (open question CL-3) | Raise each class's main stats, and add the missing point |

## Rules that are missing

| # | What |
| --- | --- |
| 77 | **Surprise, "fast pace" travel and Initiative ties.** Traits or items mention them, but no rule defines them |

**Leave alone,** Peter chose these: Might adding to spells, free healing rituals between fights, and healing a fire-absorbing ally with your own Fireball.
