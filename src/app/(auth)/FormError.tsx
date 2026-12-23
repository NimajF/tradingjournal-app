export default function FormError({
  id,
  message,
  className = "",
}: {
  id?: string;
  message: string;
  className?: string;
}) {
  return (
    // role="alert" makes screen readers read the message when it shows up
    <p
      id={id}
      role="alert"
      className={`form-error text-xs text-danger ${className}`}
    >
      {message}
    </p>
  );
}
