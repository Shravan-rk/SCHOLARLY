import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';

export function documentKey(label, index = 0) {
  return `${String(label).trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/gi, '') || `item-${index}`}`;
}

function readLocal(type, id) {
  try {
    const raw = localStorage.getItem(`scholarly_docs_${type}_${id}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

export function useDocumentChecklist(type, id, documents = [], user = null) {
  const [checkedDocs, setCheckedDocs] = useState(() => readLocal(type, id));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setCheckedDocs(readLocal(type, id));
    setReady(false);
    if (!user || !id) {
      setReady(true);
      return undefined;
    }
    let active = true;
    api
      .get(`/documents/${type}/${id}`)
      .then((d) => {
        if (!active) return;
        setCheckedDocs(new Set((d.items || []).filter((item) => item.completed).map((item) => item.key)));
      })
      .catch(() => active && setCheckedDocs(readLocal(type, id)))
      .finally(() => active && setReady(true));
    return () => {
      active = false;
    };
  }, [type, id, user]);

  useEffect(() => {
    if (user || !id) return;
    try {
      localStorage.setItem(`scholarly_docs_${type}_${id}`, JSON.stringify([...checkedDocs]));
    } catch {
      return undefined;
    }
  }, [type, id, checkedDocs, user]);

  const toggleDoc = useCallback(
    async (label, index) => {
      const key = documentKey(label, index);
      setCheckedDocs((prev) => {
        const next = new Set(prev);
        if (next.has(key)) next.delete(key);
        else next.add(key);
        return next;
      });
      if (user) {
        try {
          await api.post(`/documents/${type}/${id}/toggle`, { key, label });
        } catch {
          setCheckedDocs(readLocal(type, id));
        }
      }
    },
    [type, id, user]
  );

  return { checkedDocs, toggleDoc, ready };
}
