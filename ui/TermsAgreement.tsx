type TermsAgreementProps = {
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
};

export function TermsAgreement({ checked, disabled = false, onChange }: TermsAgreementProps) {
  return (
    <label className="mt-5 flex items-center gap-3 text-[14px] text-muted">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        className="h-5 w-5 rounded border border-card-border bg-transparent"
        onChange={(event) => {
          onChange(event.target.checked);
        }}
      />
      <span>
        I agree to the <span className="text-[#7aa2ff]">Terms of Use</span>.
      </span>
    </label>
  );
}
