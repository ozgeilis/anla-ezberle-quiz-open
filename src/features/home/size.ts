/** How much room Home has: small phones, ordinary ones and tall ones. */
export type HomeSize = "small" | "medium" | "large";
export const homeSize = (height: number): HomeSize =>
  height < 500 ? "small" : height < 670 ? "medium" : "large";
