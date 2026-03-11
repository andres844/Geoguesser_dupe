interface GuessButtonProps {
  onClick: () => void;
  disabled?: boolean;
  label?: string;
}

export function GuessButton({ onClick, disabled, label = 'Submit Guess' }: GuessButtonProps) {
  return (
    <button
      type="button"
      className="world-button-primary w-full py-3 text-base"
      onClick={onClick}
      disabled={disabled}
    >
      {label}
    </button>
  );
}
