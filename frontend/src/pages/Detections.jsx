import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import useDetections from '../hooks/useDetections';
import { deleteDetection } from '../services/api';
import FilterBar from '../components/detections/FilterBar';
import DetectionTable from '../components/detections/DetectionTable';
import DetectionModal from '../components/detections/DetectionModal';

const Detections = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const [limit] = useState(15);
  
  const [filters, setFilters] = useState({
    animal_name: '',
    severity: '',
    start_date: '',
    end_date: '',
    alert_triggered: '',
  });

  const [selectedId, setSelectedId] = useState(null);

  // Parse direct ID from search params (e.g. from recent detections click)
  useEffect(() => {
    const idParam = searchParams.get('id');
    if (idParam) {
      setSelectedId(parseInt(idParam));
    }
  }, [searchParams]);

  const queryParams = {
    limit,
    offset: (page - 1) * limit,
    animal_name: filters.animal_name || undefined,
    severity: filters.severity || undefined,
    start_date: filters.start_date || undefined,
    end_date: filters.end_date || undefined,
    alert_triggered: filters.alert_triggered === 'true' ? true : filters.alert_triggered === 'false' ? false : undefined,
  };

  const { data, loading, error, refetch } = useDetections(queryParams);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPage(1);
  };

  const handleReset = () => {
    setFilters({
      animal_name: '',
      severity: '',
      start_date: '',
      end_date: '',
      alert_triggered: '',
    });
    setPage(1);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this detection record?')) {
      try {
        await deleteDetection(id);
        refetch();
      } catch (err) {
        alert('Failed to delete detection: ' + err.message);
      }
    }
  };

  const handleView = (id) => {
    setSelectedId(id);
    setSearchParams({ id: String(id) });
  };

  const handleCloseModal = () => {
    setSelectedId(null);
    setSearchParams({});
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">Detection Logs</h1>
        <p className="text-gray-500 text-xs mt-1">
          Historical log database containing all camera trap telemetry records.
        </p>
      </div>

      {/* Filter Bar */}
      <FilterBar filters={filters} onChange={handleFilterChange} onReset={handleReset} />

      {/* Table */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24">
          <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3"></div>
          <p className="text-gray-500 text-xs font-mono">Querying historical logs...</p>
        </div>
      ) : error ? (
        <div className="card py-8 text-center border-red-500/20">
          <p className="text-red-400 text-sm mb-3">⚠ {error}</p>
          <button onClick={refetch} className="btn-primary text-xs">Retry Query</button>
        </div>
      ) : (
        <DetectionTable
          items={data.items}
          total={data.total}
          page={page}
          limit={limit}
          onPageChange={setPage}
          onView={handleView}
          onDelete={handleDelete}
        />
      )}

      {/* Modal View */}
      {selectedId && (
        <DetectionModal detectionId={selectedId} onClose={handleCloseModal} />
      )}
    </div>
  );
};

export default Detections;
