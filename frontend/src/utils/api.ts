const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export function getAuthHeader(): Record<string, string> {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  }
  return {};
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  
  const auth = getAuthHeader();
  if (auth.Authorization) {
    headers.set('Authorization', auth.Authorization);
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorMsg = 'An error occurred';
    try {
      const errorJson = await response.json();
      errorMsg = errorJson.detail || errorMsg;
    } catch (e) {}
    throw new Error(errorMsg);
  }

  return response.json() as Promise<T>;
}

export const api = {
  // Auth
  register: (body: any) => request<any>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: any) => request<any>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  getProfile: () => request<any>('/auth/profile'),
  updateProfile: (metadata: any) => request<any>('/auth/profile', { method: 'PUT', body: JSON.stringify(metadata) }),

  // Academic
  saveAcademicRecord: (body: any) => request<any>('/academic/record', { method: 'POST', body: JSON.stringify(body) }),
  getAcademicRecord: () => request<any>('/academic/record'),
  predictAcademic: () => request<any>('/academic/predict'),

  // Career
  saveCareerProfile: (body: any) => request<any>('/career/profile', { method: 'POST', body: JSON.stringify(body) }),
  getCareerProfile: () => request<any>('/career/profile'),
  predictCareer: () => request<any>('/career/predict'),

  // Financial
  saveFinancialRecord: (body: any) => request<any>('/financial/record', { method: 'POST', body: JSON.stringify(body) }),
  getFinancialRecord: () => request<any>('/financial/record'),
  predictFinancial: () => request<any>('/financial/predict'),

  // Productivity
  getTasks: () => request<any[]>('/productivity/tasks'),
  createTask: (body: any) => request<any>('/productivity/tasks', { method: 'POST', body: JSON.stringify(body) }),
  updateTask: (taskId: string, status: string) => request<any>(`/productivity/tasks/${taskId}?status=${status}`, { method: 'PUT' }),
  predictProductivity: () => request<any>('/productivity/predict'),

  // Simulator
  simulateScenario: (body: any) => request<any>('/simulator/simulate', { method: 'POST', body: JSON.stringify(body) }),

  // Goals
  getGoals: () => request<any[]>('/goals/'),
  createGoal: (body: any) => request<any>('/goals/', { method: 'POST', body: JSON.stringify(body) }),
  updateGoalMilestones: (goalId: string, milestones: any[]) => request<any>(`/goals/${goalId}`, { method: 'PUT', body: JSON.stringify(milestones) }),

  // Recommendations
  getRecommendations: () => request<any[]>('/recommendations/'),

  // Copilot AI
  chatCopilot: (message: string) => request<any>('/copilot/chat', { method: 'POST', body: JSON.stringify({ message }) }),

  // ML retrain
  retrainML: () => request<any>('/ml/train', { method: 'POST' }),
};
