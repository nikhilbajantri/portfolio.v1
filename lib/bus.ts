// Tiny event bus: DOM sections and the 3D scene talk through this so neither
// imports the other (stem twitches, press events, legend changes, reveal beats).

type Handler = (payload?: unknown) => void;

const handlers = new Map<string, Set<Handler>>();

export const bus = {
  on(event: string, handler: Handler) {
    if (!handlers.has(event)) handlers.set(event, new Set());
    handlers.get(event)!.add(handler);
    return () => {
      handlers.get(event)?.delete(handler);
    };
  },
  emit(event: string, payload?: unknown) {
    handlers.get(event)?.forEach((h) => h(payload));
  },
};
