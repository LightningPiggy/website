// The labelled pictures in the P Series guide's "Source the parts" step.
// All of them are our own renders: the cases from the print files, the backs of
// the boards from Waveshare's dimension drawings (small parts are left out).
// Positions are pixels in the picture. `at` is what the line points to, `to` is
// where it starts, next to the text; `side` is where the text sits from there.
type Point = [number, number];
export interface Label {
  text: string; // "\n" starts a new line
  at: Point | Point[];
  to: Point;
  side: 'left' | 'right' | 'top' | 'bottom';
  ring?: boolean; // an open ring, for parts so small that a dot would hide them
}
export interface BoardPicture {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  labels: Label[];
}

const L = 290;
const label = (text: string, side: Label['side'], to: Point, at: Label['at'], ring = false): Label => ({ text, side, to, at, ring });

export const boardPictures: Record<'p1' | 'p2' | 'p3', BoardPicture[]> = {
  p1: [
    {
      src: '/images/cases/zapbox-2-04.jpg', width: 1600, height: 1400,
      alt: 'Render of a P1 taken apart: the board with its 2-inch screen above two button caps and a pink ZapBox case',
      caption: "The P1's board above its ZapBox case",
      labels: [
        label('Touchscreen', 'top', [250, 200], [420, 310]),
        label('Expansion\npins', 'left', [L, 660], [686, 625]),
        label('Case', 'left', [L, 940], [420, 940]),
        label('Circuit\nboard', 'right', [1340, 420], [1215, 405]),
        label('Reset', 'right', [1340, 570], [1072, 563]),
        label('Boot', 'right', [1340, 680], [1212, 678]),
        label('USB-C\nopening', 'right', [1340, 850], [1098, 798]),
        label('Camera\nopening', 'bottom', [860, 1235], [748, 965]),
      ],
    },
    {
      src: '/images/boards/p1-back.jpg', width: 1600, height: 1100,
      alt: "Drawing of the back of the P1's board. The USB-C port is on one short edge, between the Reset and Boot buttons, with a red power light and a blue charging light beside it. The camera is near the middle, on top of the microSD slot, with the battery socket below it.",
      caption: "The back of the P1's board, drawn without its smallest parts. The camera comes with the \"-C\" version.",
      labels: [
        label('Reset', 'left', [L, 240], [435, 376]),
        label('Power light\n(red)', 'left', [L, 385], [505, 431], true),
        label('USB-C', 'left', [L, 520], [452, 511]),
        label('Charging\nlight (blue)', 'left', [L, 655], [501, 617], true),
        label('Boot', 'left', [L, 800], [427, 667]),
        label('microSD slot,\nunder the camera', 'top', [850, 170], [889, 434]),
        label('Screw post\n(4 × M2)', 'right', [1310, 220], [1127, 296]),
        label('Main chip\nwith Wi-Fi', 'right', [1310, 400], [1020, 410]),
        label('Wi-Fi\nantenna', 'right', [1310, 570], [1152, 526]),
        label('Battery\nsocket', 'bottom', [620, 910], [774, 674]),
        label('Camera', 'bottom', [860, 910], [875, 513]),
        label('Expansion\npins', 'bottom', [1110, 910], [1030, 750]),
      ],
    },
  ],
  p2: [
    {
      src: '/images/cases/zapbox-35-04.jpg', width: 1600, height: 1400,
      alt: 'Render of a P2 taken apart: the board with its 3.5-inch screen above a button strip and a pink ZapBox case',
      caption: "The P2's board above its ZapBox case",
      labels: [
        label('Touchscreen', 'top', [250, 220], [385, 345]),
        label('Power,\nReset and\nBoot', 'left', [L, 650], [708, 652]),
        label('Case', 'left', [L, 930], [385, 930]),
        label('Speaker\nholes', 'left', [L, 1160], [588, 1044]),
        label('Circuit\nboard', 'right', [1340, 450], [1236, 436]),
        label('USB-C\nopening', 'right', [1340, 790], [1090, 815]),
        label('Camera', 'bottom', [880, 1265], [800, 940]),
      ],
    },
    {
      src: '/images/boards/p2-back.jpg', width: 1600, height: 1100,
      alt: "Drawing of the back of the P2's board. The Power, Reset and Boot buttons, the speaker socket and the microSD slot are along the top edge. The USB-C port is on one short edge, between the charging light and the power light, with a microphone below. The battery socket is on the bottom edge, between a smaller clock battery socket and the expansion pins. The camera is in the middle.",
      caption: "The back of the P2's board, drawn without its smallest parts. The camera comes with the \"-C\" version.",
      labels: [
        label('Power', 'top', [330, 185], [553, 288]),
        label('Reset', 'top', [520, 185], [637, 288]),
        label('Boot', 'top', [690, 185], [721, 288]),
        label('Speaker\nsocket', 'top', [870, 185], [796, 313]),
        label('microSD\nslot', 'top', [1090, 185], [1045, 336]),
        label('Charging\nlight', 'left', [L, 370], [427, 435], true),
        label('USB-C', 'left', [L, 505], [427, 525]),
        label('Power light', 'left', [L, 650], [422, 629], true),
        label('Microphone', 'bottom', [165, 910], [425, 701]),
        label('Clock battery\nsocket', 'bottom', [508, 910], [483, 760]),
        label('Battery\nsocket', 'bottom', [778, 910], [548, 760]),
        label('Camera', 'bottom', [978, 910], [800, 506]),
        label('Expansion\npins', 'bottom', [1230, 910], [1010, 751]),
        label('Wi-Fi\nantenna', 'right', [1310, 440], [1174, 528]),
        label('Main chip\nwith Wi-Fi', 'right', [1310, 600], [1071, 579]),
        label('Screw post\n(4 × M2)', 'right', [1310, 770], [1169, 764]),
      ],
    },
  ],
  p3: [
    {
      src: '/images/cases/zapbox-43-04.jpg', width: 1600, height: 1400,
      alt: 'Render of a P3 taken apart: the board with its 4.3-inch screen above a button strip and a pink ZapBox case',
      caption: "The P3's board above its ZapBox case",
      labels: [
        label('Touchscreen', 'top', [250, 270], [385, 420]),
        label('Reset,\nBoot and\nPower', 'left', [L, 690], [518, 706]),
        label('Case', 'left', [L, 970], [385, 970]),
        label('Camera\nopening', 'left', [L, 1180], [523, 1045]),
        label('Circuit\nboard', 'right', [1340, 455], [1258, 460]),
        label('microSD\nopening', 'right', [1340, 620], [722, 815]),
        label('USB-C\nopenings', 'right', [1340, 790], [[1088, 795], [1150, 855]]),
        label('Speaker\nholes', 'bottom', [900, 1265], [806, 968]),
      ],
    },
    {
      src: '/images/boards/p3-back.jpg', width: 1600, height: 1100,
      alt: "Drawing of the back of the P3's board. The speaker socket, the microSD slot and the Reset, Boot and Power buttons are along the top edge. Two USB-C ports are on one short edge: USB TO UART above, USB OTG below, with the power light under them. The battery socket, expansion pins and clock battery socket are along the bottom edge. The camera is at the other short edge.",
      caption: "The back of the P3's board, drawn without its smallest parts. The camera comes with the \"-C\" version. MicroPythonOS doesn't use this board's microSD slot or microphones yet.",
      labels: [
        label('Microphone', 'top', [190, 205], [450, 317]),
        label('Speaker\nsocket', 'top', [510, 205], [540, 319]),
        label('microSD\nslot', 'top', [750, 205], [774, 347]),
        label('Reset', 'top', [950, 205], [877, 308]),
        label('Boot', 'top', [1110, 205], [945, 308]),
        label('Power', 'top', [1270, 205], [1014, 308]),
        label('USB-C\nUSB TO\nUART', 'left', [L, 410], [374, 459]),
        label('USB-C\nUSB OTG', 'left', [L, 590], [370, 599]),
        label('Power light', 'left', [L, 730], [360, 679], true),
        label('Microphone', 'bottom', [190, 910], [439, 755]),
        label('Battery\nsocket', 'bottom', [510, 910], [582, 740]),
        label('Expansion\npins', 'bottom', [830, 910], [844, 737]),
        label('Clock battery\nsocket', 'bottom', [1180, 910], [1114, 742]),
        label('Wi-Fi chip', 'right', [1310, 390], [1110, 414]),
        label('Camera', 'right', [1310, 520], [1180, 530]),
        label('Main chip', 'right', [1310, 640], [905, 560]),
        label('Screw post\n(4 × M2.5)', 'right', [1310, 780], [1173, 733]),
      ],
    },
  ],
};
