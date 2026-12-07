import Reveal from "./Reveal";

export default function SectionHeading({
  kicker,
  title,
  right,
}: {
  kicker: string;
  title: string;
  right?: React.ReactNode;
}) {
  return (
    <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-12">
      <div>
        <p className="text-[11px] font-semibold tracking-[0.4em] text-white/50">{kicker}</p>
        <h2 className="font-display mt-3 text-[clamp(1.4rem,3.5vw,2.4rem)] leading-tight text-white">{title}</h2>
      </div>
      {right}
    </Reveal>
  );
}
