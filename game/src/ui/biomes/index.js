import { CUPS } from '../../data/cups.js';
import { drawCitrusCoast } from './citrusCoast.js';
import { drawPaperbarkDowns } from './paperbarkDowns.js';
import { drawBlueglassRidge } from './blueglassRidge.js';
import { drawMallowFields } from './mallowFields.js';

const CUP_SCENERY = {
  sunwash: drawCitrusCoast,
  paperbark: drawPaperbarkDowns,
  bluehour: drawBlueglassRidge,
  wildflower: drawMallowFields,
};

export function drawCupScenery(ctx, track) {
  const cup = CUPS.find((item) => item.id === track.cup) ?? CUPS[0];
  const drawScenery = CUP_SCENERY[cup.id] ?? drawCitrusCoast;
  drawScenery(ctx, cup.colors);
}
