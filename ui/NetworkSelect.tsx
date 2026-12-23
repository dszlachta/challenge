import { EthIcon } from "./EthIcon";

type NetworkSelectProps = { value: string; label: string; asLabel?: boolean };

export function NetworkSelect({ value, label, asLabel = false }: NetworkSelectProps) {
  const select = (
    <div className="relative mt-2">
      <select
        disabled
        value={value}
        className="w-full appearance-none rounded-[18px] bg-card py-2 pr-10 pl-12 text-[16px] text-white"
      >
        <option value={value}>{label}</option>
      </select>
      <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2">
        <EthIcon />
      </span>
      <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-muted">
        ⌄
      </span>
    </div>
  );

  if (asLabel) {
    return (
      <label className="mt-5 block text-[15px] text-muted">
        Network
        {select}
      </label>
    );
  }

  return (
    <>
      <p className="mt-5 text-[15px] text-muted">Network</p>
      {select}
    </>
  );
}
