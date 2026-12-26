// The drawing code consumes a projected roster. It has no access to private ledger state.
import {
  stageGoals,
  pink,
  pine,
  art,
  at,
  flat,
  rect,
  path,
  el,
  cottage,
  repeat,
  ink,
  skyWash,
  skyDisk,
  tintFor,
  pet,
  svg,
  landscapes,
  blossom,
} from "./model.mjs";
let roomSerial = 0;
export const times = ["새벽", "아침", "낮", "저녁", "밤"];
function fence(x, y, s) {
  return at(
    x,
    y,
    rect(0, -13, 66, 6, "#f2c397", 2) +
      repeat(5, (i) =>
        at(
          i * 15,
          0,
          path("M0 0V-17L4-21L8-17V0Z", "#ffe4bf") +
            (s === 3 ? rect(-1, -21, 10, 6, "white", 3) : ""),
        ),
      ),
  );
}
function lantern(x, y) {
  return at(
    x,
    y,
    flat(el(0, -51, 22, 22, "#ffdc794d") + el(0, -51, 15, 15, "#ffe8a477")) +
      rect(-2, -46, 4, 46, "#a79dbe") +
      rect(-6, -4, 12, 5, "#a399b8") +
      path("M-9-59H9L6-43H-6Z", "#ffe98f") +
      path("M-12-59L0-69L12-59Z", "#fff9fd") +
      flat(el(-3, -53, 2, 4, "white")),
  );
}
function snowFriend() {
  return at(
    55,
    240,
    flat(el(0, 0, 30, 5, "#aca4cf59")) +
      path("M-13-20L-28-31M-24-28L-24-34M14-20L26-32L27-39M26-32H32") +
      el(0, -15, 18, 16, "#f7fbff") +
      el(0, -39, 15, 14, "white") +
      rect(-15, -29, 30, 7, "#f3939e") +
      rect(6, -25, 7, 14, "#f3939e", 2) +
      path("M-15-46Q-14-67 0-65Q14-64 15-46Z", "#e091a6") +
      el(1, -66, 4, 4, "white") +
      rect(-17, -51, 34, 7, "#fff3df") +
      flat(
        el(-6, -39, 1.5, 2, ink) +
          el(5, -39, 1.5, 2, ink) +
          el(-9, -34, 3, 1.7, pink) +
          el(9, -34, 3, 1.7, pink) +
          path("M-1-38L7-35L-1-34Z", "#f89c56") +
          el(-1, -15, 2, 2, ink) +
          el(-1, -8, 2, 2, ink),
      ),
  );
}
function pond() {
  const duck =
    path("M-4-7Q-11-17-1-17Q6-17 5-9L14-11Q15 1 1 0Q-10-1-4-7Z", "#ffdf87") +
    path("M-6-12L-11-10L-6-9Z", "#ffae83") +
    flat(el(-2, -13, 1, 1, ink));
  const bank =
    "M-49 2C-56-13-29-11-24-17C-11-27 3-24 16-17C26-13 42-18 48-7C59 8 28 17 9 13C-15 9-41 21-49 2Z";
  return (
    path(bank, "#84c4d9") +
    flat(
      at(0, 3, path(bank, "#a6def1"), 0.9) +
        rect(-40, 3, 14, 2, "white", 1) +
        rect(11, 7, 15, 2, "#ddfbff", 1) +
        rect(28, -7, 11, 2, "white", 1),
    ) +
    at(-18, 2, duck, 1.15) +
    at(6, 3, duck, 0.78) +
    at(24, 1, duck, 0.67) +
    path("M34-12L33-26M41-10L45-22") +
    rect(30, -32, 6, 12, "#c58f60", 3) +
    rect(42, -26, 5, 10, "#dfac72", 3) +
    path("M29-10Q26-18 23-20Q34-19 36-11Q43-18 50-16L43-10", "#82c17a")
  );
}
function festival(w = 460) {
  const cord = path("M0 0Q108 57 230 2Q350 57 460 0");
  return (
    `<g transform="scale(${w / 460} 1)">${cord}</g>` +
    repeat(18, (i) => {
      const n = (i % 9) / 8,
        x = ((12 + n * 205 + (i >= 9 ? 230 : 0)) * w) / 460,
        y = 11 + 89 * n * (1 - n);
      return (
        flat(el(x, y, 9, 9, "#ffeca12e")) +
        el(x, y, 3.8, 5, ["#fff3a2", "#ffc3c3", "#cceccd"][i % 3])
      );
    })
  );
}
const ornaments = [
  ["꽃수레", "벚꽃나무", "봄꽃 축제"],
  ["파라솔", "레몬 나무", "여름 등불 축제"],
  ["호박 바구니", "단풍나무", "가을 수확제"],
  ["목도리 눈사람", "별빛 트리", "겨울 불빛 축제"],
];
function gardenTrunk() {
  return (
    path(
      "M-7 0Q-2-8-5-18L-16-29L-12-31L-2-24L2-35L6-32L5-24L15-31L18-28L4-16Q2-7 7 0Z",
      "#bf8761",
    ) + flat(path("M-4-2Q0-9-2-18L0-16L0-2Z", "#edb582"))
  );
}
function leafPair(x, y, color, scale = 1) {
  return at(x, y, path("M0 0Q-7 0-7-6Q-1-6 0 0Q1-8 8-7Q7 0 0 0", color), scale);
}
function springCherry(p, festive) {
  const cream = festive ? "#fffdf9" : "#fffcef",
    shade = festive ? "#f8c7cd" : "#f8e2c2";
  const crown =
    "M-21-26C-37-25-39-43-29-47Q-30-58-17-57C-14-71 4-74 10-63Q24-67 25-53C38-50 38-33 28-31Q25-21 13-24Q6-17-4-23Q-16-17-21-26Z";
  return (
    gardenTrunk() +
    path(crown, festive ? shade : p.low) +
    flat(
      path(
        "M-30-37Q-32-46-23-46Q-20-58-7-55Q4-64 12-52Q28-54 30-38Q27-26 16-30Q8-21-4-29Q-13-23-20-32Q-27-29-30-37",
        festive ? cream : "#bddf85",
      ) +
        path(
          "M-32-42Q-31-47-26-47Q-26-57-15-54C-13-69 4-71 9-60Q22-64 23-51Q34-49 32-39Q30-32 21-35Q15-28 7-34Q-2-27-10-36Q-15-31-21-36Q-30-32-32-42Z",
          shade,
        ) +
        path(
          "M-32-42Q-31-47-26-47Q-26-57-15-54C-13-69 4-71 9-60Q22-64 23-51Q34-49 32-39Q28-36 21-40Q14-32 7-40Q-4-31-9-41Q-14-37-21-41Q-28-36-32-42Z",
          cream,
        ) +
        leafPair(-15, -48, "#93c46b", 0.8) +
        leafPair(14, -38, "#93c46b", 0.79) +
        leafPair(7, -55, "#b5d873", 0.64) +
        at(-19, -34, blossom("#fff"), 0.5) +
        at(5, -31, blossom("#fff"), 0.43) +
        at(22, -32, blossom("#fff"), 0.29) +
        el(-5, -47, 2, 2, "#ffb697") +
        el(0, -50, 1.6, 1.6, "#ffd385") +
        el(22, -44, 1.6, 1.6, "#ffb697") +
        el(-26, -44, 1.7, 1.7, "#ffcd82") +
        el(-5, -59, 1.5, 1.5, "#f9c4ab") +
        el(-17, -2, 3, 1.5, cream) +
        el(11, -4, 2.2, 1.3, cream),
    )
  );
}
function summerOak(p, festive) {
  const crown =
    "M-15-23C-35-24-39-36-28-47Q-25-55-16-57C-10-76 12-76 16-59Q29-57 27-44C39-34 30-19 15-21Q10-15 1-21Q-8-16-15-23Z";
  return (
    gardenTrunk() +
    path(crown, "#398f71") +
    flat(
      path(
        "M-32-34Q-33-41-26-45Q-24-57-15-55C-10-72 9-73 14-58Q27-56 25-43Q34-37 30-28Q25-23 19-26Q11-19 3-26Q-7-18-15-28Q-27-23-32-34Z",
        p.foliage,
      ) +
        path(
          "M-31-37Q-31-42-25-45Q-25-57-15-55C-10-72 9-73 14-58Q27-56 25-43Q20-36 12-40Q6-31-5-37Q-13-30-20-37Q-25-33-31-37Z",
          "#89d47b",
        ) +
        path(
          "M-21-46Q-21-54-13-53Q-10-66 2-65Q9-64 10-59Q2-61-3-55Q-6-51-11-51Q-16-52-21-46",
          "#c5ed89",
        ) +
        leafPair(9, -47, "#e1f799", 0.83) +
        leafPair(-12, -40, "#c4ec8c", 0.65) +
        leafPair(-2, -28, "#9ce78d", 0.74) +
        leafPair(22, -32, "#9ce78d", 0.66),
    ) +
    (festive
      ? [
          [-20, -36],
          [0, -52],
          [17, -40],
          [1, -29],
        ]
          .map(([x, y]) =>
            at(
              x,
              y,
              path("M-5 1Q-5-6 2-6Q8-3 4 3L0 6Q-5 6-5 1Z", "#ffdf66") +
                flat(path("M1-5Q1-12 8-10Q7-5 1-5Z", "#257752")),
            ),
          )
          .join("")
      : "")
  );
}
function autumnMaple(p) {
  const tier = (x, y, k, base, lit) =>
    at(
      x,
      y,
      path(
        "M-24 0Q-32-4-24-10Q-26-17-17-16Q-15-23-7-22Q0-33 8-22Q17-23 18-16Q26-17 24-9Q32-3 23 0Q20 5 13 2Q7 7 0 3Q-7 6-12 2Q-20 6-24 0Z",
        base,
      ) +
        flat(
          path(
            "M-25-6Q-17-6-19-14Q-10-12-10-19Q-3-17 0-25Q6-17 10-19Q10-12 18-13Q16-7 25-5Q16-3 12-7Q6-3 0-6Q-6-2-12-7Q-20-3-25-6Z",
            lit,
          ),
        ),
      k,
    );
  return (
    tier(0, -21, 1.14, "#c96943", "#e88240") +
    tier(-5, -36, 0.99, p.low, p.foliage) +
    tier(5, -50, 0.83, "#efa146", "#ffca62") +
    path("M-6 0L-4-17L-19-29L-5-23L-3-38L2-24L17-33L4-17L6 0Z", "#b17356") +
    flat(
      [
        [-17, -41],
        [12, -22],
        [10, -53],
        [-9, -59],
        [21, -32],
        [-23, -26],
      ]
        .map(([a, b], i) =>
          at(
            a,
            b,
            path(
              "M-6 1L-3-1L-4-5L-1-3L1-7L3-3L6-4L4 0L6 2L0 4Z",
              ["#ffdb70", "#ffd675", "#fff09d"][i % 3],
            ),
            0.83,
          ),
        )
        .join(""),
    )
  );
}
function snowFir(p) {
  const tier = (y, k) =>
    at(
      0,
      y,
      path(
        "M0-30Q-7-17-25-6Q-30 2-15 1Q-8 7 0 2Q8 7 16 1Q31 3 25-6Q7-17 0-30Z",
        p.low,
      ) +
        path(
          "M0-33Q-6-22-22-11Q-28-4-16-6Q-9 0-2-7Q6 1 12-6Q29-3 22-11Q7-20 0-33Z",
          "#fcfdff",
        ) +
        flat(path("M-19-9L-9-15L-11-10L-2-12Q-9-5-15-9Z", "#d4e6f6")),
      k,
    );
  return (
    rect(-4, -19, 8, 19, "#bc8c73", 2) +
    tier(-10, 1.08) +
    tier(-29, 0.86) +
    tier(-44, 0.73)
  );
}
// Slender young trees break up groups of full crowns along the edges.
function sapling(s) {
  const spring = s === 0;
  return (
    path("M-4 0L-3-26H3L4 0Z", "#c89565") +
    path(
      "M-4-15C-28-14-28-36-21-47Q-13-72 1-70Q17-69 22-44C31-23 15-11-4-15Z",
      spring ? "#93bf69" : "#449e78",
    ) +
    flat(
      path(
        "M-4-22Q-24-22-22-38Q-16-66 0-68Q17-66 22-40Q22-21 3-24Z",
        spring ? "#c3df82" : "#74cd8a",
      ) +
        path(
          "M-17-39Q-10-67 3-64Q-9-58-10-43Z",
          spring ? "#f2f9b7" : "#b7ed89",
        ) +
        (spring
          ? at(8, -44, blossom("#fffdf3"), 0.62) +
            at(-9, -32, blossom("#fff"), 0.49) +
            at(7, -26, blossom("#fff"), 0.36)
          : leafPair(7, -43, "#ceee89", 0.9) +
            leafPair(-7, -31, "#a1e690", 0.75)),
    )
  );
}
function terrainTree(x, y, k, s, festive = false, flipped = false) {
  const pal = landscapes[s];
  let tree;
  if (festive && s === 3) tree = at(0, 0, pine, 0.84);
  else if (!festive && s < 2 && k <= 0.8) tree = sapling(s);
  else tree = [springCherry, summerOak, autumnMaple, snowFir][s](pal, festive);
  if (flipped && s < 2) tree = '<g transform="scale(-1 1)">' + tree + "</g>";
  return at(x, y, flat(el(0, 0, 18, 3, "#45556320")) + tree, k);
}
function seasonalStand(s) {
  if (s === 3) return snowFriend();
  if (s === 1)
    return at(
      52,
      243,
      path("M0-62V-6M-12-6H12") +
        path("M-37-39Q-30-65 0-65Q30-65 37-39Z", "#f68588") +
        path("M-17-39Q-16-61 0-65Q16-61 17-39Z", "#fff3df") +
        path("M5-25H31L28-1H9Z", "#7fcbd7") +
        rect(4, -28, 28, 7, "#f3fbfa") +
        path("M18-27L25-40") +
        el(24, -36, 5, 5, "#ffe17a"),
    );
  const flowers = repeat(7, (i) =>
    at(
      (i % 4) * 12 - 25,
      i < 4 ? -47 : -58,
      art.items[0].replaceAll(
        "#e6c5f5",
        ["#ffafc9", "#ffed96", "#fff9f7"][i % 3],
      ),
      0.82,
    ),
  );
  const pumpkins = repeat(3, (i) =>
    at(
      i * 16 - 16,
      i === 1 ? -41 : -33,
      rect(-2, -15, 4, 9, "#94a974") +
        el(0, 0, 12, 10, i === 1 ? "#ffdb7b" : "#ff994f") +
        el(0, 0, 6, 10, "#ffb263"),
    ),
  );
  return at(
    55,
    242,
    path("M18-25L34-34H40") +
      el(-15, -6, 7, 7, "#be947a") +
      el(15, -6, 7, 7, "#be947a") +
      (s === 0 ? flowers : pumpkins) +
      rect(-26, -31, 52, 19, "#d6a583", 3) +
      path("M-25-21H25") +
      rect(-29, -33, 58, 6, "#fadcac", 3),
  );
}
// Use each map’s viewBox for both the artwork and tap targets. Home tuples contain
// the cottage's base and the resident's offset. The first home is always mine.
// Small groups share a clearing. A change of season never moves a household.
const clearings = {
  2: {
    w: 464,
    h: 318,
    homes: [
      [130, 165, 58, 15],
      [334, 194, -58, 15],
    ],
    trees: [
      [34, 143, 1.15],
      [66, 117, 0.59],
      [242, 129, 0.76],
      [423, 136, 1.12],
      [435, 309, 1.12],
    ],
    seat: [123, 245],
    stand: [420, 218],
    water: [211, 281],
    special: [52, 287],
    fences: [
      [23, 158],
      [388, 152],
    ],
    lights: [
      [226, 199],
      [275, 299],
    ],
    accents: [
      [190, 234],
      [381, 254],
    ],
    picnic: [341, 295],
    beds: [
      [86, 311, 0.61],
      [383, 313, 0.62],
    ],
  },
  3: {
    h: 351,
    homes: [
      [232, 159, 58, 15],
      [97, 230, 58, 15],
      [412, 245, -58, 15],
    ],
    trees: [
      [34, 140, 1.07],
      [91, 126, 0.66],
      [155, 122, 0.67],
      [361, 119, 0.66],
      [494, 167, 1.03],
      [27, 328, 0.71],
      [484, 341, 0.71],
    ],
    seat: [297, 299],
    stand: [423, 146],
    water: [135, 310],
    special: [226, 290],
    fences: [
      [75, 140],
      [336, 141],
    ],
    lights: [
      [32, 223],
      [480, 249],
    ],
    accents: [
      [177, 157],
      [333, 173],
      [365, 316],
    ],
    beds: [
      [64, 342, 0.63],
      [437, 342, 0.67],
    ],
  },
  4: {
    h: 420,
    homes: [
      [155, 163, 58, 15],
      [377, 188, -58, 15],
      [105, 302, 58, 15],
      [337, 349, -58, 15],
    ],
    trees: [
      [37, 135, 1.1],
      [85, 122, 0.63],
      [275, 123, 0.74],
      [477, 152, 1.01],
      [42, 409, 0.81],
      [222, 302, 0.8],
      [477, 403, 1.01],
    ],
    seat: [422, 313],
    stand: [55, 209],
    water: [207, 379],
    special: [478, 276],
    fences: [
      [43, 151],
      [435, 174],
    ],
    lights: [
      [274, 263],
      [36, 315],
    ],
    accents: [
      [260, 185],
      [129, 374],
    ],
    beds: [
      [229, 314, 0.64],
      [458, 407, 0.64],
    ],
  },
  5: {
    w: 550,
    h: 448,
    homes: [
      [155, 164, 58, 15],
      [417, 183, -58, 15],
      [93, 310, 58, 15],
      [275, 294, -58, 15],
      [420, 392, -58, 15],
    ],
    trees: [
      [29, 129, 0.96],
      [70, 144, 0.67],
      [285, 124, 0.79],
      [501, 141, 1.05],
      [42, 429, 1],
      [507, 426, 0.87],
    ],
    seat: [409, 281],
    stand: [154, 409],
    water: [264, 395],
    special: [481, 302],
    fences: [
      [42, 163],
      [459, 163],
    ],
    lights: [
      [172, 272],
      [92, 411],
    ],
    accents: [
      [269, 195],
      [363, 304],
    ],
    beds: [
      [212, 355, 0.7],
      [492, 434, 0.6],
      [319, 135, 0.57],
    ],
  },
  6: {
    h: 505,
    homes: [
      [261, 157, -58, 15],
      [77, 185, 58, 15],
      [427, 194, -58, 15],
      [164, 322, -58, 15],
      [386, 337, -58, 15],
      [227, 448, 58, 15],
    ],
    trees: [
      [15, 118, 0.55],
      [146, 124, 0.77],
      [352, 122, 0.75],
      [498, 123, 0.78],
      [34, 374, 0.92],
      [455, 484, 1.12],
      [407, 442, 0.72],
      [151, 429, 0.66],
    ],
    seat: [246, 320],
    stand: [46, 286],
    water: [81, 451],
    special: [294, 284],
    fences: [
      [124, 141],
      [320, 134],
    ],
    lights: [
      [484, 293],
      [350, 469],
    ],
    accents: [
      [165, 215],
      [288, 352],
    ],
    beds: [
      [41, 385, 0.7],
      [399, 486, 0.86],
    ],
  },
  7: {
    w: 536,
    h: 539,
    homes: [
      [131, 167, 58, 15],
      [351, 182, -58, 15],
      [86, 301, 58, 15],
      [266, 317, -58, 15],
      [450, 310, -58, 15],
      [129, 463, 58, 15],
      [337, 478, -58, 15],
    ],
    trees: [
      [35, 143, 1.01],
      [261, 127, 0.76],
      [473, 144, 0.95],
      [510, 210, 0.64],
      [18, 354, 0.58],
      [31, 507, 1.05],
      [503, 512, 0.88],
      [373, 393, 0.57],
    ],
    seat: [423, 470],
    stand: [52, 407],
    water: [240, 401],
    special: [476, 435],
    fences: [
      [30, 160],
      [433, 163],
    ],
    lights: [
      [179, 274],
      [333, 349],
    ],
    accents: [
      [268, 187],
      [355, 245],
      [214, 493],
    ],
    beds: [
      [476, 528, 0.69],
      [62, 521, 0.68],
    ],
  },
  8: {
    h: 574,
    homes: [
      [252, 155, 58, 15],
      [75, 191, 58, 15],
      [438, 186, -58, 15],
      [142, 327, 58, 15],
      [356, 316, -58, 15],
      [89, 482, 58, 15],
      [269, 461, -58, 15],
      [435, 502, -58, 15],
    ],
    trees: [
      [16, 109, 0.65],
      [166, 123, 0.72],
      [359, 125, 0.74],
      [505, 118, 0.65],
      [29, 314, 0.89],
      [492, 294, 0.74],
      [18, 550, 0.67],
      [503, 566, 0.57],
      [338, 404, 0.59],
    ],
    seat: [397, 401],
    stand: [59, 391],
    water: [197, 537],
    special: [470, 383],
    fences: [
      [117, 142],
      [335, 142],
    ],
    lights: [
      [258, 315],
      [315, 562],
    ],
    accents: [
      [182, 226],
      [266, 360],
      [74, 273],
    ],
    beds: [[78, 558, 0.75]],
  },
  9: {
    w: 552,
    h: 579,
    homes: [
      [267, 151, 58, 15],
      [86, 182, -58, 15],
      [467, 180, 58, 15],
      [127, 323, -58, 15],
      [270, 345, 58, 15],
      [469, 326, -58, 15],
      [85, 504, 58, 15],
      [273, 482, -58, 15],
      [448, 513, -58, 15],
    ],
    trees: [
      [14, 118, 0.77],
      [182, 124, 0.72],
      [376, 121, 0.7],
      [536, 110, 0.66],
      [176, 416, 0.64],
      [525, 416, 0.63],
      [19, 562, 0.54],
      [523, 559, 0.7],
    ],
    seat: [441, 412],
    stand: [51, 408],
    water: [256, 238],
    special: [364, 452],
    fences: [
      [131, 146],
      [357, 144],
    ],
    lights: [
      [198, 309],
      [332, 549],
    ],
    accents: [
      [197, 187],
      [210, 554],
      [369, 281],
    ],
    beds: [
      [153, 563, 0.74],
      [494, 422, 0.6],
    ],
  },
  10: {
    w: 568,
    h: 596,
    homes: [
      [268, 153, 58, 15],
      [92, 176, 58, 15],
      [457, 183, -58, 15],
      [89, 330, -58, 15],
      [227, 312, -58, 15],
      [367, 320, -58, 15],
      [505, 316, -58, 15],
      [101, 511, 58, 15],
      [292, 537, -58, 15],
      [471, 497, -58, 15],
    ],
    trees: [
      [20, 121, 0.78],
      [184, 113, 0.63],
      [375, 121, 0.68],
      [537, 139, 0.84],
      [19, 464, 0.82],
      [544, 530, 0.67],
      [24, 567, 0.73],
      [370, 575, 0.72],
    ],
    seat: [203, 432],
    stand: [137, 428],
    water: [373, 433],
    special: [275, 457],
    fences: [
      [143, 138],
      [503, 154],
    ],
    lights: [
      [32, 239],
      [536, 426],
    ],
    accents: [
      [191, 222],
      [360, 235],
      [181, 559],
    ],
    beds: [
      [456, 567, 0.74],
      [48, 414, 0.64],
    ],
  },
};
// Keep wide villages shallow and fit scenery to the space between households.
const desktopClearings = {
  2: {
    w: 576,
    h: 324,
    homes: [
      [166, 169, 58, 15],
      [394, 198, -58, 15],
    ],
    trees: [
      [39, 143, 1.18],
      [91, 129, 0.77],
      [286, 130, 0.89],
      [465, 121, 0.68],
      [538, 154, 1.23],
      [38, 316, 0.9],
      [540, 314, 1.05],
    ],
    seat: [167, 274],
    stand: [482, 222],
    water: [268, 287],
    special: [75, 245],
    fences: [
      [51, 155],
      [440, 145],
    ],
    lights: [
      [26, 215],
      [328, 284],
    ],
    accents: [
      [242, 239],
      [365, 285],
      [475, 249],
    ],
    picnic: [434, 298],
    beds: [
      [282, 141, 0.66],
      [516, 167, 0.8],
      [116, 307, 0.76],
      [498, 312, 0.76],
    ],
  },
  3: {
    w: 592,
    h: 333,
    homes: [
      [280, 161, 58, 15],
      [125, 218, 58, 15],
      [456, 224, -58, 15],
    ],
    trees: [
      [30, 143, 1.15],
      [91, 123, 0.7],
      [207, 128, 0.85],
      [398, 125, 0.76],
      [555, 143, 1.02],
      [36, 308, 1.12],
      [556, 314, 1.18],
      [523, 300, 0.56],
    ],
    seat: [319, 289],
    stand: [480, 134],
    water: [153, 295],
    special: [246, 286],
    fences: [
      [17, 157],
      [366, 144],
    ],
    lights: [
      [63, 228],
      [523, 225],
    ],
    accents: [
      [157, 125],
      [352, 241],
      [213, 305],
    ],
    picnic: [406, 303],
    beds: [
      [184, 139, 0.67],
      [535, 157, 0.74],
      [69, 330, 0.66],
      [491, 321, 0.64],
    ],
  },
  4: {
    w: 640,
    h: 360,
    homes: [
      [167, 161, 58, 15],
      [448, 171, -58, 15],
      [126, 295, 58, 15],
      [484, 300, 58, 15],
    ],
    trees: [
      [36, 141, 1.1],
      [92, 125, 0.68],
      [296, 133, 0.94],
      [350, 116, 0.61],
      [570, 139, 1.11],
      [610, 165, 0.73],
      [29, 330, 1.13],
      [614, 343, 0.87],
    ],
    seat: [357, 255],
    stand: [60, 216],
    water: [381, 311],
    special: [316, 219],
    fences: [
      [45, 153],
      [504, 153],
    ],
    lights: [
      [242, 281],
      [554, 210],
    ],
    accents: [
      [213, 225],
      [427, 270],
      [321, 285],
    ],
    picnic: [271, 330],
    beds: [
      [289, 146, 0.85],
      [47, 347, 0.65],
      [571, 344, 0.67],
    ],
  },
  5: {
    w: 688,
    h: 387,
    homes: [
      [185, 165, 58, 15],
      [485, 179, -58, 15],
      [107, 302, 58, 15],
      [558, 319, 58, 15],
      [324, 295, -58, 15],
    ],
    trees: [
      [36, 135, 1.1],
      [95, 145, 0.72],
      [330, 128, 0.84],
      [589, 134, 0.77],
      [648, 155, 1.16],
      [25, 344, 0.95],
      [664, 361, 0.67],
    ],
    seat: [406, 292],
    stand: [43, 211],
    water: [214, 351],
    special: [474, 311],
    fences: [
      [77, 161],
      [538, 154],
    ],
    lights: [
      [215, 287],
      [592, 231],
    ],
    accents: [
      [284, 187],
      [382, 193],
      [371, 354],
    ],
    beds: [
      [312, 145, 0.77],
      [560, 165, 0.64],
      [110, 371, 0.89],
      [471, 360, 0.76],
    ],
  },
  6: {
    w: 704,
    h: 440,
    homes: [
      [336, 163, 58, 15],
      [126, 195, 58, 15],
      [567, 186, -58, 15],
      [166, 345, 58, 15],
      [352, 377, 58, 15],
      [543, 332, -58, 15],
    ],
    trees: [
      [35, 148, 1.15],
      [234, 138, 0.84],
      [465, 118, 0.71],
      [668, 142, 1.01],
      [40, 334, 1.08],
      [77, 416, 0.75],
      [464, 417, 0.78],
      [666, 410, 1.11],
    ],
    seat: [321, 271],
    stand: [248, 263],
    water: [255, 417],
    special: [396, 290],
    fences: [
      [170, 153],
      [617, 156],
    ],
    lights: [
      [62, 243],
      [634, 260],
    ],
    accents: [
      [271, 201],
      [435, 312],
      [563, 399],
    ],
    beds: [
      [241, 153, 0.68],
      [514, 430, 0.75],
      [130, 422, 0.72],
      [655, 168, 0.74],
    ],
  },
  7: {
    w: 768,
    h: 480,
    homes: [
      [365, 158, 58, 15],
      [138, 183, 58, 15],
      [614, 172, -58, 15],
      [234, 309, 58, 15],
      [533, 303, 58, 15],
      [190, 436, 58, 15],
      [555, 432, -58, 15],
    ],
    trees: [
      [36, 139, 1.12],
      [260, 129, 0.85],
      [484, 128, 0.82],
      [715, 136, 1.09],
      [39, 354, 1.19],
      [690, 443, 1.26],
      [731, 416, 0.71],
      [87, 423, 0.88],
      [665, 305, 0.8],
    ],
    seat: [357, 325],
    stand: [118, 303],
    water: [377, 427],
    special: [424, 296],
    fences: [
      [32, 161],
      [669, 161],
    ],
    lights: [
      [301, 268],
      [672, 227],
    ],
    accents: [
      [135, 373],
      [469, 215],
      [441, 382],
    ],
    beds: [
      [380, 338, 0.73],
      [688, 458, 0.84],
      [96, 444, 0.79],
      [41, 375, 0.78],
      [645, 322, 0.67],
    ],
  },
  8: {
    w: 768,
    h: 480,
    homes: [
      [365, 153, 58, 15],
      [124, 166, 58, 15],
      [613, 168, -58, 15],
      [111, 299, 58, 15],
      [347, 285, -58, 15],
      [649, 302, -58, 15],
      [254, 426, -58, 15],
      [509, 431, -58, 15],
    ],
    trees: [
      [36, 131, 1.06],
      [239, 135, 0.8],
      [484, 118, 0.69],
      [712, 131, 1.07],
      [31, 351, 0.95],
      [734, 297, 1.05],
      [678, 452, 1.23],
      [736, 433, 0.78],
      [45, 456, 0.85],
      [421, 373, 0.68],
    ],
    seat: [444, 306],
    stand: [116, 429],
    water: [365, 440],
    special: [518, 282],
    fences: [
      [21, 157],
      [669, 158],
    ],
    lights: [
      [220, 299],
      [607, 411],
    ],
    accents: [
      [286, 205],
      [322, 365],
      [535, 327],
    ],
    beds: [
      [663, 464, 0.83],
      [43, 367, 0.85],
      [250, 153, 0.72],
    ],
  },
  9: {
    w: 768,
    h: 480,
    homes: [
      [369, 152, 58, 15],
      [111, 167, 58, 15],
      [628, 175, -58, 15],
      [93, 298, 58, 15],
      [298, 282, -58, 15],
      [472, 307, 58, 15],
      [681, 311, -58, 15],
      [238, 429, -58, 15],
      [534, 439, -58, 15],
    ],
    trees: [
      [29, 136, 1.04],
      [230, 126, 0.8],
      [496, 121, 0.69],
      [726, 140, 1.1],
      [36, 388, 0.58],
      [725, 460, 1.13],
      [41, 447, 0.95],
      [660, 417, 0.74],
      [307, 412, 0.61],
    ],
    seat: [388, 332],
    stand: [111, 405],
    water: [394, 433],
    special: [384, 278],
    fences: [
      [10, 154],
      [681, 152],
    ],
    lights: [
      [198, 265],
      [575, 284],
    ],
    accents: [
      [291, 186],
      [461, 379],
      [165, 373],
    ],
    beds: [
      [686, 460, 0.83],
      [104, 464, 0.8],
      [223, 142, 0.79],
    ],
  },
  10: {
    w: 768,
    h: 480,
    homes: [
      [368, 149, 58, 15],
      [117, 170, 58, 15],
      [624, 169, -58, 15],
      [91, 302, 58, 15],
      [299, 289, -58, 15],
      [476, 299, 58, 15],
      [682, 306, -58, 15],
      [184, 434, 58, 15],
      [390, 431, -58, 15],
      [576, 435, -58, 15],
    ],
    trees: [
      [31, 132, 0.92],
      [241, 122, 0.74],
      [499, 128, 0.83],
      [724, 134, 1.01],
      [21, 355, 0.62],
      [735, 465, 0.65],
      [676, 463, 0.67],
      [35, 455, 0.88],
    ],
    seat: [386, 321],
    stand: [100, 409],
    water: [682, 382],
    special: [388, 276],
    fences: [
      [12, 154],
      [680, 154],
    ],
    lights: [
      [197, 288],
      [578, 291],
    ],
    accents: [
      [299, 196],
      [454, 397],
      [282, 456],
    ],
    beds: [
      [494, 148, 0.7],
      [26, 373, 0.62],
      [730, 465, 0.68],
    ],
  },
};
const wideVillage =
  typeof matchMedia === "function" ? matchMedia("(min-width: 781px)") : null;
