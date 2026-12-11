const BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api');

// ==========================================
// FIXED: the Google/GitHub buttons used to redirect to a relative
// `/api/auth/google` path, which the browser resolves against the
// FRONTEND's own origin (e.g. http://localhost:5173/api/auth/google) —
// there's no such route on the Vite dev server, so it just 404'd. This
// builds the URL against the actual API origin instead.
// ==========================================
export const getOAuthUrl = (provider: 'google' | 'github') => `${BASE_URL}/auth/${provider}`;

export const getAccessToken = () => localStorage.getItem('accessToken');
export const getRefreshToken = () => localStorage.getItem('refreshToken');
export const setTokens = (access: string, refresh: string) => {
  localStorage.setItem('accessToken', access);
  localStorage.setItem('refreshToken', refresh);
};
export const clearTokens = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
};

async function apiFetch<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAccessToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  let res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  if (res.status === 401) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      headers['Authorization'] = `Bearer ${getAccessToken()}`;
      res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
    } else {
      clearTokens();
      window.dispatchEvent(new Event('auth:logout'));
      throw new Error('Session expired. Please log in again.');
    }
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

async function tryRefresh(): Promise<boolean> {
  const refresh = getRefreshToken();
  if (!refresh) return false;
  try {
    const res = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: refresh }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    setTokens(data.data.accessToken, data.data.refreshToken);
    return true;
  } catch { return false; }
}

// ── Auth ──────────────────────────────────────────────────────────
export const authApi = {
  register: (body: any) => apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: any) => apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => apiFetch('/auth/logout', { method: 'POST' }),
  getMe: () => apiFetch('/auth/me'),
};

