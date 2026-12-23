export function PageHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header>
      <h1 className="display text-5xl lg:text-7xl">{title}</h1>
      {children && <p className="mt-2 max-w-2xl text-muted-foreground">{children}</p>}
    </header>
  );
}
