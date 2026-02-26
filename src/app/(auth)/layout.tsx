/**
 * Auth Layout
 *
 * Centered layout for login and signup pages.
 */

// TODO: Style with Tailwind — centered card on dark background

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      {children}
    </div>
  );
}
