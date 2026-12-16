import {initial} from "./data.js";
import {firstGlassEngine, glassFields} from "./glass-fields.js";
import {applyCut} from "./liquid-cut.js";

// Keep the six full looks separate from the non-destructive finish shortcuts.
const recipes = [
  ["Siamese Supernovas", "Abalone",
    ["#110047","#4711c6","#ff1aaf","#ff7096","#ffe990","#8cfcfe","#00eacc","#1ab3ff"], {}],
  ["Gummy Plumbing", "Blown sugar",
    ["#061642","#0afef4","#0ad97f","#cdff37","#ff5d31","#ff1464","#7200fe"],
    {complexity:33,scale:18,colorRepeat:23}],
  ["Cathedral Feedback", "Mercury wells",
    ["#310053","#fb217f","#ff9f55","#f3ff8a","#ff2dc4","#7410dc"],
    {complexity:33,warp:56,scale:42}],
  ["Mother of Everything", "Abalone",
    ["#6687e8","#ffefff","#ff99f3","#d6ffff","#fffcc4","#78e6c0","#9051b7"],
    {warp:45,scale:17,brightness:62}],
  ["Venetian Blind Acid Test", "Knife pleats",
    ["#0d0646","#248aff","#3afff9","#eeff35","#fd2c99","#650095"],
    {scan:23,complexity:55}],
  ["Bubble Wrap Rapture", "Blown sugar",
    ["#371352","#ff46ba","#ffe3b2","#fffaca","#2afbee","#3124da"],
    {complexity:68,scale:65,warp:23}],
];

export const glassLooks = recipes.map(([name,finish,colors,settings],i) => ({
  name, family:"Liquid Cut", note:glassFields[i].name+" × "+finish,
  state: applyCut({
    ...initial, engine:firstGlassEngine+i, palette:-1, colors, split:6,
    scale:34, grain:3, scan:6, glitch:6, complexity:42, warp:58, seed:893463737,
    ...settings,
  },finish),
}));
export const suggestedCut = id => glassLooks[id-firstGlassEngine]?.state.cutMode;
