# Healthcare Data Request System - React Components

A modular React application for managing healthcare data requests from multiple providers, built with reusable components and custom hooks.

## Project Structure

```
react-healthcare/
├── App.jsx                           # Main app component
├── components/
│   ├── AppHeader.jsx                 # Application header with user info
│   ├── ActionsBar.jsx                # Search, filter, and new request button
│   ├── StatsCards.jsx                # Statistics dashboard cards
│   ├── RequestsTable.jsx             # Main table with sorting
│   ├── SortableHeader.jsx            # Reusable sortable column header
│   ├── RequestRow.jsx                # Individual expandable request row
│   ├── StatusBadge.jsx               # Color-coded status indicator
│   ├── RequestDetails.jsx            # Expandable detail content
│   └── NewRequestModal.jsx           # Modal for creating new requests
└── hooks/
    └── useRequestSorting.js          # Custom hooks for sorting and utilities
```

## Features

### Component Breakdown

**App.jsx** - Main orchestrator
- Manages global state (requests, filters, sorting, expanded rows)
- Coordinates between all child components
- Handles data flow and business logic
- Uses React hooks (useState, useMemo)

**AppHeader.jsx** - Static header
- Displays app title and user information
- No props or state - purely presentational

**ActionsBar.jsx** - Search and filters
- Props: `searchQuery`, `onSearchChange`, `statusFilter`, `onStatusFilterChange`, `onNewRequest`
- Controlled input pattern
- Emits events for user interactions

**StatsCards.jsx** - Dashboard metrics
- Props: `requests` (array)
- Uses useMemo for efficient recalculation
- Automatically calculates stats from requests

**RequestsTable.jsx** - Main data table
- Props: `requests`, `expandedRows`, `onToggleRow`, `sortField`, `sortDirection`, `onSort`
- Coordinates between SortableHeader and RequestRow components
- Shows empty state when no results

**SortableHeader.jsx** - Reusable column header
- Props: `field`, `label`, `currentField`, `direction`, `onSort`
- Shows appropriate sort icon based on state
- Handles click events for sorting

**RequestRow.jsx** - Individual table row
- Props: `request`, `isExpanded`, `onToggle`
- Renders main row + conditional expandable detail row
- Uses React Fragment to return multiple elements

**StatusBadge.jsx** - Status indicator
- Props: `status`
- Uses custom hook for status utilities
- Displays color-coded badge with icon

**RequestDetails.jsx** - Expanded row content
- Props: `request`
- Conditional rendering based on status:
  - Completed: Data summary with download
  - Failed: Error details with retry options
  - Processing: Progress indicator
  - Pending: Queue status

**NewRequestModal.jsx** - Request creation
- Props: `onClose`, `onSubmit`
- Handles: Site selection, patient IDs (manual/CSV), date range
- Uses refs for file input
- Validates input before submission

### Custom Hooks

**hooks/useRequestSorting.js**
- `useRequestSorting(requests, sortField, sortDirection)` - Returns sorted array
- `useStatusUtils()` - Returns object with:
  - `getStatusColor(status)` - Returns Tailwind classes
  - `getStatusIcon(status)` - Returns SVG icon JSX

## Installation

```bash
# Create React app or add to existing project
npx create-react-app healthcare-app
cd healthcare-app

# Install Tailwind CSS
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

Configure `tailwind.config.js`:
```javascript
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

Add to `src/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

## Usage

### Basic Integration

```jsx
// src/index.js
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

### Using Individual Components

```jsx
import { useState, useMemo } from 'react';
import RequestsTable from './components/RequestsTable';
import { useRequestSorting } from './hooks/useRequestSorting';

function MyComponent() {
  const [requests, setRequests] = useState([...]);
  const [expandedRows, setExpandedRows] = useState(new Set());
  const [sortField, setSortField] = useState('requestedAt');
  const [sortDirection, setSortDirection] = useState('desc');

  const sortedRequests = useMemo(
    () => useRequestSorting(requests, sortField, sortDirection),
    [requests, sortField, sortDirection]
  );

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  return (
    <RequestsTable
      requests={sortedRequests}
      expandedRows={expandedRows}
      onToggleRow={(id) => {
        setExpandedRows(prev => {
          const newSet = new Set(prev);
          newSet.has(id) ? newSet.delete(id) : newSet.add(id);
          return newSet;
        });
      }}
      sortField={sortField}
      sortDirection={sortDirection}
      onSort={handleSort}
    />
  );
}
```

### Extending with API Integration

Replace mock data in `App.jsx`:

```jsx
import { useState, useEffect, useMemo } from 'react';

function App() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load initial data
  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const response = await fetch('/api/requests');
        const data = await response.json();
        setRequests(data);
      } catch (error) {
        console.error('Failed to fetch requests:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);

  // Handle new request submission
  const handleNewRequest = async (requestData) => {
    try {
      const response = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestData)
      });
      const newRequests = await response.json();
      setRequests(prev => [...newRequests, ...prev]);
    } catch (error) {
      console.error('Failed to create request:', error);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <App 
      initialRequests={requests}
      onNewRequest={handleNewRequest}
    />
  );
}
```

