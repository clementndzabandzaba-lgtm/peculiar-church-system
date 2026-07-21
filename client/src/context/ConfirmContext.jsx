import { createContext, useCallback, useContext, useRef, useState } from 'react';

const ConfirmContext = createContext(null);

export function ConfirmProvider({ children }) {
  const [state, setState] = useState(null); // { message, danger }
  const resolver = useRef(null);

  const confirm = useCallback((message, options = {}) => {
    setState({ message, danger: options.danger !== false, confirmLabel: options.confirmLabel || 'Delete' });
    return new Promise((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  function settle(result) {
    resolver.current?.(result);
    resolver.current = null;
    setState(null);
  }

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {state && (
        <div className="confirm-modal-backdrop" onClick={() => settle(false)}>
          <div className="confirm-modal-card" onClick={(e) => e.stopPropagation()} role="alertdialog" aria-modal="true">
            <p className="confirm-modal-message">{state.message}</p>
            <div className="confirm-modal-actions">
              <button type="button" className="btn-ghost" onClick={() => settle(false)}>Cancel</button>
              <button
                type="button"
                className={state.danger ? 'btn-danger' : ''}
                onClick={() => settle(true)}
                autoFocus
              >
                {state.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const confirm = useContext(ConfirmContext);
  if (!confirm) throw new Error('useConfirm must be used within a ConfirmProvider');
  return confirm;
}
