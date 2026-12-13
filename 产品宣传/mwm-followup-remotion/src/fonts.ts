import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadNotoSansSC } from "@remotion/google-fonts/NotoSansSC";
import { loadFont as loadSourceCodePro } from "@remotion/google-fonts/SourceCodePro";

const inter = loadInter("normal", {
  weights: ["400", "600", "700"],
  subsets: ["latin"],
});

// CJK fonts pull many unicode-range files; keep weights minimal.
const noto = loadNotoSansSC("normal", {
  weights: ["400", "700"],
  ignoreTooManyRequestsWarning: true,
});

const mono = loadSourceCodePro("normal", {
  weights: ["500", "600"],
  subsets: ["latin"],
});

export const fontSans = `${noto.fontFamily}, ${inter.fontFamily}, "PingFang SC", sans-serif`;
export const fontMono = `${mono.fontFamily}, ui-monospace, monospace`;
