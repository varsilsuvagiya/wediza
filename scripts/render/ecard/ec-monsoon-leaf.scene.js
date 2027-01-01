/* The arrangement: back to front. ang: 0 = right, 90 = down. Tears: [place along leaf, where the tear starts (0 midrib, 1 edge), how wide it opens, window]. */
paper();
const tl = (o, look) => put(grow(o, 0, 0, .82), look), br = (o, look) => put(grow(o, 100, 200, .92), look);
const monTears = (k = 0) => T([.13, .55, .014, [.34, .45, .9]], [.27, .44, .022, [.25, .6, 1.5]], [.41 + k, .38, .026, [.21, .6, 1.6]], [.55 + k, .38, .026, [.22, .5, 1.3]], [.69 + k, .42, .024, [.24, .35, .8]], [.83, .52, .016]);

// ---- top left ----
tl({ type: "banana", x: -8, y: -7, ang: 6, bend: 30, len: 112, w: .145, fold: 12, curl: 42, pitch: [10, -25], tearsL: T([.3, .5, .012], [.52, .3, .016], [.6, .5, .01], [.78, .5, .01]), tearsR: T([.22, .5, .01], [.47, .25, .018], [.56, .55, .008], [.7, .4, .014]), droop: 40 }, { dens: .17, hue: .35, op: 0, gold: .35, veins: 48, seed: 3, wet: 1 });
tl({ type: "fern", x: -4, y: 20, ang: 47, bend: 34, len: 50, w: 14, pairs: 24, pitch: [10, -25] }, { dens: .19, hue: .2, op: 0, gold: .3, seed: 5, wet: 1 });
tl({ type: "banana", x: -6, y: 2, ang: 74, bend: 14, len: 80, w: .15, foldL: 20, foldR: 10, curl: 56, pitch: [18, -38], roll: -12, flip: [-1, .56, .9, 168, .4], tearsL: T([.3, .35, .016], [.5, .5, .012]), tearsR: T([.2, .55, .012], [.36, .2, .022], [.43, .5, .01], [.6, .25, .022], [.67, .55, .008], [.82, .5, .01]), droop: 50, scatter: 16 }, { dens: .62, hue: .55, op: .84, gold: 1, veins: 50, seed: 2, sk: .5, sr: 2.2 });
tl({ type: "monstera", x: 13, y: -1, ang: 40, bend: 18, len: 46, w: .56, fold: 16, curl: 54, pitch: [14, -30], roll: 8, tearsL: monTears(), tearsR: monTears(.02), nv: 160, round: .2, scatter: 6, stem: { x: -6, y: -16, z: .5, ang: 30, bend: 14, len: 24, r0: .7, r1: .5 } }, { dens: .9, hue: .68, op: .95, gold: 1, seed: 8, sk: .62, sr: 2.4 });

// ---- bottom right ----
br({ type: "banana", x: 106, y: 212, ang: 262, bend: -10, len: 76, w: .155, fold: 12, curl: 44, pitch: [10, -28], tearsL: T([.25, .5, .012], [.46, .3, .018], [.54, .5, .01], [.72, .4, .014]), tearsR: T([.4, .4, .014], [.6, .5, .01]), droop: 40 }, { dens: .17, hue: .4, op: 0, gold: .35, veins: 46, seed: 13, wet: 1 });
br({ type: "banana", x: 92, y: 214, ang: 204, bend: -16, len: 98, w: .14, fold: 12, curl: 44, pitch: [14, -30], tearsL: T([.3, .5, .014], [.6, .4, .014]), tearsR: T([.33, .45, .014], [.55, .3, .018], [.64, .5, .01], [.78, .5, .012]), droop: 40 }, { dens: .24, hue: .25, op: .1, gold: .45, veins: 46, seed: 15, wet: 1 });
br({ type: "monstera", x: 101, y: 203, ang: 201, bend: 16, len: 56, w: .55, fold: 15, curl: 52, pitch: [12, -32], roll: -8, tearsL: monTears(.02), tearsR: monTears(), nv: 160, round: .2, scatter: 6, stem: { x: 126, y: 210, z: .5, ang: 196, bend: 5, len: 27, r0: .7, r1: .5 } }, { dens: .85, hue: .7, op: .93, gold: 1, seed: 21, sk: .6, sr: 2.4 });
br({ type: "fern", x: 74, y: 206, ang: 190, bend: 26, len: 78, w: 14, pairs: 25, pitch: [14, -30] }, { dens: .72, hue: .45, op: .9, gold: 1, seed: 25, sk: .5, sr: 1.8 });

drop(24, 10.5, 1.9, 1.12, 20); drop(6.6, 30.5, 1.3, 1.15, 10); drop(74, 187, 2, 1.1, 60); drop(88, 183, 1.2);

quad(pOut, null, [W, H], { bg: cur }, {}); window.done = true;
