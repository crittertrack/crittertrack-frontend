// What there is to do in an enclosure, for the page that opens after scanning its QR code.
import { getAssignedDietSupply } from './feedingDisplay';
import { convertFeedingQuantity, getCanonicalFeedingUnit } from './feedingUnits';
import { isDeadStatus } from './constants';
import { daysUntilTaskDue } from './taskDue';

const HOUR = 3600000;
const isToday = (value, now) => new Date(value).toDateString() === now.toDateString();

/** The living animals that are in this enclosure now. */
export const occupantsOf = (animals, enclosureId) => animals.filter((a) => String(a.enclosureId || '') === String(enclosureId)
    && !a.isViewOnly && !a.archived && a.isOwned !== false && !isDeadStatus(a.status) && !['Rehomed', 'Sold'].includes(a.status));

/** With a feeding schedule: when it is due. Without one: when the animal was not fed today. */
export const needsFeeding = (animal, now = new Date()) => {
    if (!animal.lastFedDate || Number.isNaN(new Date(animal.lastFedDate).getTime())) return true;
    if (Number(animal.feedingIntervalHours) > 0) return now - new Date(animal.lastFedDate) >= Number(animal.feedingIntervalHours) * HOUR;
    return !isToday(animal.lastFedDate, now);
};

/** The food from the stock that belongs to this animal: { supplyId, quantity, quantityUnit }, without a quantity when that is not usable. */
export const foodOf = (animal, supplies) => {
    const supply = supplies.find((s) => s.category === 'Food' && getAssignedDietSupply(animal.dietSupplies, s));
    if (!supply) return null;
    const assigned = getAssignedDietSupply(animal.dietSupplies, supply);
    const stockUnit = getCanonicalFeedingUnit(supply.unit);
    const unit = getCanonicalFeedingUnit(assigned.unit || supply.unit);
    const quantity = Number(assigned.quantity);
    const usable = quantity > 0 && Number.isFinite(quantity) && convertFeedingQuantity(1, unit, stockUnit || unit) !== null;
    return { supplyId: supply._id, ...(usable && { quantity, quantityUnit: unit }) };
};

/** Tasks that are due first; those without a schedule last. */
export const byDue = (tasks) => [...(tasks || [])].sort((a, b) => {
    const [first, second] = [a, b].map((task) => daysUntilTaskDue(task) ?? Infinity);
    return first === second ? 0 : first - second;
});
