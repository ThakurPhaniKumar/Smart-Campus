import { supabase } from './supabase.ts';

const nodeProcessEnv = typeof globalThis !== 'undefined' ? (globalThis as any).process?.env : undefined;
const API_BASE =
  (nodeProcessEnv && nodeProcessEnv.VITE_API_BASE_URL) ||
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL) ||
  'http://localhost:4000/api/v1';

async function getAuthHeader(): Promise<Record<string, string>> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token) {
      return { Authorization: `Bearer ${session.access_token}` };
    }
  } catch {
    // Supabase auth fallback
  }

  // Fallback to stored session token if demo mode
  try {
    const stored = localStorage.getItem('smart_campus_erp_session');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed.access_token) {
        return { Authorization: `Bearer ${parsed.access_token}` };
      }
    }
  } catch {
    // Ignore
  }

  return {};
}

export async function request<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ data: T | null; error: string | null }> {
  const url = `${API_BASE}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  const authHeaders = await getAuthHeader();

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...authHeaders,
    ...options.headers,
  };

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    const json = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        data: null,
        error: json?.error || `API error: ${response.status} ${response.statusText}`,
      };
    }

    return {
      data: (json?.data !== undefined ? json.data : json) as T,
      error: null,
    };
  } catch (err: any) {
    return {
      data: null,
      error: err.message || 'Network request failed. Ensure the UniPulse backend server is running.',
    };
  }
}

export const api = {
  get: <T>(endpoint: string) => request<T>(endpoint, { method: 'GET' }),
  post: <T>(endpoint: string, body: any) =>
    request<T>(endpoint, { method: 'POST', body: JSON.stringify(body) }),
  patch: <T>(endpoint: string, body: any) =>
    request<T>(endpoint, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: <T>(endpoint: string) => request<T>(endpoint, { method: 'DELETE' }),

  // Health
  health: () => request('/health', { method: 'GET' }),

  // Dashboard
  dashboard: {
    getMetrics: () => request('/dashboard/metrics', { method: 'GET' }),
  },

  // Attendance
  attendance: {
    getSummary: () => request('/attendance/summary', { method: 'GET' }),
    markSession: (payload: {
      courseCode: string;
      sectionId?: string;
      date: string;
      slot: string;
      topic?: string;
      venue?: string;
      records: Array<{ studentId: string; status: string; remarks?: string }>;
    }) => request('/attendance/mark', { method: 'POST', body: JSON.stringify(payload) }),
  },

  // Assignments
  assignments: {
    list: () => request('/assignments', { method: 'GET' }),
    create: (payload: {
      subjectCode: string;
      title: string;
      description?: string;
      dueDate?: string | null;
      maxMarks: number;
      attachmentUrl?: string | null;
      attachmentName?: string | null;
      assignmentType?: string;
      acceptedFileTypes?: string;
      maxFileSize?: number;
      allowLateSubmission?: boolean;
      rubric?: string | null;
      status?: 'draft' | 'published' | 'archived';
    }) => request('/assignments', { method: 'POST', body: JSON.stringify(payload) }),
    update: (id: string, payload: any) =>
      request(`/assignments/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
    delete: (id: string) => request(`/assignments/${id}`, { method: 'DELETE' }),
    getTodos: () => request('/assignments/todos', { method: 'GET' }),
    addTodo: (payload: { title: string; courseKey?: string; priority?: string; dueDate?: string; description?: string }) =>
      request('/assignments/todos', { method: 'POST', body: JSON.stringify(payload) }),
    updateTodo: (id: string, payload: { isCompleted?: boolean; title?: string; priority?: string; dueDate?: string }) =>
      request(`/assignments/todos/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
    deleteTodo: (id: string) => request(`/assignments/todos/${id}`, { method: 'DELETE' }),
  },

  // Submissions
  submissions: {
    submit: (payload: {
      assignmentId: string;
      filePath: string;
      originalFileName?: string;
      fileType?: string;
      fileSize?: number;
      studentComments?: string;
      repositoryUrl?: string;
    }) =>
      request('/submissions', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    getByAssignment: (assignmentId: string) =>
      request(`/submissions/assignment/${assignmentId}`, { method: 'GET' }),
    getSignedUrl: (submissionId: string) =>
      request(`/submissions/${submissionId}/signed-url`, { method: 'GET' }),
    grade: (
      submissionId: string,
      payload: {
        marksObtained: number;
        letterGrade?: string;
        feedback?: string | null;
        rubricScores?: any;
        aiGraded?: boolean;
        aiConfidence?: number;
      }
    ) =>
      request(`/submissions/${submissionId}/grade`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
  },

  // Notifications
  notifications: {
    list: () => request('/notifications', { method: 'GET' }),
    markRead: (id: string) => request(`/notifications/${id}/read`, { method: 'PATCH' }),
    markAllRead: () => request('/notifications/mark-all-read', { method: 'PATCH' }),
  },

  // Announcements
  announcements: {
    list: () => request('/announcements', { method: 'GET' }),
    create: (payload: {
      title: string;
      content: string;
      targetRole?: 'all' | 'student' | 'faculty' | 'admin';
      isImportant?: boolean;
    }) => request('/announcements', { method: 'POST', body: JSON.stringify(payload) }),
  },

  // Library
  library: {
    getCatalog: (query?: string) =>
      request(`/library/catalog${query ? `?q=${encodeURIComponent(query)}` : ''}`, {
        method: 'GET',
      }),
    getLoans: () => request('/library/loans', { method: 'GET' }),
    renewLoan: (id: string) => request(`/library/loans/${id}/renew`, { method: 'POST' }),
    reserveBook: (bookId: string) =>
      request('/library/reserve', { method: 'POST', body: JSON.stringify({ bookId }) }),
  },

  // Fees
  fees: {
    getInvoices: () => request('/fees/invoices', { method: 'GET' }),
    getMethods: () => request('/fees/methods', { method: 'GET' }),
    charge: (payload: {
      customerEmail: string;
      studentName?: string;
      rollNumber?: string;
      invoiceId?: string;
      subtotal: number;
      promoCode?: string;
      discount?: number;
      tax?: number;
      amount: number;
      currency?: string;
      method: string;
      details?: Record<string, any>;
      simulateDecline?: boolean;
    }) => request('/fees/charge', { method: 'POST', body: JSON.stringify(payload) }),
    getReceipt: (id: string) => request(`/fees/receipt/${id}`, { method: 'GET' }),
    refund: (transactionId: string) =>
      request('/fees/refund', { method: 'POST', body: JSON.stringify({ transactionId }) }),
    getTransactions: () => request('/fees/transactions', { method: 'GET' }),
    createOrder: (invoiceId: string, amount: number) =>
      request('/fees/create-order', {
        method: 'POST',
        body: JSON.stringify({ invoiceId, amount }),
      }),
    verifyPayment: (payload: {
      orderId: string;
      paymentId: string;
      signature: string;
      invoiceId: string;
    }) => request('/fees/verify-payment', { method: 'POST', body: JSON.stringify(payload) }),
  },

  // Placements
  placements: {
    getDrives: () => request('/placements/drives', { method: 'GET' }),
    apply: (driveId: string, resumePath: string) =>
      request('/placements/apply', {
        method: 'POST',
        body: JSON.stringify({ driveId, resumePath }),
      }),
  },

  // Mentorship
  mentorship: {
    getMyMentor: () => request('/mentorship/my-mentor', { method: 'GET' }),
    getMyMentees: () => request('/mentorship/my-mentees', { method: 'GET' }),
    createAppointment: (mentorId: string, scheduledAt: string, agenda: string) =>
      request('/mentorship/appointments', {
        method: 'POST',
        body: JSON.stringify({ mentorId, scheduledAt, agenda }),
      }),
    logMeeting: (payload: {
      studentId: string;
      meetingDate: string;
      topic: string;
      remarks?: string;
      actionItems: string[];
    }) => request('/mentorship/logs', { method: 'POST', body: JSON.stringify(payload) }),
  },

  // AI
  ai: {
    status: () => request('/ai/status', { method: 'GET' }),
    chat: (message: string, history: any[] = [], context?: any) =>
      request('/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ message, history, context }),
      }),
    grade: (assignmentTitle: string, studentAnswer: string, maxMarks: number, rubric?: string) =>
      request('/ai/grade', {
        method: 'POST',
        body: JSON.stringify({ assignmentTitle, studentAnswer, maxMarks, rubric }),
      }),
    atsScore: (resumeText: string, targetRole: string, jobDescription?: string) =>
      request('/ai/ats-score', {
        method: 'POST',
        body: JSON.stringify({ resumeText, targetRole, jobDescription }),
      }),
    documentAnalysis: (
      documentTitle: string,
      documentContent: string,
      task: 'summarize' | 'explain_section' | 'extract_points' | 'generate_mcq' | 'generate_qa' | 'flashcards',
      sectionQuery?: string
    ) =>
      request('/ai/document-analysis', {
        method: 'POST',
        body: JSON.stringify({ documentTitle, documentContent, task, sectionQuery }),
      }),
  },

  // Admin
  admin: {
    getUsers: (params?: { page?: number; limit?: number; role?: string; search?: string }) => {
      const sp = new URLSearchParams();
      if (params?.page) sp.set('page', String(params.page));
      if (params?.limit) sp.set('limit', String(params.limit));
      if (params?.role) sp.set('role', params.role);
      if (params?.search) sp.set('search', params.search);
      return request(`/admin/users?${sp.toString()}`, { method: 'GET' });
    },
    updateUserRole: (userId: string, role: string, department?: string | null) =>
      request(`/admin/users/${userId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ userId, role, department }),
      }),
    getAuditLogs: (page: number = 1) =>
      request(`/admin/audit-logs?page=${page}`, { method: 'GET' }),
    getDepartments: () => request('/admin/departments', { method: 'GET' }),
    getPrograms: () => request('/admin/programs', { method: 'GET' }),
    getStats: () => request('/admin/stats', { method: 'GET' }),
    getStudents: () => request('/admin/students', { method: 'GET' }),
    createStudent: (body: any) => request('/admin/students', { method: 'POST', body }),
    getFacultyList: (params?: {
      page?: number;
      limit?: number;
      search?: string;
      department?: string;
      designation?: string;
      status?: string;
    }) => {
      const q = new URLSearchParams();
      if (params?.page) q.set('page', String(params.page));
      if (params?.limit) q.set('limit', String(params.limit));
      if (params?.search) q.set('search', params.search);
      if (params?.department && params.department !== 'ALL') q.set('department', params.department);
      if (params?.designation && params.designation !== 'ALL') q.set('designation', params.designation);
      if (params?.status && params.status !== 'ALL') q.set('status', params.status);
      const qStr = q.toString();
      return request(`/admin/faculty${qStr ? `?${qStr}` : ''}`, { method: 'GET' });
    },
    getFacultyById: (id: string) => request(`/admin/faculty/${id}`, { method: 'GET' }),
    createFaculty: (body: any) => request('/admin/faculty', { method: 'POST', body: JSON.stringify(body) }),
    updateFaculty: (id: string, body: any) => request(`/admin/faculty/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    deleteFaculty: (id: string) => request(`/admin/faculty/${id}`, { method: 'DELETE' }),
    deleteUser: (id: string) => request(`/admin/users/${id}`, { method: 'DELETE' }),
  },

  // Timetable
  timetable: {
    getMaster: () => request('/timetable/master', { method: 'GET' }),
    checkConflict: (payload: { day: string; periodIndex: number; course: string; room?: string }) =>
      request('/timetable/check-conflict', { method: 'POST', body: JSON.stringify(payload) }),
    updateSlot: (payload: {
      day: string;
      periodIndex: number;
      course: string;
      type: string;
      room: string;
      force?: boolean;
    }) => request('/timetable/slot', { method: 'POST', body: JSON.stringify(payload) }),
    getFaculty: (id: string) => request(`/timetable/faculty/${id}`, { method: 'GET' }),
    publish: (publish?: boolean) =>
      request('/timetable/publish', { method: 'POST', body: JSON.stringify({ publish }) }),
    reset: () => request('/timetable/reset', { method: 'POST', body: JSON.stringify({}) }),
  },
};
