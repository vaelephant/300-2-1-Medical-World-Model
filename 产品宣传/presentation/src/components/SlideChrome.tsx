type Props = {
  chapter: string;
  index: number;
  total?: number;
  light?: boolean;
};

export function SlideChrome({ chapter, index, total = 20, light = false }: Props) {
  return (
    <footer className="slide-footer" style={light ? { color: "rgba(255,255,255,0.72)" } : undefined}>
      <div className="brand-bar">
        <img src="/assets/logo-mark.png" alt="DR.SeeK" style={light ? { filter: "invert(1)" } : undefined} />
        <span>
          <strong style={light ? { color: "#fff" } : undefined}>TSD · MWM 1.0</strong>
          {"  ·  "}
          {chapter}
        </span>
      </div>
      <div>
        Research Release · Dec 2026
        {"  ·  "}
        {String(index).padStart(2, "0")} / {String(total).padStart(2, "0")}
      </div>
    </footer>
  );
}
