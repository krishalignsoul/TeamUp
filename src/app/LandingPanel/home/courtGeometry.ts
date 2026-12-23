// Source pixels in multisport-aerial.webp, traced where the fence meets the floor.
export const aerialSize = { width: 1671, height: 941 };

type Point = readonly [number, number];

function court(a: Point, b: Point, c: Point, d: Point) {
  // The diagonals intersect at the projected center of a rectangular court.
  const dx = c[0] - a[0];
  const dy = c[1] - a[1];
  const ux = d[0] - b[0];
  const uy = d[1] - b[1];
  const t = ((b[0] - a[0]) * uy - (b[1] - a[1]) * ux) / (dx * uy - dy * ux);
  return {
    x: (a[0] + t * dx) / aerialSize.width,
    y: (a[1] + t * dy) / aerialSize.height,
    outline: [a, b, c, d].map(point => point.join(",")).join(" "),
  };
}

export const courts = {
  // The near corner falls outside the photo. Use the painted center spot.
  football: {
    ...court([150, 532], [440, 417], [806, 756], [472, 998]),
    x: 444 / aerialSize.width,
    y: 609 / aerialSize.height,
  },
  padel: court([807, 280], [1021, 192], [1400, 395], [1207, 521]),
  cricket: court([508, 396], [763, 290], [1152, 554], [885, 725]),
  tennis: court([1062, 179], [1225, 111], [1588, 269], [1442, 366]),
};
