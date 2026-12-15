/**
 * Preview-only marker for content that still needs to be supplied or approved.
 * Bright and dashed on purpose so it can't be mistaken for finished copy.
 */
const Placeholder = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <p
    data-placeholder
    className={`border-2 border-dashed border-fuchsia-600 bg-yellow-200 text-fuchsia-900 font-semibold text-sm rounded-md px-3 py-2 ${className}`}
  >
    [Placeholder: {children}]
  </p>
);

export default Placeholder;
