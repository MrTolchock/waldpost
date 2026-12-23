/* What time of year it is, by the device's own calendar. */

/** Where the Tannenbaum stands: on the grass to the right of the den's door. */
export const CHRISTMAS_TREE = {x: 6, z: -6.2, r: 1.25};
/** Every year from the first of December to the tenth of January, both days included. */
export const christmasTime = (date = new Date()) => date.getMonth() === 11 || (date.getMonth() === 0 && date.getDate() <= 10);
