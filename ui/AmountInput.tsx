type AmountInputProps = { value: string; disabled?: boolean; onChange: (value: string) => void };

export function AmountInput({ value, disabled = false, onChange }: AmountInputProps) {
  return (
    <input
      value={value}
      inputMode="decimal"
      placeholder="0.00"
      disabled={disabled}
      className="w-full bg-transparent text-[40px] leading-none text-white outline-none placeholder:text-[#5c5c5c]"
      onChange={(event) => {
        onChange(event.target.value);
      }}
    />
  );
}
