import { TRACK_METERS } from '../config.js';
import { CUPS } from '../data/cups.js';
import { makeRandom } from '../random.js';
import { paintRaceSurface, paintTimingLine } from '../tracks/asphalt.js';
import { placeBrakeBoards } from '../tracks/cornerFurniture.js';
import { CIRCUIT_SCALE } from '../tracks/geometry.js';
import { drawLandscape } from './primitives.js';
import { buildIslandShore, moorRegattaBoats, WORLD_EDGE } from './biomes/islandShore.js';
import { plantTrackside } from './biomes/circuitGardens.js';
import { drawTeapotPavilion } from './biomes/teapotPavilion.js';
import { buildSpectatorStand } from './biomes/raceSpectators.js';

let activeTrack;
let artwork;

function paintTrackDistrict(ctx, track, geometry) {
  const rng = makeRandom([...track.id].reduce((hash, ch) => hash * 31 + ch.charCodeAt(0), 1));
  if (track.cup === 'sunwash') {
    const island = buildIslandShore(ctx, geometry, rng);
    moorRegattaBoats(ctx, geometry, island, rng);
  } else {
    const cup = CUPS.find(item => item.id === track.cup);
    ctx.fillStyle = cup.colors.land;
    ctx.fillRect(WORLD_EDGE.x, WORLD_EDGE.y, WORLD_EDGE.width, WORLD_EDGE.height);
    ctx.save();
    ctx.scale(CIRCUIT_SCALE, CIRCUIT_SCALE);
    drawLandscape(ctx, track);
    ctx.restore();
  }
  plantTrackside(ctx, track, geometry, rng);
  for (const corner of track.corners) {
    buildSpectatorStand(ctx, geometry, corner.board - .014, -1, rng);
  }
  if (track.id === 'teapot') drawTeapotPavilion(ctx, geometry);
  paintRaceSurface(ctx, track, geometry, rng);
  paintTimingLine(ctx, geometry);
  placeBrakeBoards(ctx, geometry, track, TRACK_METERS);
}

export function drawTrackArtwork(ctx, track, geometry) {
  if (track !== activeTrack) {
    artwork ??= document.createElement('canvas');
    artwork.width = WORLD_EDGE.width;
    artwork.height = WORLD_EDGE.height;
    const layer = artwork.getContext('2d', { alpha: false });
    layer.translate(-WORLD_EDGE.x, -WORLD_EDGE.y);
    paintTrackDistrict(layer, track, geometry);
    activeTrack = track;
  }
  ctx.drawImage(artwork, WORLD_EDGE.x, WORLD_EDGE.y);
}

export function drawTrackEmblem(ctx, track, x, y, size = 72) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 100, size / 100);
  ctx.fillStyle = '#f6e9c5';
  ctx.beginPath(); ctx.arc(50, 50, 47, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#435d62'; ctx.lineWidth = 4; ctx.stroke();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  if (track.id === 'teapot') drawTeapotEmblem(ctx);
  else if (track.id === 'seahorse') drawSeahorseEmblem(ctx);
  else if (track.id === 'anchor') drawAnchorEmblem(ctx);
  else if (track.id === 'fox') drawFoxEmblem(ctx);
  else if (track.id === 'boot') drawBootEmblem(ctx);
  else if (track.id === 'keyhole') drawKeyholeEmblem(ctx);
  else if (track.id === 'comet') drawCometEmblem(ctx);
  else if (track.id === 'guitar') drawGuitarEmblem(ctx);
  else if (track.id === 'windmill') drawWindmillEmblem(ctx);
  else if (track.id === 'moth') drawMothEmblem(ctx);
  else if (track.id === 'lantern') drawLanternEmblem(ctx);
  else if (track.id === 'paperkite') drawKiteEmblem(ctx);
  ctx.restore();
}

function emblemStroke(ctx, color = '#294851', width = 6) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.fillStyle = color;
}

