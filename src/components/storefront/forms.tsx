import { cn } from "@/lib/cn";

export function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="mb-2 block text-[11px] uppercase tracking-[0.22em] text-fg-muted">
      {children}
    </span>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        "w-full border-b border-line bg-transparent py-2 text-sm outline-none transition-[border-color] duration-300 focus:border-accent",
        props.className,
      )}
    />
  );
}

export function SelectInput(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={cn(
        "w-full border-b border-line bg-bg py-2 text-sm outline-none focus:border-accent",
        props.className,
      )}
    />
  );
}

export function AtelierButton({
  children,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex items-center justify-center border border-accent px-6 py-3 text-[11px] uppercase tracking-[0.22em] text-accent transition-colors duration-300 hover:bg-accent hover:text-bg disabled:opacity-40",
        className,
      )}
    >
      {children}
    </button>
  );
}
