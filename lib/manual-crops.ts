import type { CropBox } from "./eval-data";

export type ManualCrops = {
  webcam: CropBox;
  content: CropBox;
};

export const manualCropsByFixture: Record<string, ManualCrops> = {
  fixture_09: {
    webcam: { x: 1502, y: 10, w: 345, h: 255 },
    content: { x: 116, y: 283, w: 1119, h: 756 },
  },
  fixture_11: {
    webcam: { x: 146, y: 781, w: 414, h: 294 },
    content: { x: 521, y: 118, w: 723, h: 582 },
  },
  fixture_12: {
    webcam: { x: 416, y: 883, w: 243, h: 197 },
    content: { x: 680, y: 82, w: 771, h: 630 },
  },
  fixture_13: {
    webcam: { x: 104, y: 421, w: 267, h: 150 },
    content: { x: 569, y: 208, w: 774, h: 858 },
  },
  fixture_14: {
    webcam: { x: 89, y: 673, w: 345, h: 294 },
    content: { x: 767, y: 286, w: 471, h: 651 },
  },
  fixture_15: {
    webcam: { x: 1343, y: 211, w: 429, h: 636 },
    content: { x: 20, y: 82, w: 1080, h: 858 },
  },
  fixture_16: {
    webcam: { x: 1496, y: 52, w: 348, h: 402 },
    content: { x: 23, y: 187, w: 690, h: 708 },
  },
  fixture_17: {
    webcam: { x: 77, y: 109, w: 522, h: 861 },
    content: { x: 890, y: 148, w: 744, h: 639 },
  },
  fixture_18: {
    webcam: { x: 431, y: 784, w: 351, h: 288 },
    content: { x: 485, y: 169, w: 777, h: 600 },
  },
  fixture_19: {
    webcam: { x: 1571, y: 307, w: 291, h: 441 },
    content: { x: 20, y: 40, w: 1518, h: 699 },
  },
  fixture_20: {
    webcam: { x: 119, y: 787, w: 294, h: 246 },
    content: { x: 530, y: 79, w: 1293, h: 462 },
  },
  fixture_22: {
    webcam: { x: 1322, y: 673, w: 468, h: 405 },
    content: { x: 179, y: 490, w: 1029, h: 498 },
  },
  fixture_23: {
    webcam: { x: 1073, y: 43, w: 663, h: 861 },
    content: { x: 47, y: 295, w: 837, h: 423 },
  },
  fixture_25: {
    webcam: { x: 1706, y: 1, w: 183, h: 111 },
    content: { x: 44, y: 4, w: 1017, h: 1047 },
  },
  fixture_26: {
    webcam: { x: 1382, y: 706, w: 450, h: 342 },
    content: { x: 383, y: 124, w: 1122, h: 537 },
  },
  fixture_27: {
    webcam: { x: 77, y: 682, w: 318, h: 366 },
    content: { x: 998, y: 94, w: 390, h: 648 },
  },
  fixture_29: {
    webcam: { x: 1568, y: 124, w: 282, h: 285 },
    content: { x: 251, y: 175, w: 1176, h: 696 },
  },
  fixture_30: {
    webcam: { x: 5, y: 403, w: 246, h: 186 },
    content: { x: 419, y: 280, w: 927, h: 789 },
  },
  fixture_31: {
    webcam: { x: 1637, y: 565, w: 243, h: 204 },
    content: { x: 602, y: 160, w: 615, h: 717 },
  },
};

export function manualCropsFor(fixtureId: string): ManualCrops | undefined {
  return manualCropsByFixture[fixtureId];
}
