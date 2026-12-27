/**
 * Official SPACEX Auto logo.
 * The supplied Google Drive picture is the logo itself; no text wordmark is rendered.
 */
export default function SpaceXLogo({
  className = "h-6 w-auto",
  title = "SPACEX Auto logo",
}: {
  className?: string;
  title?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="https://drive.google.com/thumbnail?id=1nC2t7aAI5ZHeVm-zbs_LFvU6uAc9dMam&sz=w1000"
      alt={title}
      className={`block h-auto max-w-full object-contain ${className}`}
      loading="eager"
      referrerPolicy="no-referrer"
    />
  );
}
