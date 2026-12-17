import { describe, expect, it } from "vitest";
import { ITEMS, UNITS, validateLoadout } from "../src";

describe('catalog bounds', () => {
    it('no legal loadout needs a stat floor (hp >= 1, other stats >= 0)', () => {
        const ids = Object.keys(ITEMS);
        expect(ids.length).toBeLessThanOrEqual(16); // checking every combination so the catalog is kept small
        let checked = 0;

        for (const unit of Object.values(UNITS)) {
            for (let mask = 0; mask < 1 << ids.length; mask++) {
                const itemIds = ids.filter((_, i) => mask & (1 << i));
                if (!validateLoadout({ unit: unit.class, itemIds }).valid) continue;

                const raw = { ...unit.base };
                for (const id of itemIds) {
                    const bonus = ITEMS[id]!.bonus;
                    raw.hp += bonus.hp ?? 0;
                    raw.attack += bonus.attack ?? 0;
                    raw.defense += bonus.defense ?? 0;
                    raw.speed += bonus.speed ?? 0;
                }
                const label = `${unit.class} + [${itemIds.join(', ')}]`;
                expect(raw.hp, label).toBeGreaterThanOrEqual(1);
                expect(raw.attack, label).toBeGreaterThanOrEqual(0);
                expect(raw.defense, label).toBeGreaterThanOrEqual(0);
                expect(raw.speed, label).toBeGreaterThanOrEqual(0);
                checked++
            }
        }
        expect(checked).toBeGreaterThan(0);
    });
});