import { Icon } from "./Icon";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-lg @min-[40rem]:px-xl py-2xl">
      <main className="w-full max-w-[28rem]">
        <article className="bg-surface-card rounded-lg border border-outline-subtle p-xl @min-[40rem]:p-2xl card-shadow flex flex-col gap-xl">
          {children}
        </article>
      </main>
    </div>
  );
}

export function ErrorBox({ id, message }: { id?: string; message: string }) {
  return (
    <div
      id={id}
      role="alert"
      className="rounded-md bg-error-tint border border-error/20 px-lg py-md flex items-start gap-sm"
    >
      <Icon name="error" className="text-error shrink-0 mt-xs" />
      <p className="text-body-md text-on-error-container">{message}</p>
    </div>
  );
}

export function FieldIcon({ name }: { name: string }) {
  return (
    <Icon
      name={name}
      className="absolute left-md text-on-surface-subtle pointer-events-none"
    />
  );
}
