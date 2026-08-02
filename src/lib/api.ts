const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    cache: 'no-store', // بيانات لوحة التحكم دائمًا حيّة، بلا تخزين مؤقت
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: 'حدث خطأ غير متوقع' }));
    throw new ApiError(body.message || 'حدث خطأ غير متوقع', res.status);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ---------- مصادقة ----------
export const login = (identifier: string, password: string) =>
  request<{ user: any; accessToken: string }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier, password }),
  });
export const getMe = (token: string) => request<any>('/auth/me', {}, token);

// ---------- منتجات ----------
export const getProducts = (token: string, params: Record<string, any> = {}) => {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined) as any).toString();
  return request<{ items: any[]; total: number }>(`/products${qs ? `?${qs}` : ''}`, {}, token);
};
export const createProduct = (token: string, data: any) =>
  request('/admin/products', { method: 'POST', body: JSON.stringify(data) }, token);
export const updateProduct = (token: string, id: string, data: any) =>
  request(`/admin/products/${id}`, { method: 'PATCH', body: JSON.stringify(data) }, token);
export const deleteProduct = (token: string, id: string) =>
  request(`/admin/products/${id}`, { method: 'DELETE' }, token);

export const presignUpload = (token: string, fileName: string, fileType: string) =>
  request<{ uploadUrl: string; publicUrl: string }>('/admin/uploads/presign', { method: 'POST', body: JSON.stringify({ fileName, fileType }) }, token);

// ---------- تصنيفات ----------
export const getCategories = () => request<any[]>('/categories');
export const createCategory = (token: string, data: any) =>
  request('/admin/categories', { method: 'POST', body: JSON.stringify(data) }, token);
export const deleteCategory = (token: string, id: string) =>
  request(`/admin/categories/${id}`, { method: 'DELETE' }, token);

// ---------- طلبات ----------
export const getOrders = (token: string) => request<any[]>('/admin/orders', {}, token);
export const updateOrderStatus = (token: string, id: string, status: string, note?: string) =>
  request(`/admin/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status, note }) }, token);
export const getSalesReport = (token: string, from?: string, to?: string) => {
  const qs = new URLSearchParams({ ...(from ? { from } : {}), ...(to ? { to } : {}) }).toString();
  return request<{ ordersCount: number; totalSales: number; averageOrderValue: number }>(`/admin/reports/sales${qs ? `?${qs}` : ''}`, {}, token);
};

// ---------- كوبونات ----------
export const createCoupon = (token: string, data: any) =>
  request('/admin/coupons', { method: 'POST', body: JSON.stringify(data) }, token);

// ---------- بنرات ----------
export const getBanners = () => request<any[]>('/banners');
export const createBanner = (token: string, data: any) =>
  request('/admin/banners', { method: 'POST', body: JSON.stringify(data) }, token);
export const deleteBanner = (token: string, id: string) =>
  request(`/admin/banners/${id}`, { method: 'DELETE' }, token);
