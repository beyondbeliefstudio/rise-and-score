# Draws the 16x16 day-number icons for Yoto. Usage: python3 scripts/make-icons.py <style> [outdir]
# Styles: hockey (Devils-red jersey), football (Panthers-blue jersey), scoreboard, mix (hockey odd days, football even days)
import sys
from PIL import Image

F = {'0':["111","101","101","101","111"],'1':["010","110","010","010","111"],'2':["111","001","111","100","111"],
     '3':["111","001","111","001","111"],'4':["101","101","111","001","001"],'5':["111","100","111","001","111"],
     '6':["111","100","111","101","111"],'7':["111","001","010","010","010"],'8':["111","101","111","101","111"],
     '9':["111","101","111","001","111"]}

JERSEY = [  # . empty, B body, T trim, C collar
 "....CCC..CCC....",
 "..BBBBCCCCBBBB..",
 ".BBBBBBBBBBBBBB.",
 "BBBBBBBBBBBBBBBB",
 "BBBBBBBBBBBBBBBB",
 "TTTBBBBBBBBBBTTT",
 "BBBBBBBBBBBBBBBB",
 "BB.BBBBBBBBBB.BB",
 "...BBBBBBBBBB...",
 "...BBBBBBBBBB...",
 "...BBBBBBBBBB...",
 "...BBBBBBBBBB...",
 "...BBBBBBBBBB...",
 "...TTTTTTTTTT...",
 "...BBBBBBBBBB...",
 "................",
]

def digits(px, n, x0, y0, col, sx=1, sy=1, gap=1):
    s = str(n)
    for i, ch in enumerate(s):
        ox = x0 + i * (3 * sx + gap)
        for r, row in enumerate(F[ch]):
            for c, b in enumerate(row):
                if b == '1':
                    for dx in range(sx):
                        for dy in range(sy):
                            px[ox + c * sx + dx, y0 + r * sy + dy] = col

