/**
 * Shared SPACEX Auto logo loaded from the Google Drive image supplied by the site owner.
 * Keep this component shared so the same mark appears throughout the site.
 */
export default function SpaceXLogo({
  className = "h-6 w-auto",
  title = "SPACEX Auto",
}: {
  className?: string;
  title?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="https://drive.google.com/uc?export=view&id=1nC2t7aAI5ZHeVm-zbs_LFvU6uAc9dMam"
      alt={title}
      className={`block object-contain ${className}`}
      loading="eager"
      referrerPolicy="no-referrer"
    />
  );
}
