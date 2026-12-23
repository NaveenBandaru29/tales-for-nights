/** Why the server refused a form, next to its button. */
export default function FormError({ message }: { message: string }) {
  if (!message) return null;

  return (
    <p role="alert" className="t-shake mt-5 rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
      {message}
    </p>
  );
}
