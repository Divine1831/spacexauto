import Reveal from "./Reveal";

export default function PageHero({
  kicker,
  title,
  subtitle,
  objectPosition = "center 30%",
}: {
  kicker: string;
  title: string;
  subtitle?: string;
  objectPosition?: string;
}) {
  return (
    <section className="relative flex min-h-[52vh] items-end overflow-hidden md:min-h-[62vh]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/hero-rocket.jpg"
        alt="Rocket booster landing above the ocean at sunset"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ objectPosition }}
      />
      <div className="absolute inset-0 bg-black/55" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-black/40" />
      <div className="relative mx-auto w-full max-w-[1500px] px-5 pb-12 pt-36 md:px-10 md:pb-16">
        <Reveal>
          <p className="text-[11px] font-semibold tracking-[0.4em] text-white/60">{kicker}</p>
          <h1 className="font-display mt-4 max-w-4xl text-[clamp(1.8rem,5vw,3.6rem)] leading-[1.15] text-white">
            {title}
          </h1>
          {subtitle && <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/70 md:text-base">{subtitle}</p>}
        </Reveal>
      </div>
    </section>
  );
}
