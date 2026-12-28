// How many bits will the packed program need? The same formulas as the unpacker, only much faster. For rename.js; built by build_wasm.sh
typedef unsigned u32; typedef unsigned char u8;
#define ROWS (1 << 18)
#define NC 10
#define MAX 65536
// One row of 16 for the first three bits of a letter in a context, one for the last four: near each other in memory, that is what makes it fast
static struct cell { float zero, one; } table[ROWS][16]; static u32 stamp[ROWS], now; static u8 text[MAX]; static float cost[MAX]; static double weight[128][NC];
__attribute__((export_name("text"))) u8 *text_(void) { return text; }
__attribute__((export_name("cost"))) float *cost_(void) { return cost; }
static double ln(double x) { union { double d; unsigned long long u; } v = { x }; int e = (int)(v.u >> 52) - 1023; v.u = (v.u & 0xfffffffffffffull) | 0x3ff0000000000000ull; double m = v.d; if (m > 1.4142135623730951) { m *= .5; e++; } double t = (m - 1) / (m + 1), s = t * t; return 2 * t * (1 + s * (1. / 3 + s * (1. / 5 + s * (1. / 7 + s * (1. / 9 + s * (1. / 11 + s / 13)))))) + e * .6931471805599453; }
static double ex(double x) { if (x > 700) x = 700; if (x < -700) x = -700; double k = __builtin_floor(x * 1.4426950408889634 + .5), r = x - k * .6931471805599453, y = 1 + r * (1 + r * (.5 + r * (1. / 6 + r * (1. / 24 + r * (1. / 120 + r * (1. / 720 + r / 5040)))))); union { unsigned long long u; double d; } v; v.u = (unsigned long long)((long long)k + 1023) << 52; return y * v.d; }
static int digit(u8 c) { return c > 47 && c < 58; }
static int word(u8 c) { return digit(c) || (c > 64 && c < 91) || c == 95 || (c > 96 && c < 123); }
static int kind(u8 c) { return digit(c) ? 1 : word(c) ? 0 : c; }
static const int RAW[6] = { -1, 0, 1, 2, 3, 5 }, KIND[4] = { 2, 3, 5, 1 };
__attribute__((export_name("bits"))) double bits(int n) {
  now++; for (int c = 0; c < 128; c++) for (int i = 0; i < NC; i++) weight[c][i] = .09;
  double sum = 0;
  for (int p = n - 1; p >= 0; p--) {
    int q = p + 1; u32 h[NC]; double lean[NC], before = sum;
    for (int i = 0; i < 6; i++) { u32 x = (i + 1) * 0x9e3779b1u; if (RAW[i] < 0) for (int k = q; k < n && word(text[k]); k++) x = (x ^ text[k]) * 16777619u; else if (q + RAW[i] <= n) for (int k = 0; k < RAW[i]; k++) x = (x ^ (text[q + k] + 1u)) * 16777619u; h[i] = x; }
    for (int j = 0; j < 4; j++) { u32 x = (j + 77) * 0x9e3779b1u; if (q + KIND[j] <= n) for (int k = 0; k < KIND[j]; k++) x = (x ^ (kind(text[q + k]) + 300u)) * 16777619u; h[6 + j] = x; }
    int c = 1; struct cell *row[NC];
    for (int b = 6; b >= 0; b--) {
      if (b == 6 || b == 3) for (int i = 0; i < NC; i++) { u32 y = (h[i] ^ (c * 0x9e3779b1u)) * 0x85ebca6bu; y = (y ^ y >> 15) & (ROWS - 1); row[i] = table[y]; if (stamp[y] != now) { stamp[y] = now; for (int k = 0; k < 16; k++) row[i][k].zero = row[i][k].one = .005f; } }
      int in = b > 3 ? c : (c & ((1 << (3 - b)) - 1)) | 1 << (3 - b);
      int bit = text[p] >> b & 1; double o = 0, *w = weight[c];
      for (int i = 0; i < NC; i++) { struct cell *t = row[i] + in; lean[i] = t->one == t->zero ? 0 : ln((double)t->one / t->zero); o += lean[i] * w[i]; }
      double P = 1 / (1 + ex(-o)), e = (bit - P) / 600, right = bit ? P : 1 - P; sum -= ln(right < 1e-300 ? 1e-300 : right) * 1.4426950408889634;
      for (int i = 0; i < NC; i++) { w[i] += lean[i] * e; struct cell *t = row[i] + in; if (bit) { t->one += 1; t->zero /= t->zero + 1; } else { t->zero += 1; t->one /= t->one + 1; } }
      c = c * 2 + bit;
    }
    cost[p] = (float)(sum - before);
  }
  return sum;
}
