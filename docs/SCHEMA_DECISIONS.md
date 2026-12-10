# Schema decisions

MongoDB can store related data inside a record (embed it) or store only its id and look it up (reference it). These are the choices behind RPGHub's main records, and what each one costs.

The question asked each time: **does this data belong to one record, or is it shared?** Data that belongs to one record is embedded. Data that is shared, and should change everywhere at once, is referenced. History is the exception: it's shared data that must *not* change, so it's copied.

| Data | Stored as | Why |
| --- | --- | --- |
| A power's conditions | Reference | One definition, used by many powers |
| A power's healing, damage and stat effects | Embedded | Means nothing without the power |
| A character's species, class, powers and gear | Reference | Balance changes should reach every character |
| Activity log entries | Copy | History must not change |

## 1. Conditions are their own records

**Before:** each spell carried its own copy of a condition, with the target and duration mixed in.

**Now:** `Condition` is a separate collection holding the name and the rules text. A power stores the condition's id, plus what is particular to that power: how long it lasts.

**Why:** "stunned" has to mean the same thing in every power. With copies, fixing its wording would have meant editing every power that used it.

**Cost:** a second lookup to show a power's conditions.

Code: [`condition.model.js`](../server/domains/conditions/condition.model.js), `conditions` in [`power.model.js`](../server/domains/powers/power.model.js)

## 2. A power's effects are embedded, in separate lists

**Decision:** `healthEffects`, `statModifiers` and `conditions` are three lists inside the power, instead of one list of general "effects".

**Why:** an effect is never used without its power, so reading a power should bring them along. They are separate because they have different fields. In one shared list most fields would be optional, and the database couldn't say which ones a given effect needs. Buffs and debuffs do share a list: they are the same thing with a plus or a minus sign.

**Cost:** a new kind of effect means a new list, and a change to the form and the details page.

Code: [`power.model.js`](../server/domains/powers/power.model.js)

## 3. Characters point at the live library

**Decision:** a character stores the ids of its species, background, class, items and powers, not copies of them. Totals such as maximum HP aren't saved either. They are added up from those records each time.

**Why:** the game is still being balanced. When a sword or a class changes, every character should follow without a script to update them.

**Cost:**
- A change can leave a character breaking a rule, for example when one of its powers now needs a higher level. The rules only run when the build changes, so the player can still rename the character or lower its HP.
- A deleted power disappears from the characters that had it.
- The character sheet needs the library loaded to show anything.

Code: [`character.model.js`](../server/domains/characters/character.model.js), [`characterStats.ts`](../client/src/features/characters/characterStats.ts)

## 4. The activity log keeps copies

**Decision:** each entry stores the record as it was before and after the change. It references only the user who made it.

**Why:** a log that looked up the live record would show today's version of an old change, and nothing at all for a deletion. Copies keep the history true.

**Cost:** entries are bigger, and the copies can hold more than a reader should see. The activity page therefore gets only the record's name, the action, the username and the time.

Code: [`activity.model.js`](../server/domains/activity/activity.model.js), [`activity.controller.js`](../server/domains/activity/activity.controller.js)
