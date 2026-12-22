interface PromotionFieldProps
  extends Omit<React.ComponentProps<"input">, "className"> {
  label: string;
  name: string;
}

/** Labelled input used by the create and edit promotion forms. */
export default function PromotionField({
  label,
  name,
  ...inputProps
}: PromotionFieldProps) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium">
        {label}
      </label>
      <input
        name={name}
        className="w-full border rounded-md p-2"
        required
        {...inputProps}
      />
    </div>
  );
}
