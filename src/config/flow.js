import { translate } from "../lib/i18n";

// The setup steps before the game, shown in the header of each screen's card.
export const STEPS = 4;
export const stepLabel = (n) => translate("step", { n, total: STEPS });