function drawTeapotEmblem(ctx) {
  emblemStroke(ctx, '#be6848', 6);
  ctx.beginPath(); ctx.roundRect(28, 36, 43, 32, 12); ctx.fill();
  ctx.beginPath(); ctx.arc(25, 51, 14, -1.2, 1.2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(70, 41); ctx.lineTo(86, 29); ctx.lineTo(78, 53); ctx.fill();
  ctx.beginPath(); ctx.roundRect(35, 29, 29, 6, 3); ctx.fill();
  ctx.beginPath(); ctx.arc(50, 25, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f4e8cb'; ctx.fillRect(32, 63, 35, 5);
}

function drawSeahorseEmblem(ctx) {
  emblemStroke(ctx, '#34899a', 7);
  ctx.beginPath(); ctx.arc(50, 52, 21, -.6, Math.PI * 1.75); ctx.stroke();
  ctx.beginPath(); ctx.arc(49, 53, 9, 0, Math.PI * 1.85); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(66, 37); ctx.lineTo(76, 24); ctx.lineTo(82, 36); ctx.lineTo(69, 44); ctx.fill();
  ctx.beginPath(); ctx.moveTo(28, 62); ctx.lineTo(17, 69); ctx.lineTo(24, 75); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(37, 34); ctx.lineTo(44, 19); ctx.lineTo(51, 35); ctx.fill();
}

function drawAnchorEmblem(ctx) {
  emblemStroke(ctx, '#385c70', 8);
  ctx.beginPath(); ctx.moveTo(50, 30); ctx.lineTo(50, 73); ctx.stroke();
  ctx.beginPath(); ctx.arc(50, 22, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(32, 39); ctx.lineTo(68, 39); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(22, 58); ctx.quadraticCurveTo(23, 83, 43, 77); ctx.lineTo(50, 68); ctx.lineTo(57, 77); ctx.quadraticCurveTo(77, 83, 78, 58); ctx.stroke();
}

function drawFoxEmblem(ctx) {
  emblemStroke(ctx, '#bb6845', 5);
  ctx.beginPath(); ctx.moveTo(24, 43); ctx.lineTo(20, 21); ctx.lineTo(41, 32); ctx.lineTo(59, 32); ctx.lineTo(80, 21); ctx.lineTo(76, 43); ctx.lineTo(68, 68); ctx.lineTo(50, 81); ctx.lineTo(32, 68); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f3e9d0';
  ctx.beginPath(); ctx.moveTo(35, 57); ctx.lineTo(50, 48); ctx.lineTo(50, 72); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(65, 57); ctx.lineTo(50, 48); ctx.lineTo(50, 72); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#294851';
  ctx.beginPath(); ctx.arc(39, 46, 3, 0, Math.PI * 2); ctx.arc(61, 46, 3, 0, Math.PI * 2); ctx.fill();
}

function drawBootEmblem(ctx) {
  emblemStroke(ctx, '#76583e', 4);
  ctx.beginPath(); ctx.moveTo(30, 18); ctx.lineTo(57, 18); ctx.lineTo(58, 49); ctx.quadraticCurveTo(60, 62, 75, 67); ctx.lineTo(85, 75); ctx.lineTo(82, 83); ctx.lineTo(24, 83); ctx.quadraticCurveTo(17, 79, 22, 71); ctx.lineTo(36, 58); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#f4d891'; ctx.lineWidth = 4;
  for (const y of [29, 38, 47]) { ctx.beginPath(); ctx.moveTo(34, y); ctx.lineTo(54, y); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(24, 76); ctx.lineTo(80, 76); ctx.stroke();
}

function drawKeyholeEmblem(ctx) {
  emblemStroke(ctx, '#79633f', 4);
  ctx.beginPath(); ctx.arc(50, 35, 24, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(41, 51); ctx.lineTo(59, 51); ctx.lineTo(64, 79); ctx.lineTo(36, 79); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f5eac8'; ctx.beginPath(); ctx.arc(50, 34, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(46, 34, 8, 31);
  ctx.fillStyle = '#79633f'; ctx.fillRect(36, 68, 7, 9); ctx.fillRect(57, 68, 7, 9);
}

function drawCometEmblem(ctx) {
  emblemStroke(ctx, '#4b83a2', 5);
  ctx.beginPath(); ctx.moveTo(68, 28); ctx.lineTo(31, 21); ctx.lineTo(48, 40); ctx.lineTo(20, 58); ctx.lineTo(58, 54); ctx.lineTo(73, 76); ctx.lineTo(69, 50); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f1c75d'; ctx.beginPath(); ctx.arc(57, 42, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff6d9'; ctx.beginPath(); ctx.arc(57, 42, 7, 0, Math.PI * 2); ctx.fill();
}

function drawGuitarEmblem(ctx) {
  emblemStroke(ctx, '#a15b43', 4);
  ctx.beginPath(); ctx.ellipse(43, 62, 20, 23, 0, 0, Math.PI * 2); ctx.ellipse(58, 48, 15, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(56, 45); ctx.rotate(-.65); ctx.fillRect(-5, -37, 10, 37); ctx.fillRect(-9, -40, 18, 7); ctx.restore();
  ctx.fillStyle = '#f4ddb2'; ctx.beginPath(); ctx.arc(47, 59, 7, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#f5e7c7'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(56, 8); ctx.lineTo(44, 82); ctx.moveTo(61, 10); ctx.lineTo(49, 83); ctx.stroke();
}

function drawWindmillEmblem(ctx) {
  emblemStroke(ctx, '#688756', 5);
  ctx.fillStyle = '#c98748'; ctx.beginPath(); ctx.moveTo(40, 48); ctx.lineTo(60, 48); ctx.lineTo(66, 80); ctx.lineTo(34, 80); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(50, 19); ctx.lineTo(50, 50); ctx.moveTo(25, 35); ctx.lineTo(75, 35); ctx.stroke();
  for (const angle of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
    ctx.save(); ctx.translate(50, 35); ctx.rotate(angle);
    ctx.beginPath(); ctx.moveTo(-4, -5); ctx.lineTo(-10, -32); ctx.lineTo(10, -32); ctx.lineTo(4, -5); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(50, 35, 5, 0, Math.PI * 2); ctx.fillStyle = '#f0c75e'; ctx.fill();
}

function drawMothEmblem(ctx) {
  emblemStroke(ctx, '#8c668e', 5);
  ctx.beginPath(); ctx.ellipse(34, 39, 17, 26, -.65, 0, Math.PI * 2); ctx.ellipse(66, 39, 17, 26, .65, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(34, 65, 13, 17, .7, 0, Math.PI * 2); ctx.ellipse(66, 65, 13, 17, -.7, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#f5e7ca'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(50, 27); ctx.lineTo(50, 81); ctx.moveTo(47, 29); ctx.quadraticCurveTo(31, 12, 27, 18); ctx.moveTo(53, 29); ctx.quadraticCurveTo(69, 12, 73, 18); ctx.stroke();
  ctx.fillStyle = '#f0ce79'; ctx.beginPath(); ctx.arc(50, 52, 5, 0, Math.PI * 2); ctx.fill();
}

function drawLanternEmblem(ctx) {
  emblemStroke(ctx, '#598878', 5);
  ctx.beginPath(); ctx.moveTo(38, 28); ctx.lineTo(62, 28); ctx.lineTo(70, 39); ctx.lineTo(66, 72); ctx.lineTo(34, 72); ctx.lineTo(30, 39); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f4cc69'; ctx.beginPath(); ctx.roundRect(39, 38, 22, 26, 5); ctx.fill();
  ctx.strokeStyle = '#294851'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(50, 28, 14, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(40, 77); ctx.lineTo(60, 77); ctx.stroke();
}

function drawKiteEmblem(ctx) {
  emblemStroke(ctx, '#c05f63', 5);
  ctx.beginPath(); ctx.moveTo(50, 14); ctx.lineTo(82, 44); ctx.lineTo(50, 70); ctx.lineTo(18, 44); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#fff1c7'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(50, 16); ctx.lineTo(50, 69); ctx.moveTo(19, 44); ctx.lineTo(81, 44); ctx.stroke();
  ctx.strokeStyle = '#526f78'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(50, 69); ctx.quadraticCurveTo(70, 79, 57, 84); ctx.quadraticCurveTo(43, 89, 61, 95); ctx.stroke();
  ctx.fillStyle = '#e9c968'; ctx.beginPath(); ctx.moveTo(56, 79); ctx.lineTo(64, 82); ctx.lineTo(58, 86); ctx.closePath(); ctx.fill();
}
