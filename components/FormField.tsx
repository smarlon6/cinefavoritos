type Props = {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  error?: string;
};

export default function FormField({
  label,
  name,
  type = "text",
  autoComplete,
  error,
}: Props) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
      />
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}