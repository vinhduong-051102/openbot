import type { HostTurnLimit, OpenBotDesktopApi } from "@openbot/contracts/ipc";
import { createEffect, createSignal } from "solid-js";

export interface ChannelHostTurnLimitSource {
  serverId: () => string | null;
  read: OpenBotDesktopApi["hostAdmin"]["getEffectiveTurnLimit"];
  onChanged: (serverId: string, listener: () => void) => () => void;
}

export function createChannelHostTurnLimit(
  source: ChannelHostTurnLimitSource,
  watching: () => boolean,
): () => HostTurnLimit | null {
  const [known, setKnown] = createSignal<{ serverId: string; turnLimit: HostTurnLimit } | null>(null);
  createEffect(
    () => (watching() ? source.serverId() : null),
    (serverId) => {
      if (serverId === null) return;
      let request = 0;
      const load = () => {
        const current = ++request;
        source.read(serverId).then(
          ({ turnLimit }) => {
            if (current === request) setKnown({ serverId, turnLimit });
          },
          () => {
            if (current === request) setKnown(null);
          },
        );
      };
      const stop = source.onChanged(serverId, load);
      load();
      return () => {
        request += 1;
        stop();
      };
    },
  );
  return () => {
    const limit = known();
    return limit && limit.serverId === source.serverId() ? limit.turnLimit : null;
  };
}
