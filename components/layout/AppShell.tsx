import { BottomNav } from "./BottomNav";
import { PageTransition } from "./PageTransition";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-background">
      <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col">
        <main
          className="flex-1 px-4 pb-28 pt-[calc(2.5rem+env(safe-area-inset-top,0px))]"
        >
          <PageTransition>{children}</PageTransition>
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