export function townLayout(n, wide = wideVillage?.matches) {
  const plan = wide ? desktopClearings[n] : clearings[n];
  const homes = plan.homes.map(([x, y, dx, dy], index) => {
    const ax = x + dx,
      ay = y + dy;
    // The house, its sign and the nearby character are one visit target.
    const left = Math.min(x - 51, ax - 26),
      right = Math.max(x + 51, ax + 26);
    return { x, y, index, ax, ay, left, right, top: y - 85, bottom: y + 41 };
  });
  return { w: 520, ...plan, homes };
}
function skyArt(s, t, h, w = 520) {
  const stretch = w / 520;
  const p = landscapes[s];
  const night = t === 4,
    moon = night || t === 0;
  const clouds =
    at(
      53 * stretch,
      45,
      path(
        "M-32 0Q-34-9-20-9C-17-24 4-25 8-12Q21-15 24-5Q34-7 35 0Z",
        "#ffffffe0",
      ),
      0.9,
    ) +
    at(
      316 * stretch,
      46,
      path("M-30 0Q-31-9-18-8C-14-32 14-23 14-10Q29-11 30 0Z", "#fff9efcb"),
      0.74,
    ) +
    at(213 * stretch, 57, el(0, 0, 25, 2, "#ffffff90")) +
    el(465 * stretch, 62, 33, 3, "#ffffff94");
  const stars = repeat(night ? 31 : 13, (i) =>
    at(
      11 + ((i * 129) % (w - 18)),
      10 + ((i * i * 11) % 61),
      i % 4
        ? el(0, 0, 1.2, 1.2, "#fff8d5")
        : path("M0-4L1-1L4 0L1 1L0 4L-1 1L-4 0L-1-1Z", "#fff8d5"),
    ),
  );
  return flat(
    skyWash(t, 0, 0, w, 104) +
      (moon ? stars : clouds) +
      skyDisk(
        t,
        [195, 155, 368, 395, 317][t] * stretch,
        [53, 54, 53, 69, 55][t],
        t === 3 ? 24 : 16,
      ) +
      `<g transform="scale(${stretch} 1)">` +
      path(
        "M0 83Q50 48 123 79Q184 53 268 81Q344 49 428 81Q470 56 520 73V120H0Z",
        p.far,
      ) +
      path("M0 73Q85 99 155 83T300 87T520 76V130H0Z", p.hill) +
      path("M0 103Q99 92 224 102T520 98V" + h + "H0Z", p.field) +
      "</g>",
  );
}
function groundShade(t, h, w = 520) {
  if (t === 2) return "";
  const id = "shade" + ++roomSerial;
  return flat(
    '<defs><linearGradient id="' +
      id +
      '" x2="0" y2="98" gradientUnits="userSpaceOnUse" y1="49" x1="0"><stop stop-color="' +
      tintFor(t) +
      '" stop-opacity="0"/><stop offset="1" stop-color="' +
      tintFor(t) +
      '"/></linearGradient></defs>' +
      rect(0, 0, w, h, "url(#" + id + ")", 0),
  );
}
function meadow(s, h, w = 520) {
  const p = landscapes[s];
  const tufts = path(
    "M-6 0Q-6-3-10-5Q-5-5-3-1Q-3-6 0-8L1-1Q4-6 8-5L4 0Z",
    p.shade,
  );
  const spring =
    at(-3, 0, blossom("#fff"), 0.48) + at(4, -5, blossom("#ffb7c7"), 0.35);
  const clover =
    el(-4, -1, 3, 3, p.shade) +
    el(0, -5, 3, 3, p.shade) +
    el(3, 0, 3, 3, p.shade);
  const leaf =
    path("M-6 2Q-5-6 7-5Q6 4-6 2", "#dd7943") +
    path("M-8 4L3-3L-4 3Z", "#915849");
  const snow = el(0, 0, 11, 2, p.shade) + el(-2, -1.5, 10, 2, "white");
  const detail = [spring, clover, leaf, snow][s];
  return flat(
    repeat(Math.round(((h - 110) * w) / (520 * 2.55)), (i) => {
      const x = 4 + ((i * 173.71) % (w - 8)),
        y = 114 + ((i * 119.97 + i * i * 11.43) % (h - 116));
      return at(
        x,
        y,
        i % 3 === 1
          ? detail
          : s === 3
            ? el(0, 0, 2.5, 1.7, p.shade)
            : i % 4 === 0
              ? el(0, 0, 5, 1.4, p.shade)
              : tufts,
        0.62 + (i % 5) * 0.12,
      );
    }),
  );
}
function seasonAccent(s, t, x, y) {
  const wings =
    path(
      "M0 0C-15-19-17-1-7 0C-10 9-3 8 0 2C4 10 11 7 8 0C20-5 13-17 0 0Z",
      "#ffb18f",
    ) + path("M0 0Q-2-7-5-8M0 0Q3-6 6-6");
  const wheat = repeat(3, (i) =>
    at(
      (i - 1) * 6,
      1,
      path("M0 0V-12", "#b47548") + flat(el(0, -14 - i, 2.1, 5.5, "#fff2b5")),
      0.8 + i * 0.1,
    ),
  );
  const prints = repeat(3, (i) =>
    at(
      i * 8,
      (i % 2) * 6,
      flat(
        el(0, 0, 2.4, 2, "#bccfe4") +
          el(-2, -3, 1, 1, "#bccfe4") +
          el(1.5, -3, 1, 1, "#bccfe4"),
      ),
    ),
  );
  const flies = flat(
    repeat(3, (i) =>
      at(
        i * 11,
        (i % 2) * -11,
        el(0, 0, 7, 7, "#ffff884a") + el(0, 0, 2, 2, "#fff780"),
      ),
    ),
  );
  const daisies = flat(
    at(0, 0, blossom("#fffef2"), 0.56) + at(10, 3, blossom("#ffed8c"), 0.39),
  );
  return at(
    x,
    y,
    '<g stroke="#a57358" stroke-width="1.25">' +
      [wings, t >= 3 ? flies : daisies, wheat, prints][s] +
      "</g>",
    0.9,
  );
}
function parkBench(s) {
  const wood = "#dfa174",
    light = "#f8c58d";
  return (
    flat(el(0, 0, 33, 3, "#49335220")) +
    [-21, 21].map((x) => rect(x - 2, -30, 4, 30, "#aa745b", 1.5)).join("") +
    rect(-26, -27, 52, 8, wood, 2) +
    rect(-26, -19, 52, 7, light, 2) +
    path("M-26-12H26L30-7H-30Z", "#ffe0ac") +
    rect(-30, -7, 60, 4, wood, 1.6) +
    (s === 3
      ? path(
          "M-25-27Q-26-32-16-30Q-6-35 3-30Q14-32 18-27Q14-24 9-26Q6-23 2-26Z",
          "#fff",
        )
      : flat(path("M-23-25H23V-23H-23Z", "#fff4c585"))) +
    flat(path("M0-17C-11-23-3-27 0-23C4-27 10-22 0-17Z", "#fff4de"))
  );
}
function verge(s, x, y, k) {
  const p = landscapes[s];
  const shrub = path(
    "M-17 0Q-21-9-13-9C-12-18 0-18 2-11Q9-15 12-7Q18-7 17 0Z",
    s === 3 ? "#fcfdff" : p.foliage,
  );
  return at(
    x,
    y,
    shrub +
      flat(
        s === 3
          ? path("M-14-4Q-5-2 2-6Q11-1 14-4V-1H-13Z", "#d8e5f4")
          : at(-8, -8, blossom(["#fff", "#fff5b9", "#ffd977"][s]), 0.38) +
              at(5, -6, blossom(["#ffc5d7", "#fff", "#fff0bc"][s]), 0.31),
      ),
    k,
  );
}
// The clearing is part of the landscape from day one, independent of rewards.
function picnicSpot(s) {
  const gingham = ["#f79493", "#62b8cd", "#ee9c5e", "#d46875"][s];
  const blanket =
    path("M-35-18H35L43 0H-43Z", "#fff8e6") +
    flat(
      repeat(7, (i) => {
        const x = (i - 3) * 10;
        return path(`M${x - 2}-17h4L${x * 1.19 + 2}-1h-4Z`, gingham + "90");
      }) + path("M-36-14H36L38-10H-38ZM-40-7H40L41-3H-41Z", gingham + "90"),
    );
  const basket =
    path("M-28-18C-28-40-8-40-8-18") +
    path("M-34-21H-2L-6-7H-30Z", "#e3a16a") +
    rect(-35, -24, 34, 6, "#f8cf8d", 2) +
    flat(path("M-28-16H-8V-13H-28ZM-24-12H-12V-10H-24Z", "#f7c384")) +
    path("M-24-24H-10L-13-16L-17-18L-21-16Z", "#fff4e6");
  const drink =
    el(26, -15, 4, 4, "#faf4e6") +
    rect(12, -21, 13, 13, "#fff6eb", 3) +
    flat(rect(14, -20, 9, 3, "#a66648", 1) + el(18, -13, 2, 2, gingham)) +
    (s === 3
      ? '<g stroke="#fff" stroke-width="3">' +
        path("M17-26Q21-28 17-31") +
        "</g>"
      : "");
  return flat(el(0, 0, 42, 3, "#64496922")) + blanket + basket + drink;
}
function flowerBed(s, x, y, k) {
  const snow = s === 3,
    leaf = landscapes[s].low;
  const sprig = (a, b, z) =>
    at(
      a,
      b,
      leafPair(0, 0, leaf, 0.93) +
        rect(-1, -14, 2, 13, leaf, 1) +
        at(0, -14, blossom(["#fffaf4", "#fff599", "#ffb359"][s]), 0.5),
      z,
    );
  return at(
    x,
    y,
    flat(
      el(0, 0, 36, 3, "#3c633526") +
        (snow
          ? path("M-35 0Q-32-10-20-7Q-10-25 6-8Q30-12 34 0Z", "#fff")
          : sprig(-26, 0, 0.62) +
            sprig(-18, -2, 1.05) +
            sprig(14, 0, 0.95) +
            sprig(27, 0, 0.72)),
    ) + verge(s, -4, 1, 0.86),
    k,
  );
}
function gardens(layout, s, t, level) {
  const { trees, fences, lights, accents, seat, stand, water, special } =
    layout;
  const [x, y] = seat;
  const border = (layout.beds || [])
    .map(([a, b, k]) => flowerBed(s, a, b, k))
    .join("");
  const picnic = layout.picnic ? at(...layout.picnic, picnicSpot(s)) : "";
  const grove = [...trees]
    .sort((a, b) => a[1] - b[1])
    .map(
      ([tx, ty, k], i) =>
        terrainTree(tx, ty, k, s, false, i % 2 === 1) +
        (i % 3 === 0
          ? ""
          : verge(s, tx + (tx < layout.w / 2 ? -14 : 14) * k, ty + 3, 0.7 * k)),
    )
    .join("");
  const rails =
    level >= 1
      ? fences.map(([fx, fy]) => at(fx, fy, fence(0, 0, s), 0.82)).join("")
      : "";
  const lamps =
    level >= 2
      ? lights.map(([lx, ly]) => at(lx, ly, lantern(0, 0), 0.8)).join("")
      : "";
  const planted =
    level >= 5
      ? terrainTree(...special, 1.02, s, true)
      : verge(s, ...special, 1.06);
  const bench =
    verge(s, x - 23, y - 6, 0.76) +
    at(x, y, parkBench(s), 0.88) +
    verge(s, x + 29, y + 1, 0.63);
  const display =
    level >= 3
      ? at(...stand, at(-55, -242, seasonalStand(s)), 0.81)
      : flowerBed(s, ...stand, 0.76);
  const ducks =
    level >= 4 ? at(...water, pond(), 0.93) : flowerBed(s, ...water, 0.86);
  return (
    grove +
    border +
    picnic +
    rails +
    groundShade(t, layout.h, layout.w) +
    planted +
    bench +
    lamps +
    display +
    ducks +
    accents.map(([ax, ay]) => seasonAccent(s, t, ax, ay)).join("")
  );
}
function villager(v, x, y, k) {
  return (
    flat(el(x, y, k * 27, k * 4, "#67507636")) +
    pet(v, x - k * 39, y - k * 75, k)
  );
}
export function portrait(roster, s, t, level) {
  const c = roster[0];
  const people = roster;
  const row = (members, y, k) =>
    members
      .map((v, i) =>
        villager(v, 260 + (i - (members.length - 1) / 2) * k * 83, y, k),
      )
      .join("");
  const cut = people.length > 5 ? Math.ceil(people.length / 2) : people.length;
  return svg(
    at(
      -30,
      0,
      skyArt(s, t, 270) +
        meadow(s, 270) +
        terrainTree(68, 142, 1.23, s) +
        terrainTree(452, 142, 1.23, s) +
        at(260, 125, cottage(c, t === 0 || t >= 3, s), 0.84) +
        (level >= 1 ? fence(115, 126, s) + fence(335, 126, s) : "") +
        groundShade(t, 270) +
        (level >= 6 ? at(30, 0, festival()) : "") +
        (people.length > 5
          ? row(people.slice(0, cut), 171, 0.87) +
            row(people.slice(cut), 242, 0.97)
          : row(people, 222, people.length === 5 ? 1 : 1.18)),
    ),
  );
}
export function drawTown(
  people,
  level,
  style,
  layout = townLayout(people.length),
) {
  const { season: s, time: t } = style,
    { homes, w, h } = layout;

  const lit = t === 0 || t >= 3;
  const houses = homes
    .map(({ x, y, index }) => at(x, y, cottage(people[index], lit, s)))
    .join("");
  const actors = homes
    .map(({ index, ax, ay }) => villager(people[index], ax, ay, 0.73))
    .join("");
  const snow =
    s === 3
      ? flat(
          repeat(42, (i) =>
            el((i * 97) % w, (i * i * 13) % h, 1.65, 1.65, "#fff"),
          ),
        )
      : "";
  const scene =
    skyArt(s, t, h, w) +
    meadow(s, h, w) +
    gardens(layout, s, t, level) +
    houses +
    snow +
    (level === 6 ? festival(w) : "");
  return svg('<g stroke-width="1.65">' + scene + "</g>" + actors, w, h);
}

export function stages(s, n) {
  const extras = ornaments[s];
  return [
    "나무 울타리",
    "마을 가로등",
    extras[0],
    "오리 연못",
    extras[1],
    extras[2],
  ].map((name, i) => ({ name, goal: n * stageGoals[i] }));
}

// Use the same objects as the village so each milestone previews its reward.
export function milestone(i, s) {
  const drawing = [
    () => at(7, 49, fence(0, 0, s)),
    () => at(40, 76, lantern(0, 0)),
    () => at(40, 68, at(-55, -242, seasonalStand(s)), 0.9),
    () => at(40, 43, pond(), 0.72),
    () => terrainTree(40, 75, 0.76, s, true),
    () => at(1, 16, festival(78)),
  ][i]();
  return svg(drawing, 80, 80);
}
export function sceneryIcon(key, i) {
  return key === "season"
    ? svg(terrainTree(39, 76, 0.78, i, true), 80, 80)
    : svg(
        rect(
          0,
          0,
          48,
          48,
          ["#b6aed8", "#a6d7ef", "#80cff4", "#f3ab97", "#5b5d96"][i],
          12,
        ) + skyDisk(i, 24, 24, 12),
        48,
        48,
      );
}
