import api from './api';

export interface Reflection {
  id: number;
  user_id: number;
  date: string;
  mood: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface CreateReflectionRequest {
  date: string;
  mood: string;
  notes: string;
}

export const reflectionsService = {
  // Get today's reflection
  getTodayReflection: async (): Promise<Reflection | null> => {
    try {
      // Get today's date in Asia/Jakarta timezone (WIB)
      const formatter = new Intl.DateTimeFormat('en-CA', { 
        timeZone: 'Asia/Jakarta',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
      const today = formatter.format(new Date()); // Returns YYYY-MM-DD
      
      const response = await api.get('/reflections');
      const reflections: Reflection[] = response.data;
      
      const todayReflection = reflections.find(r => {
        const reflectionDate = r.date.split('T')[0]; // Get only date part
        return reflectionDate === today;
      });
      
      return todayReflection || null;
    } catch (error) {
      console.error('Error fetching today reflection:', error);
      return null;
    }
  },

  // Get user reflections
  getUserReflections: async (): Promise<Reflection[]> => {
    const response = await api.get('/reflections');
    return response.data;
  },

  // Create reflection
  createReflection: async (data: CreateReflectionRequest): Promise<Reflection> => {
    const response = await api.post('/reflections', data);
    return response.data;
  },
};
