import { useEffect } from 'react';

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | The Peculiar Church` : 'The Peculiar Church';
  }, [title]);
}
