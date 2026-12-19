// Godot card atlas. Each row records the parent, drawing order, texture rectangle,
// pivot offset and location of the hinge on the parent card, in source pixels.
type Card = [string, string, number, number, number, number, number, number, number, number, number];

export const cards: Card[] = [
  ["tail", "body", 10, 6, 6, 219, 115, -213.29, -26.45, -219, -84.68],
  ["hind_far_lower", "hind_far_upper", 19, 377, 6, 152, 169, -126.53, -33.65, 67.19, 116.8],
  ["hind_far_upper", "body", 20, 237, 6, 128, 186, -36.34, -39.85, -148.95, -26.28],
  ["hind_far_foot", "hind_far_lower", 22, 1293, 328, 126, 124, -50.87, -21.69, -103.66, 108.04],
  ["fore_far_lower", "fore_far_upper", 29, 708, 6, 137, 194, -59.67, -30.49, -0.55, 134.32],
  ["fore_far_upper", "body", 30, 541, 6, 155, 198, -74.22, -38.17, 150.93, -37.96],
  ["fore_far_foot", "fore_far_lower", 32, 1431, 328, 117, 78, -63.11, -18.03, 20.44, 144.54],
  ["ear_far", "head", 40, 857, 6, 154, 217, -70.49, -62.7, -32.12, -90.52],
  ["body", "", 50, 1023, 6, 557, 310, -263.29, -183.13, 0, 0],
  ["hind_near_lower", "hind_near_upper", 55, 6, 328, 174, 164, -126.37, -33.65, 8.76, 116.8],
  ["fore_near_lower", "fore_near_upper", 56, 192, 328, 135, 194, -45.71, -30.49, -33.58, 134.32],
  ["hind_near_foot", "hind_near_lower", 57, 1560, 328, 109, 124, -48.71, -21.69, -103.66, 108.04],
  ["fore_near_foot", "fore_near_lower", 58, 1681, 328, 115, 78, -53.15, -18.03, 20.44, 144.54],
  ["hind_near_upper", "body", 60, 1592, 6, 165, 202, -105.61, -44.85, -157.68, -26.28],
  ["fore_near_upper", "body", 61, 1769, 6, 164, 202, -80.29, -38.17, 146, -37.96],
  ["head", "body", 70, 339, 328, 290, 298, -100.6, -156.21, 207.32, -148.92],
  ["trunk_tip", "trunk_middle", 78, 1191, 328, 90, 85, -37, -61.09, 70.08, 49.64],
  ["trunk_middle", "trunk_base", 79, 1028, 328, 151, 150, -49.92, -76.45, 73, 99.28],
  ["trunk_base", "head", 80, 865, 328, 151, 195, -25.92, -60.17, 134.32, -35.04],
  ["ear_near", "head", 90, 641, 328, 212, 236, -156.49, -58.7, -32.12, -90.52],
];
