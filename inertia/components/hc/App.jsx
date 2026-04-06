import React, { useState, useMemo } from 'react';
import AppHeader from './AppHeader';
import ActionsBar from './ActionsBar';
import StatsCards from './StatsCards';
import RequestsTable from './RequestsTable';
import NewRequestModal from './NewRequestModal';
import { useRequestSorting } from './useRequestSorting';

const App = () => {
  const [showNewRequest, setShowNewRequest] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [expandedRows, setExpandedRows] = useState(new Set());
  const [sortField, setSortField] = useState('requestedAt');
  const [sortDirection, setSortDirection] = useState('desc');

  const [requests, setRequests] = useState([
    {
      id: 'REQ-2024-001-1',
      batchId: 'BATCH-2024-001',
      site: 'Memorial Hospital',
      patientId: 'PT-12345',
      startDate: '2024-01-01',
      endDate: '2024-03-31',
      requestedBy: 'Dr. Sarah Chen',
      requestedAt: '2024-04-01 09:30',
      status: 'completed',
      recordCount: 78,
      details: {
        encounters: 12,
        observations: 45,
        medications: 15,
        procedures: 6,
        downloadUrl: '/api/downloads/req-2024-001-1.zip'
      },
      error: null
    },
    {
      id: 'REQ-2024-001-2',
      batchId: 'BATCH-2024-001',
      site: 'Memorial Hospital',
      patientId: 'PT-67890',
      startDate: '2024-01-01',
      endDate: '2024-03-31',
      requestedBy: 'Dr. Sarah Chen',
      requestedAt: '2024-04-01 09:30',
      status: 'completed',
      recordCount: 124,
      details: {
        encounters: 18,
        observations: 67,
        medications: 28,
        procedures: 11,
        downloadUrl: '/api/downloads/req-2024-001-2.zip'
      },
      error: null
    },
    {
      id: 'REQ-2024-002-1',
      batchId: 'BATCH-2024-002',
      site: 'City Medical Center',
      patientId: 'PT-11223',
      startDate: '2024-02-01',
      endDate: '2024-04-01',
      requestedBy: 'Dr. Sarah Chen',
      requestedAt: '2024-04-03 14:15',
      status: 'processing',
      recordCount: null,
      details: null,
      error: null
    },
    {
      id: 'REQ-2024-003-1',
      batchId: 'BATCH-2024-003',
      site: 'County General',
      patientId: 'PT-99887',
      startDate: '2024-01-15',
      endDate: '2024-03-15',
      requestedBy: 'Dr. Michael Torres',
      requestedAt: '2024-04-02 11:00',
      status: 'failed',
      recordCount: null,
      details: null,
      error: {
        code: 'AUTH_FAILED',
        message: 'Authentication failed - invalid credentials for County General',
        timestamp: '2024-04-02 11:02:45',
        retryable: true
      }
    },
    {
      id: 'REQ-2024-003-2',
      batchId: 'BATCH-2024-003',
      site: 'County General',
      patientId: 'PT-55443',
      startDate: '2024-01-15',
      endDate: '2024-03-15',
      requestedBy: 'Dr. Michael Torres',
      requestedAt: '2024-04-02 11:00',
      status: 'failed',
      recordCount: null,
      details: null,
      error: {
        code: 'AUTH_FAILED',
        message: 'Authentication failed - invalid credentials for County General',
        timestamp: '2024-04-02 11:02:45',
        retryable: true
      }
    },
    {
      id: 'REQ-2024-004-1',
      batchId: 'BATCH-2024-004',
      site: 'Regional Health Network',
      patientId: 'PT-33221',
      startDate: '2024-03-01',
      endDate: '2024-04-05',
      requestedBy: 'Dr. Sarah Chen',
      requestedAt: '2024-04-05 16:45',
      status: 'pending',
      recordCount: null,
      details: null,
      error: null
    }
  ]);

  const filteredAndSortedRequests = useMemo(() => {
    const filtered = requests.filter(req => {
      const matchesSearch = !searchQuery || 
        req.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        req.batchId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        req.site.toLowerCase().includes(searchQuery.toLowerCase()) ||
        req.patientId.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || req.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });

    return useRequestSorting(filtered, sortField, sortDirection);
  }, [requests, searchQuery, statusFilter, sortField, sortDirection]);

  const handleNewRequest = (requestData) => {
    const batchId = `BATCH-2024-${String(Math.floor(requests.length / 3) + 1).padStart(3, '0')}`;
    const timestamp = new Date().toLocaleString('en-US', { 
      year: 'numeric', 
      month: '2-digit', 
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });

    const newRequests = requestData.patientIds.map((patientId, index) => ({
      id: `REQ-2024-${String(requests.length + index + 1).padStart(3, '0')}-${index + 1}`,
      batchId,
      site: requestData.site,
      patientId,
      startDate: requestData.startDate,
      endDate: requestData.endDate,
      requestedBy: 'Dr. Sarah Chen',
      requestedAt: timestamp,
      status: 'pending',
      recordCount: null,
      details: null,
      error: null
    }));

    setRequests([...newRequests, ...requests]);
    setShowNewRequest(false);
  };

  const toggleRowExpansion = (requestId) => {
    setExpandedRows(prev => {
      const newSet = new Set(prev);
      if (newSet.has(requestId)) {
        newSet.delete(requestId);
      } else {
        newSet.add(requestId);
      }
      return newSet;
    });
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800 antialiased">
      <AppHeader />
      
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-12 lg:py-16 space-y-12 lg:space-y-14">
        <ActionsBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          onNewRequest={() => setShowNewRequest(true)}
        />

        <StatsCards requests={requests} />

        <RequestsTable
          requests={filteredAndSortedRequests}
          expandedRows={expandedRows}
          onToggleRow={toggleRowExpansion}
          sortField={sortField}
          sortDirection={sortDirection}
          onSort={handleSort}
        />
      </div>

      {showNewRequest && (
        <NewRequestModal
          onClose={() => setShowNewRequest(false)}
          onSubmit={handleNewRequest}
        />
      )}
    </div>
  );
};

export default App;
