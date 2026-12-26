import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

import { usePlayer } from "./PlayerProvider";
import { TrackRow } from "./TrackRow";

const sheetClass =
  "mx-auto max-h-[80svh] max-w-lg overflow-y-auto rounded-t-3xl border-glass-border bg-card pb-[max(1.5rem,env(safe-area-inset-bottom))]";

export function PanelSheet() {
  const { panel, setPanel, queue, history } = usePlayer();
  const isQueue = panel === "queue";
  const tracks = isQueue ? queue : history;

  return (
    <Sheet open={panel !== null} onOpenChange={(open) => !open && setPanel(null)}>
      <SheetContent side="bottom" className={sheetClass}>
        <SheetHeader className="text-left">
          <SheetTitle className="font-display text-xl">
            {isQueue ? "Fila de reprodução" : "Histórico"}
          </SheetTitle>
          <SheetDescription>
            {isQueue ? "O que toca em seguida." : "As últimas músicas que você ouviu."}
          </SheetDescription>
        </SheetHeader>
        <div className="mt-4 space-y-1">
          {tracks.length === 0 ? (
            <p className="py-6 text-sm text-muted-foreground">
              {isQueue ? "A fila está vazia." : "Você ainda não ouviu nenhuma música."}
            </p>
          ) : (
            tracks.map((track) => (
              <TrackRow key={track.id} track={track} {...(isQueue ? { list: queue } : {})} />
            ))
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function SettingsSheet() {
  const { settingsOpen, setSettingsOpen, apiKey, setApiKey } = usePlayer();
  const [draft, setDraft] = useState("");

  useEffect(() => {
    if (settingsOpen) setDraft(apiKey);
  }, [settingsOpen, apiKey]);

  return (
    <Sheet open={settingsOpen} onOpenChange={setSettingsOpen}>
      <SheetContent side="bottom" className={sheetClass}>
        <SheetHeader className="text-left">
          <SheetTitle className="font-display text-xl">Configurações</SheetTitle>
          <SheetDescription>
            Cole sua chave da YouTube Data API v3 para buscar músicas e playlists de verdade. Ela
            fica salva só neste aparelho.
          </SheetDescription>
        </SheetHeader>
        <form
          className="mt-5 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setApiKey(draft);
            setSettingsOpen(false);
            toast.success(draft.trim() ? "Chave salva" : "Chave removida");
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="yt-key">Chave da API do YouTube</Label>
            <Input
              id="yt-key"
              type="password"
              autoComplete="off"
              placeholder="AIza…"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="h-12 rounded-full px-5"
            />
            <p className="text-xs leading-relaxed text-muted-foreground">
              Crie a chave no Google Cloud Console: ative a “YouTube Data API v3” e gere uma chave
              em Credenciais. Sem chave, o app usa as músicas de demonstração.
            </p>
          </div>
          <div className="flex gap-2">
            <Button type="submit" className="h-12 flex-1 rounded-full">
              Salvar
            </Button>
            {apiKey ? (
              <Button
                type="button"
                variant="secondary"
                className="h-12 rounded-full px-6"
                onClick={() => {
                  setApiKey("");
                  setDraft("");
                  toast.success("Chave removida");
                }}
              >
                Remover
              </Button>
            ) : null}
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