// ── Courses ───────────────────────────────────────────────────────
export const coursesApi = {
  getAll: (params?: Record<string, string | number>) => {
    const qs = params ? '?' + new URLSearchParams(params as any).toString() : '';
    return apiFetch(`/courses${qs}`);
  },
  getFeatured: () => apiFetch('/courses/featured'),
  getById: (id: string) => apiFetch(`/courses/${id}`),
  create: (data: any) => apiFetch('/courses', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => apiFetch(`/courses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => apiFetch(`/courses/${id}`, { method: 'DELETE' }),
  publish: (id: string) => apiFetch(`/courses/${id}/publish`, { method: 'PATCH' }),
  enroll: (courseId: string) => apiFetch(`/courses/${courseId}/enroll`, { method: 'POST' }),
  updateProgress: (courseId: string, lessonId: string) =>
    apiFetch(`/courses/${courseId}/progress`, { method: 'PATCH', body: JSON.stringify({ lessonId }) }),
  getReviews: (courseId: string) => apiFetch(`/courses/${courseId}/reviews`),
  createReview: (courseId: string, data: any) =>
    apiFetch(`/courses/${courseId}/reviews`, { method: 'POST', body: JSON.stringify(data) }),
  getLessons: (courseId: string) => apiFetch(`/courses/${courseId}/lessons`),
  createLesson: (courseId: string, data: any) =>
    apiFetch(`/courses/${courseId}/lessons`, { method: 'POST', body: JSON.stringify(data) }),
  deleteLesson: (courseId: string, lessonId: string) =>
    apiFetch(`/courses/${courseId}/lessons/${lessonId}`, { method: 'DELETE' }),
};

// ── Categories ────────────────────────────────────────────────────
export const categoriesApi = {
  getAll: () => apiFetch('/categories'),
};

// ── Users ─────────────────────────────────────────────────────────
export const usersApi = {
  getProfile: () => apiFetch('/users/profile'),
  updateProfile: (data: any) => apiFetch('/users/profile', { method: 'PUT', body: JSON.stringify(data) }),
  changePassword: (data: any) => apiFetch('/users/change-password', { method: 'PUT', body: JSON.stringify(data) }),
  getInstructors: (params?: any) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return apiFetch(`/users/instructors${qs}`);
  },
};

// ── Enrollments ───────────────────────────────────────────────────
export const enrollmentsApi = {
  getMy: () => apiFetch('/enrollments/my'),
  delete: (enrollmentId: string) => apiFetch(`/enrollments/${enrollmentId}`, { method: 'DELETE' }),
  // FIXED: instructor approves a specific student's enrollment request —
  // this actually grants that student access (creates a real enrollment
  // record), instead of the old code which accidentally tried to enroll
  // the instructor themselves.
  approveForStudent: (courseId: string, userId: string) =>
    apiFetch(`/enrollments/courses/${courseId}/students/${userId}/approve`, { method: 'POST' }),
};

// ── Cart & Wishlist storage helpers ───────────────────────────────
// Strip heavy nested data (such as base64 lesson videos in `sections` or
// `reviews`) before persisting to localStorage so QuotaExceededError never
// breaks Add to Cart, Buy Now, or Save on CourseDetailPage.
function toStoredCourse(course: any, timestampField: 'addedAt' | 'savedAt') {
  return {
    id: course.id,
    title: course.title,
    price: course.price,
    thumbnail: course.thumbnail,
    rating: course.rating,
    totalStudents: course.totalStudents,
    level: course.level,
    [timestampField]: new Date().toISOString(),
  };
}

function addStoredCourse(
  storageKey: string,
  eventName: string,
  currentList: any[],
  course: any,
  timestampField: 'addedAt' | 'savedAt'
): any[] {
  if (!course?.id || currentList.find((c: any) => c.id === course.id)) return currentList;
  const entry = toStoredCourse(course, timestampField);
  const updated = [
    ...currentList.map((c: any) => ({ ...toStoredCourse(c, timestampField), [timestampField]: c[timestampField] || entry[timestampField] })),
    entry,
  ];
  try {
    localStorage.setItem(storageKey, JSON.stringify(updated));
  } catch {
    // Retry without inline data-URI thumbnails if localStorage quota is tight
    const slimUpdated = updated.map((c: any) =>
      typeof c.thumbnail === 'string' && c.thumbnail.startsWith('data:')
        ? { ...c, thumbnail: '' }
        : c
    );
    localStorage.setItem(storageKey, JSON.stringify(slimUpdated));
  }
  window.dispatchEvent(new Event(eventName));
  return updated;
}

// ── Cart (localStorage-based, no backend needed) ──────────────────
export const cartApi = {
  get: (): any[] => {
    try { return JSON.parse(localStorage.getItem('ml_cart') || '[]'); } catch { return []; }
  },
  add: (course: any): any[] =>
    addStoredCourse('ml_cart', 'cart:updated', cartApi.get(), course, 'addedAt'),
  remove: (courseId: string): any[] => {
    const updated = cartApi.get().filter((c: any) => c.id !== courseId);
    localStorage.setItem('ml_cart', JSON.stringify(updated));
    window.dispatchEvent(new Event('cart:updated'));
    return updated;
  },
  clear: (): void => {
    localStorage.removeItem('ml_cart');
    window.dispatchEvent(new Event('cart:updated'));
  },
  count: (): number => cartApi.get().length,
};

// ── Wishlist (localStorage-based) ─────────────────────────────────
export const wishlistApi = {
  get: (): any[] => {
    try { return JSON.parse(localStorage.getItem('ml_wishlist') || '[]'); } catch { return []; }
  },
  add: (course: any): any[] =>
    addStoredCourse('ml_wishlist', 'wishlist:updated', wishlistApi.get(), course, 'savedAt'),
  remove: (courseId: string): any[] => {
    const updated = wishlistApi.get().filter((c: any) => c.id !== courseId);
    localStorage.setItem('ml_wishlist', JSON.stringify(updated));
    window.dispatchEvent(new Event('wishlist:updated'));
    return updated;
  },
  has: (courseId: string): boolean => wishlistApi.get().some((c: any) => c.id === courseId),
};

// ── Notifications (localStorage-based simulation) ─────────────────
export const notificationsApi = {
  get: (): any[] => {
    try { return JSON.parse(localStorage.getItem('ml_notifications') || '[]'); } catch { return []; }
  },
  add: (notif: any): void => {
    const list = notificationsApi.get();
    const updated = [{ ...notif, id: crypto.randomUUID(), createdAt: new Date().toISOString(), read: false }, ...list];
    localStorage.setItem('ml_notifications', JSON.stringify(updated));
  },
  markRead: (id: string): void => {
    const updated = notificationsApi.get().map((n: any) => n.id === id ? { ...n, read: true } : n);
    localStorage.setItem('ml_notifications', JSON.stringify(updated));
  },
  markAllRead: (): void => {
    const updated = notificationsApi.get().map((n: any) => ({ ...n, read: true }));
    localStorage.setItem('ml_notifications', JSON.stringify(updated));
  },
  approve: (notifId: string): void => {
    const updated = notificationsApi.get().map((n: any) =>
      n.id === notifId ? { ...n, status: 'approved', read: true } : n
    );
    localStorage.setItem('ml_notifications', JSON.stringify(updated));
  },
  reject: (notifId: string): void => {
    const updated = notificationsApi.get().map((n: any) =>
      n.id === notifId ? { ...n, status: 'rejected', read: true } : n
    );
    localStorage.setItem('ml_notifications', JSON.stringify(updated));
  },
  getApprovalStatus: (courseId: string, userId: string): 'pending' | 'approved' | 'rejected' | null => {
    const notifs = notificationsApi.get();
    const n = notifs.find((n: any) => n.courseId === courseId && n.userId === userId && n.type === 'enrollment_request');
    return n ? (n.status || 'pending') : null;
  },
  unreadCount: (): number => notificationsApi.get().filter((n: any) => !n.read).length,
};

// ── Instructor ────────────────────────────────────────────────────
export const instructorApi = {
  getCourses: () => apiFetch('/instructor/courses'),
  getStats: () => apiFetch('/instructor/stats'),
  getStudents: () => apiFetch('/instructor/students'),
};