export interface ModalRequest {
  id: string;
  text: string;
  icon?: string;
  showCancel?: boolean;
  onConfirm?: () => void;
  onCancel?: () => void;
}

type ModalListener = (req: ModalRequest | null) => void;

const listeners = new Set<ModalListener>();
let currentModal: ModalRequest | null = null;

export function showModal(options: {
  text: string;
  icon?: string;
  showCancel?: boolean;
  onConfirm?: () => void;
  onCancel?: () => void;
}): string {
  const id = `modal-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  currentModal = {
    id,
    text: options.text,
    icon: options.icon,
    showCancel: options.showCancel ?? true,
    onConfirm: options.onConfirm,
    onCancel: options.onCancel,
  };
  listeners.forEach((fn) => fn(currentModal));
  return id;
}

export function dismissModal(): void {
  currentModal = null;
  listeners.forEach((fn) => fn(null));
}

export function subscribeModal(listener: ModalListener): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function getCurrentModal(): ModalRequest | null {
  return currentModal;
}

export function showAlert(text: string, onConfirm?: () => void): string {
  return showModal({ text, showCancel: false, onConfirm });
}
