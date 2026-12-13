type Props = {
  chapter: string;
  page: string;
  title: string;
  subtitle: string;
};

export function SlideHeader({ chapter, page, title, subtitle }: Props) {
  return (
    <>
      <p className="eyebrow">
        {chapter} · {page}
      </p>
      <h2 className="slide-title">{title}</h2>
      <p className="slide-title-zh">{subtitle}</p>
    </>
  );
}
