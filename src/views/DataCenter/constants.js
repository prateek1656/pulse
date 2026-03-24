export const MOCK_BUCKETS = [
  {
    id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    type: 'doctor',
    status: 'pending',
    operations: 450,
    priority: 'high',
    created: '2m ago',
    source: 'practo_explorer_v2',
    estimated_time: 120,
  },
  {
    id: 'f9e8d7c6-b5a4-3210-fedc-ba0987654321',
    type: 'hospital',
    status: 'processing',
    operations: 234,
    priority: 'normal',
    created: '5m ago',
    source: 'justdial_explorer_v1',
    estimated_time: 78,
    progress: 52,
  },
  {
    id: 'xyz-789-specializations-uuid',
    type: 'specialization',
    status: 'completed',
    operations: 150,
    priority: 'low',
    created: '15m ago',
    source: 'do_script',
    completed_time: 45,
  },
  {
    id: 'failed-bucket-uuid-001',
    type: 'doctor',
    status: 'failed',
    operations: 320,
    priority: 'high',
    created: '1h ago',
    source: 'practo_explorer_v2',
    error: 'ValidationError: Invalid phone format',
    retry: 2,
    maxRetry: 3,
  },
];

export const MOCK_PREVIEW_DATA = {
  bucket_info: {
    bucket_id: 'a1b2c3d4-e5f6-7890',
    data_type: 'doctor',
    operation_type: 'INSERT',
    total_operations: 450,
    sample_size: 5,
  },
  impact_summary: {
    estimated_new_records: 380,
    estimated_updates: 70,
    estimated_deletions: 0,
    estimated_relationships: 1520,
    potential_duplicates: 12,
    validation_warnings: 5,
    database_impact: {
      Doctor: {
        current: 125000,
        after: 125380,
        growth: 380,
        growth_percent: 0.3,
      },
      Practice: {
        current: 156000,
        after: 156760,
        growth: 760,
        growth_percent: 0.49,
      },
    },
  },
  validation_issues: [
    {
      message: 'Phone numbers in non-standard format',
      severity: 'warning',
      count: 5,
      sample_indices: [2, 23, 45],
    },
  ],
  sample_operations: [
    {
      index: 0,
      operation_type: 'INSERT',
      target_entity: 'doctor',
      current_state: null,
      new_state: {
        name: 'Dr. Rajesh Kumar',
        specialization: 'Cardiology',
        years_experience: 15,
        mobile_number: '9876543210',
        email: 'rajesh.kumar@example.com',
        qualifications: ['MBBS', 'MD', 'DM Cardiology'],
      },
      validation_status: 'valid',
      conflicts: [],
      will_create: { doctor: 1, practices: 1, relationships: 3 },
    },
    {
      index: 1,
      operation_type: 'UPDATE',
      target_entity: 'doctor',
      current_state: {
        doctor_id: 12345,
        name: 'Dr. Priya Sharma',
        specialization: 'Pediatrics',
        years_experience: 10,
        mobile_number: '9876543211',
        email: 'old.email@example.com',
        updated_at: '2024-10-15T10:30:00Z',
      },
      new_state: {
        doctor_id: 12345,
        name: 'Dr. Priya Sharma',
        specialization: 'Pediatrics',
        years_experience: 12,
        mobile_number: '9876543211',
        email: 'priya.sharma@example.com',
        updated_at: '2024-11-17T14:30:00Z',
      },
      changed_fields: ['years_experience', 'email'],
      validation_status: 'valid',
      conflicts: [],
      will_update: { doctor: 1 },
    },
    {
      index: 2,
      operation_type: 'INSERT',
      target_entity: 'doctor',
      current_state: null,
      new_state: {
        name: 'Dr. Amit Patel',
        specialization: 'Orthopedics',
        mobile_number: '123456',
      },
      validation_status: 'warning',
      conflicts: [],
      will_create: { doctor: 1, practices: 1 },
    },
    {
      index: 3,
      operation_type: 'UPSERT',
      target_entity: 'hospital',
      current_state: {
        hospital_id: 5678,
        title: 'Apollo Hospital',
        city: 'Mumbai',
        rating: 4.5,
        bed_count: 200,
      },
      new_state: {
        hospital_id: 5678,
        title: 'Apollo Hospital',
        city: 'Mumbai',
        rating: 4.7,
        bed_count: 250,
      },
      changed_fields: ['rating', 'bed_count'],
      validation_status: 'valid',
      conflicts: [],
      will_update: { hospital: 1 },
    },
  ],
  performance_estimate: {
    estimated_duration_seconds: 9,
    estimated_db_queries: 2250,
    estimated_memory_mb: 45,
  },
};

export const MOCK_STATS = {
  total: 1289,
  pending: 234,
  processing: 12,
  completed: 1020,
  failed: 23,
  operations_per_sec: 45.23,
};

export const getStatusColor = (status) => {
  const colors = {
    pending: 'text-yellow-400 border-yellow-500/30',
    processing: 'text-blue-400 border-blue-500/30',
    completed: 'text-green-400 border-green-500/30',
    failed: 'text-red-400 border-red-500/30',
  };
  return colors[status] || 'text-gray-400';
};

export const getStatusIcon = (status) => {
  const icons = {
    pending: 'time',
    processing: 'refresh',
    completed: 'tick-circle',
    failed: 'error',
  };
  return icons[status] || 'circle';
};

export const getPriorityColor = (priority) => {
  const colors = {
    high: 'text-red-400',
    normal: 'text-blue-400',
    low: 'text-gray-400',
  };
  return colors[priority];
};

export const getOperationColor = (operation) => {
  const colors = {
    CREATE: 'text-green-400 border-green-500/50',
    INSERT: 'text-green-400 border-green-500/50',
    UPDATE: 'text-blue-400 border-blue-500/50',
    UPSERT: 'text-purple-400 border-purple-500/50',
    DELETE: 'text-red-400 border-red-500/50',
  };
  return colors[operation] || 'text-gray-400';
};

export const getOperationIcon = (operation) => {
  const icons = {
    CREATE: 'plus',
    INSERT: 'plus',
    UPDATE: 'refresh',
    UPSERT: 'swap-horizontal',
    DELETE: 'trash',
  };
  return icons[operation] || 'circle';
};

