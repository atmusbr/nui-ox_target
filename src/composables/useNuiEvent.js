import { getCurrentInstance, onMounted, onBeforeUnmount } from "vue";

const handlers = new Map();
let isListenerRegistered = false;
let messageListener = null;

/**
 * Registra um handler para mensagens NUI no formato `{ event, ...payload }`
 * enviadas via `SendNUIMessage`. O nome do evento vem na chave `event`; o
 * restante do objeto é entregue como payload (ou `undefined` se vazio).
 * Remove-se automaticamente no unmount.
 * @param {string} event
 * @param {(payload: any) => void} callback
 * @returns {() => void} Função para remover o handler manualmente.
 */
export function useNuiEvent(event, callback) {
  const instance = getCurrentInstance();
  const name = event;

  const register = () => {
    if (!isListenerRegistered) {
      messageListener = (e) => {
        if (!e.data || typeof e.data !== "object") return;
        const { event: eventName, ...payload } = e.data;
        if (typeof eventName !== "string") return;
        const set = handlers.get(eventName);
        if (set?.size) {
          const data = Object.keys(payload).length === 0 ? undefined : payload;
          set.forEach((cb) => cb(data));
        }
      };
      window.addEventListener("message", messageListener);
      isListenerRegistered = true;
    }
    if (!handlers.has(name)) handlers.set(name, new Set());
    handlers.get(name).add(callback);
  };

  const unregister = () => {
    const set = handlers.get(name);
    if (set) {
      set.delete(callback);
      if (set.size === 0) handlers.delete(name);
    }
    if (isListenerRegistered && handlers.size === 0 && messageListener) {
      window.removeEventListener("message", messageListener);
      isListenerRegistered = false;
      messageListener = null;
    }
  };

  if (instance) {
    onMounted(register, instance);
    onBeforeUnmount(unregister, instance);
  } else {
    register();
  }

  return unregister;
}
