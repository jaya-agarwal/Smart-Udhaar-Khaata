import Header from "./Header";

export default function AppShell({ children, title, subtitle, showBack }) {
  return (
    <div className="min-h-screen bg-paper">
      <Header title={title} subtitle={subtitle} showBack={showBack} />
      <main className="mx-auto max-w-3xl px-4 sm:px-6 pb-10">{children}</main>
    </div>
  );
}
