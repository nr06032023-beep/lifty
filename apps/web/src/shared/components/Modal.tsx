import type { ReactNode } from "react";

type ModalProps = {
  title: string;
  open: boolean;
  children: ReactNode;
  onClose: () => void;
};

export function Modal({ title, open, children, onClose }: ModalProps): React.ReactElement | null {
  if (!open) return null;

  return (
    <div className="modal-backdrop" role="presentation">
      <div aria-modal="true" className="modal" role="dialog">
        <header>
          <h2>{title}</h2>
          <button type="button" onClick={onClose}>
            Cerrar
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}
