import { HeaderIcon } from "./HeaderIcon";
import { HelpIcon } from "./HelpIcon";
import { PersonIcon } from "./PersonIcon";

export function ScreenHeader({ title }: { title: string }) {
  return (
    <header className="flex items-center justify-between px-5 pt-4 pb-3">
      <HeaderIcon label="Profile">
        <PersonIcon />
      </HeaderIcon>
      <h1 className="font-display text-[28px] leading-none text-gold">{title}</h1>
      <HeaderIcon label="Help">
        <HelpIcon />
      </HeaderIcon>
    </header>
  );
}