### Using with React Context

For larger apps, use Context API to avoid prop drilling:

```jsx
// RequestContext.js
import { createContext, useContext, useState } from 'react';

const RequestContext = createContext();

export const RequestProvider = ({ children }) => {
  const [requests, setRequests] = useState([]);
  const [expandedRows, setExpandedRows] = useState(new Set());
  
  return (
    <RequestContext.Provider value={{ 
      requests, 
      setRequests, 
      expandedRows, 
      setExpandedRows 
    }}>
      {children}
    </RequestContext.Provider>
  );
};

export const useRequests = () => useContext(RequestContext);

// In App.jsx
import { RequestProvider } from './RequestContext';

function App() {
  return (
    <RequestProvider>
      <AppContent />
    </RequestProvider>
  );
}
```

## Key Patterns

### Controlled Components
All form inputs are controlled components:
```jsx
<input
  value={searchQuery}
  onChange={(e) => setSearchQuery(e.target.value)}
/>
```

### Computed Values with useMemo
Expensive computations are memoized:
```jsx
const filteredRequests = useMemo(() => {
  return requests.filter(req => /* filter logic */);
}, [requests, searchQuery, statusFilter]);
```

### Set for Row Expansion
Using Set for efficient toggle operations:
```jsx
const toggleRow = (id) => {
  setExpandedRows(prev => {
    const newSet = new Set(prev);
    newSet.has(id) ? newSet.delete(id) : newSet.add(id);
    return newSet;
  });
};
```

### Prop Functions vs Inline Functions
Pass stable references when possible:
```jsx
// Good - stable reference
const handleSort = useCallback((field) => {
  // sort logic
}, [sortField, sortDirection]);

// Also good for simple cases
<ActionsBar onSearchChange={setSearchQuery} />
```

## Customization

### Styling
All styles use Tailwind CSS utility classes. Customize by:
- Modifying Tailwind config for theme colors
- Adjusting component classes directly
- Creating custom utility classes

### Adding New Status Types
1. Update `getStatusColor()` in `hooks/useRequestSorting.js`
2. Update `getStatusIcon()` in `hooks/useRequestSorting.js`
3. Add new condition in `RequestDetails.jsx`

### Adding New Sortable Columns
1. Add column to `RequestsTable.jsx` with `SortableHeader`
2. Update sort logic in `hooks/useRequestSorting.js`
3. Add corresponding data cell in `RequestRow.jsx`

### Creating Variants
Create alternative versions of components:
```jsx
// CompactRequestRow.jsx - smaller version
// DetailedStatsCards.jsx - with charts
// SimpleModal.jsx - without CSV upload
```

## Data Structure

### Request Object
```javascript
{
  id: 'REQ-2024-001-1',           // Unique request ID
  batchId: 'BATCH-2024-001',      // Batch grouping ID
  site: 'Memorial Hospital',       // Healthcare site name
  patientId: 'PT-12345',          // Patient identifier
  startDate: '2024-01-01',        // Query start date
  endDate: '2024-03-31',          // Query end date
  requestedBy: 'Dr. Sarah Chen',  // Requesting physician
  requestedAt: '2024-04-01 09:30',// Request timestamp
  status: 'completed',             // Status: pending|processing|completed|failed
  recordCount: 78,                 // Number of records (null if not completed)
  details: {                       // Details object (varies by status)
    encounters: 12,
    observations: 45,
    medications: 15,
    procedures: 6,
    downloadUrl: '/api/downloads/...'
  },
  error: {                         // Error object (only if failed)
    code: 'AUTH_FAILED',
    message: 'Authentication failed...',
    timestamp: '2024-04-02 11:02:45',
    retryable: true
  }
}
```

## Performance Considerations

- **useMemo** for expensive filtering/sorting operations
- **useCallback** for stable function references
- **Set** for O(1) row expansion lookups
- **React.Fragment** to avoid extra DOM nodes
- **Conditional rendering** to avoid unnecessary component renders

## Testing

```jsx
// Example test with React Testing Library
import { render, screen, fireEvent } from '@testing-library/react';
import ActionsBar from './components/ActionsBar';

test('calls onSearchChange when typing in search', () => {
  const handleSearch = jest.fn();
  render(<ActionsBar searchQuery="" onSearchChange={handleSearch} />);
  
  const input = screen.getByPlaceholderText(/search/i);
  fireEvent.change(input, { target: { value: 'PT-12345' } });
  
  expect(handleSearch).toHaveBeenCalledWith('PT-12345');
});
```

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

Requires modern browser with ES2020 support and React 18+.

## Dependencies

```json
{
  "dependencies": {
    "react": "^18.0.0",
    "react-dom": "^18.0.0"
  },
  "devDependencies": {
    "tailwindcss": "^3.0.0",
    "postcss": "^8.0.0",
    "autoprefixer": "^10.0.0"
  }
}
```

## License

This component library is provided as-is for healthcare application development.
