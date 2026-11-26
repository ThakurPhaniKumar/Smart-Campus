import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

interface ModalContextValue {
  openModal: (title: string, content: ReactNode) => void;
  closeModal: () => void;
  modalTitle: string;
  modalContent: ReactNode;
  isModalOpen: boolean;
}

const ModalContext = createContext<ModalContextValue | null>(null);

export function ModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState<ReactNode>(null);

  const openModal = useCallback((title: string, content: ReactNode) => {
    setTitle(title);
    setContent(content);
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <ModalContext.Provider value={{ openModal, closeModal, modalTitle: title, modalContent: content, isModalOpen: isOpen }}>
      {children}
    </ModalContext.Provider>
  );
}

export function useModal() {
  const ctx = useContext(ModalContext);
  if (!ctx) throw new Error("useModal must be used within ModalProvider");
  return ctx;
}
