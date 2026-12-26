import { Settings } from "lucide-react";

import { GlassButton } from "./GlassButton";
import { usePlayer } from "./PlayerProvider";

export function PageHeader({ eyebrow, title }: { eyebrow: string; title: string }) {
  const { setSettingsOpen } = usePlayer();
  return (
    <header className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 pt-[max(1.5rem,env(safe-area-inset-top))]">
      <div className="min-w-0">
        <p className="eyebrow text-primary">{eyebrow}</p>
        <h1 className="mt-2 truncate text-4xl font-semibold tracking-tight">{title}</h1>
      </div>
      <GlassButton label="Configurações" onClick={() => setSettingsOpen(true)}>
        <Settings />
      </GlassButton>
    </header>
  );
}

export function DemoNotice() {
  const { apiKey, setSettingsOpen } = usePlayer();
  if (apiKey) return null;
  return (
    <div className="card-clay grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-3xl p-4">
      <p className="text-sm leading-snug">
        Modo demonstração. Adicione sua chave do YouTube para liberar todo o catálogo.
      </p>
      <button
        type="button"
        onClick={() => setSettingsOpen(true)}
        className="cursor-pointer rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background transition active:scale-95"
      >
        Adicionar
      </button>
    </div>
  );
}
