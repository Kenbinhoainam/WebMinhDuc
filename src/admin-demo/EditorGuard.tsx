import {createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode} from 'react';
import {Link, useLocation, useNavigate, type LinkProps, type NavigateOptions, type To} from 'react-router-dom';
import {Modal} from '../shared';

export interface EditorState {
  dirty: boolean;
  saveDraft(): boolean;
  discard(): void;
  focusError(): void;
}
interface Guard {
  register(editor: () => EditorState): () => void;
  request(action: () => void): void;
}
const GuardContext = createContext<Guard | null>(null);

export function useEditorGuard(editor: EditorState) {
  const guard = useContext(GuardContext);
  const latest = useRef(editor);
  latest.current = editor;
  useEffect(() => guard?.register(() => latest.current), [guard]);
}

export function useGuardedNavigate() {
  const guard = useContext(GuardContext);
  const navigate = useNavigate();
  return (to: To, options?: NavigateOptions) => {
    const action = () => { void navigate(to, options); };
    if (guard) guard.request(action);
    else action();
  };
}

/** Keep native link affordances, including opening another tab with a modifier. */
export function GuardedLink({to, onClick, children, ...props}: LinkProps) {
  const navigate = useGuardedNavigate();
  return <Link {...props} to={to} onClick={event => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.altKey ||
        event.ctrlKey || event.shiftKey || (props.target && props.target !== '_self')) return;
    event.preventDefault();
    navigate(to, {replace: props.replace, state: props.state, relative: props.relative,
      preventScrollReset: props.preventScrollReset});
  }}>{children}</Link>;
}

export function EditorGuard({children, onPrompt}: {children: ReactNode; onPrompt?: () => void}) {
  const beforePrompt = useRef(onPrompt);
  beforePrompt.current = onPrompt;
  const location = useLocation();
  const editor = useRef<(() => EditorState) | null>(null);
  const [leave, setLeave] = useState<(() => void) | null>(null);
  const index = useRef<number | undefined>(undefined);
  const returning = useRef(false);
  const replaying = useRef(false);
  const pendingPop = useRef<(() => void) | null>(null);
  const register = useCallback((reader: () => EditorState) => {
    editor.current = reader;
    return () => { if (editor.current === reader) editor.current = null; };
  }, []);
  const request = useCallback((action: () => void) => {
    if (editor.current?.().dirty) {
      beforePrompt.current?.();
      setLeave(() => action);
    } else action();
  }, []);
  // BrowserRouter stores a history index for same-document push/replace. Undo a
  // POP before the router unmounts the editor, then replay its exact delta on consent.
  useEffect(() => { index.current = window.history.state?.idx; }, [location.key]);
  useEffect(() => {
    let restoreFrame = 0;
    function restoreAcceptedIndex() {
      cancelAnimationFrame(restoreFrame);
      restoreFrame = requestAnimationFrame(() => {
        const observed = window.history.state?.idx;
        if (returning.current && typeof observed === 'number' && typeof index.current === 'number' && observed !== index.current) {
          window.history.go(index.current - observed);
        }
      });
    }
    function onPop(event: PopStateEvent) {
      if (replaying.current) { replaying.current = false; return; }
      if (returning.current) {
        event.stopImmediatePropagation();
        if (event.state?.idx === index.current) {
          returning.current = false;
          const action = pendingPop.current;
          pendingPop.current = null;
          if (action) request(action);
        } else {
          // Another Back/Forward may have overtaken the scheduled restoration.
          restoreAcceptedIndex();
        }
        return;
      }
      if (!editor.current?.().dirty || typeof index.current !== 'number' ||
          typeof event.state?.idx !== 'number') return;
      const delta = event.state.idx - index.current;
      if (!delta) return;
      event.stopImmediatePropagation();
      returning.current = true;
      pendingPop.current = () => { replaying.current = true; window.history.go(delta); };
      restoreAcceptedIndex();
    }
    function onUnload(event: BeforeUnloadEvent) {
      if (editor.current?.().dirty) { event.preventDefault(); event.returnValue = ''; }
    }
    const popGuardKey = Symbol.for('minhduc.popstate-guard');
    const popHostKey = Symbol.for('minhduc.popstate-host');
    const store = window as unknown as Record<symbol, unknown>;
    const hasHost = Boolean(store[popHostKey]);
    store[popGuardKey] = onPop;
    if (!hasHost) window.addEventListener('popstate', onPop, true);
    window.addEventListener('beforeunload', onUnload);
    return () => {
      cancelAnimationFrame(restoreFrame);
      if (store[popGuardKey] === onPop) delete store[popGuardKey];
      if (!hasHost) window.removeEventListener('popstate', onPop, true);
      window.removeEventListener('beforeunload', onUnload);
    };
  }, [request]);

  // Keep the provider identity stable so an editor stays registered across dialog updates.
  const [guard] = useState<Guard>(() => ({register, request}));
  function resolve(save: boolean) {
    const current = editor.current?.();
    setLeave(null);
    if (current && save && !current.saveDraft()) {
      requestAnimationFrame(() => current.focusError());
      return;
    }
    if (!save) current?.discard();
    leave?.();
  }
  return <GuardContext.Provider value={guard}>{children}
    {leave && <Modal title="Bạn có thay đổi chưa lưu" onClose={() => setLeave(null)}>
      <p>Chọn lưu bản nháp để tiếp tục ở nơi khác. Bỏ thay đổi sẽ giữ lại bản đã lưu gần nhất.</p>
      <div className="admin-dialog-actions">
        <button type="button" onClick={() => setLeave(null)}>Tiếp tục chỉnh sửa</button>
        <button type="button" onClick={() => resolve(true)}>Lưu nháp &amp; rời đi</button>
        <button type="button" onClick={() => resolve(false)}>Bỏ thay đổi &amp; rời đi</button>
      </div>
    </Modal>}
  </GuardContext.Provider>;
}
