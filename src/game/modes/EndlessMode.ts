/** Traffic thickens the further you ride, then levels off. */
export const endlessDensity = (distance: number) => Math.min(3.4, 1.4 + distance / 3500);
export const nextMilestone = (distance: number) => Math.floor(distance / 1000) + 1;
