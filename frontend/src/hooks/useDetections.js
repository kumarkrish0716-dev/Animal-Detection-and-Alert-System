import { useState, useEffect, useCallback } from 'react';
import { fetchDetections } from '../services/api';

export const useDetections = (params = {}) => {
  const [data, setData] = useState({ total: 0, items: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchDetections(params);
      setData(result);
    } catch (e) {
      setError(e.message || 'Failed to load detections');
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(params)]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, refetch: load };
};

export default useDetections;
