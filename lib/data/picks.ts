import { getDest } from "./destinations";

export const DOMESTIC_PICKS = ["gangneung", "busan", "jeju", "gyeongju"].map(getDest);
export const OVERSEAS_PICKS = ["osaka", "bangkok", "paris", "newyork"].map(getDest);
