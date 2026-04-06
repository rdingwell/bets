import React from 'react'

export const useRequestSorting = (requests, sortField, sortDirection) => {
  return [...requests].sort((a, b) => {
    let aValue, bValue

    switch (sortField) {
      case 'id':
        aValue = a.id
        bValue = b.id
        break
      case 'site':
        aValue = a.site
        bValue = b.site
        break
      case 'patientId':
        aValue = a.patientId
        bValue = b.patientId
        break
      case 'requestedBy':
        aValue = a.requestedBy
        bValue = b.requestedBy
        break
      case 'status':
        aValue = a.status
        bValue = b.status
        break
      case 'requestedAt':
        aValue = new Date(a.requestedAt).getTime()
        bValue = new Date(b.requestedAt).getTime()
        break
      case 'records':
      case 'recordCount':
        aValue = a.recordCount ?? -1
        bValue = b.recordCount ?? -1
        break
      default:
        return 0
    }

    if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1
    if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1
    return 0
  })
}

export const useStatusUtils = () => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'text-emerald-700 bg-emerald-50'
      case 'processing':
        return 'text-blue-700 bg-blue-50'
      case 'failed':
        return 'text-red-700 bg-red-50'
      case 'pending':
        return 'text-amber-700 bg-amber-50'
      default:
        return 'text-gray-700 bg-gray-50'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        )
      case 'processing':
      case 'pending':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        )
      case 'failed':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        )
      default:
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        )
    }
  }

  return { getStatusColor, getStatusIcon }
}