def jersey(n, body, trim, collar, num):
    img = Image.new("RGBA", (16, 16), (0, 0, 0, 0)); px = img.load()
    for y, row in enumerate(JERSEY):
        for x, ch in enumerate(row):
            if ch == 'B': px[x, y] = body
            elif ch == 'T': px[x, y] = trim
            elif ch == 'C': px[x, y] = collar
    w = len(str(n)) * 3 + (len(str(n)) - 1)
    digits(px, n, 3 + (10 - w) // 2, 6, num, 1, 1)
    # one-row taller numbers read better: stretch rows 2 and 4 of each digit
    return img

def scoreboard(n):
    img = Image.new("RGBA", (16, 16), (0, 0, 0, 0)); px = img.load()
    frame, board, led = (70, 70, 78, 255), (18, 18, 22, 255), (255, 176, 32, 255)
    for y in range(1, 15):
        for x in range(0, 16):
            corner = (x in (0, 15)) and (y in (1, 14))
            if corner: continue
            px[x, y] = frame if (x in (0, 15) or y in (1, 14)) else board
    for x in (3, 12): px[x, 0] = (220, 40, 40, 255)  # little lights on top
    s = str(n); w = len(s) * 6 + (len(s) - 1) * 1
    digits(px, n, (16 - w) // 2, 3, led, 2, 2, 1)
    return img

RED, BLACK, WHITE = (206, 17, 38, 255), (20, 20, 20, 255), (255, 255, 255, 255)
BLUE, SILVER = (0, 133, 202, 255), (165, 172, 175, 255)
STYLES = {
    "hockey": lambda n: jersey(n, RED, BLACK, BLACK, WHITE),
    "football": lambda n: jersey(n, BLUE, BLACK, SILVER, WHITE),
    "scoreboard": scoreboard,
    "mix": lambda n: jersey(n, RED, BLACK, BLACK, WHITE) if n % 2 else jersey(n, BLUE, BLACK, SILVER, WHITE),
}

if __name__ == "__main__":
    style = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else "public/icons"
    for n in range(1, 32):
        STYLES[style](n).save(f"{out}/day-{n:02d}.png")


# Segment icons for the Yoto chapters. Each map is 16x16; letters map to colors below.
SEGMENTS = {
  "hockey": ([
    "SS............SS",
    "SS............SS",
    ".SS..........SS.",
    "..SS........SS..",
    "...SS......SS...",
    "....SS....SS....",
    ".....SS..SS.....",
    "......SSSS......",
    "......SSSS......",
    ".....SS..SS.....",
    "....SS....SS....",
    "...SS......SS...",
    "..SS..GGGG..SS..",
    "TTTS.PPPPPP.STTT",
    "TTT..PPPPPP..TTT",
    "......PPPP......",
  ], {"S": (214, 160, 92, 255), "T": (25, 25, 25, 255), "P": (20, 20, 22, 255), "G": (110, 110, 118, 255)}),
  "football": ([
    "................",
    "................",
    "................",
    ".....DDDDDD.....",
    "...DDBBBBBBDD...",
    "..DBWBBBBBBWBD..",
    ".DBBWBBWBWBWBBD.",
    "DBBBWBWWWWWWBBBD",
    "DBBBWBBWBWBWBBBD",
    ".DBBWBBBBBBBWBD.",
    "..DBWBBBBBBWBD..",
    "...DDBBBBBBDD...",
    ".....DDDDDD.....",
    "................",
    "................",
    "................",
  ], {"D": (92, 46, 18, 255), "B": (150, 78, 32, 255), "W": (255, 255, 255, 255)}),
  "joke": ([
    ".....OOOOOO.....",
    "...OOYYYYYYOO...",
    "..OYYYYYYYYYYO..",
    ".OYYYYYYYYYYYYO.",
    ".OYYKYYYYYYKYYO.",
    "OYYKYKYYYYKYKYYO",
    "OYYYYYYYYYYYYYYO",
    "OYYYYYYYYYYYYYYO",
    "OYYKKKKKKKKKKYYO",
    "OYYKMMMMMMMMKYYO",
    ".OYYKMMRRMMKYYO.",
    ".OYYYKMRRMKYYYO.",
    "..OYYYKKKKYYYO..",
    "...OOYYYYYYOO...",
    ".....OOOOOO.....",
    "................",
  ], {"O": (214, 150, 20, 255), "Y": (255, 206, 52, 255), "K": (60, 30, 20, 255), "M": (120, 30, 40, 255), "R": (240, 90, 110, 255)}),
  "trivia": ([
    "..LLLLLLLLLLLL..",
    ".LLLLLLLLLLLLLL.",
    "LLLLLWWWWWLLLLLL",
    "LLLLWWLLLWWLLLLL",
    "LLLLWWLLLWWLLLLL",
    "LLLLLLLLWWLLLLLL",
    "LLLLLLLWWLLLLLLL",
    "LLLLLLWWLLLLLLLL",
    "LLLLLLWWLLLLLLLL",
    "LLLLLLLLLLLLLLLL",
    "LLLLLLWWLLLLLLLL",
    ".LLLLLWWLLLLLLL.",
    "..LLLLLLLLLLLL..",
    "...LLL..........",
    "..LL............",
    ".L..............",
  ], {"L": (124, 92, 220, 255), "W": (255, 255, 255, 255)}),
}

def segment_icon(name):
    rows, colors = SEGMENTS[name]
    img = Image.new("RGBA", (16, 16), (0, 0, 0, 0)); px = img.load()
    for y, row in enumerate(rows):
        assert len(row) == 16, (name, y, len(row))
        for x, ch in enumerate(row):
            if ch in colors: px[x, y] = colors[ch]
    return img

if __name__ == "__main__":
    out = sys.argv[2] if len(sys.argv) > 2 else "public/icons"
    for name in SEGMENTS:
        segment_icon(name).save(f"{out}/seg-{name}.png")
