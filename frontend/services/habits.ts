import api from './api';

export interface Habit {
  id: number;
  user_id: number;
  date: string;
  sleep_hours?: number;
  activity_minutes?: number;
  screen_time_minutes?: number;
  created_at: string;
  updated_at: string;
}

export interface CreateHabitRequest {
  date: string;
  sleep_hours?: number;
  activity_minutes?: number;
  screen_time_minutes?: number;
}

export interface HabitStats {
  total_days: number;
  current_streak: number;
  completion_rate: number;
  today_habit?: Habit;
}

export const habitsService = {
  // Get today's habit
  getTodayHabit: async (): Promise<Habit | null> => {
    try {
      // Get today's date in Asia/Jakarta timezone (WIB)
      const formatter = new Intl.DateTimeFormat('en-CA', { 
        timeZone: 'Asia/Jakarta',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
      const today = formatter.format(new Date()); // Returns YYYY-MM-DD
      
      const response = await api.get('/habits');
      const habits: Habit[] = response.data;
      
      const todayHabit = habits.find(h => {
        const habitDate = h.date.split('T')[0]; // Get only date part
        return habitDate === today;
      });
      
      return todayHabit || null;
    } catch (error) {
      console.error('Error fetching today habit:', error);
      return null;
    }
  },

  // Get user habits
  getUserHabits: async (): Promise<Habit[]> => {
    const response = await api.get('/habits');
    return response.data;
  },

  // Create habit
  createHabit: async (data: CreateHabitRequest): Promise<Habit> => {
    const response = await api.post('/habits', data);
    return response.data;
  },

  // Get habit stats (calculated on frontend for now)
  getHabitStats: async (): Promise<HabitStats> => {
    try {
      const habits = await habitsService.getUserHabits();
      
      // Calculate stats
      const totalDays = habits.length;
      
      // Get today's date in Asia/Jakarta timezone (WIB) - SIMPLIFIED
      const formatter = new Intl.DateTimeFormat('en-CA', { 
        timeZone: 'Asia/Jakarta',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
      const today = formatter.format(new Date()); // Returns YYYY-MM-DD
      
      const todayHabit = habits.find(h => h.date.startsWith(today));
      
      // Calculate streak
      let streak = 0;
      const sortedHabits = habits.sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      
      for (let i = 0; i < sortedHabits.length; i++) {
        const habitDate = new Date(sortedHabits[i].date);
        const expectedDate = new Date();
        expectedDate.setDate(expectedDate.getDate() - i);
        
        if (habitDate.toDateString() === expectedDate.toDateString()) {
          streak++;
        } else {
          break;
        }
      }
      
      // Calculate completion rate (last 7 days)
      const last7Days = habits.slice(0, 7);
      const completedCount = last7Days.filter(h => 
        (h.sleep_hours ?? 0) >= 7 && (h.sleep_hours ?? 0) <= 8 &&
        (h.activity_minutes ?? 0) >= 30 &&
        ((h.screen_time_minutes ?? 0) / 60) <= 3
      ).length;
      const completionRate = last7Days.length > 0 
        ? Math.round((completedCount / last7Days.length) * 100) 
        : 0;
      
      return {
        total_days: totalDays,
        current_streak: streak,
        completion_rate: completionRate,
        today_habit: todayHabit,
      };
    } catch (error) {
      console.error('Error calculating stats:', error);
      return {
        total_days: 0,
        current_streak: 0,
        completion_rate: 0,
      };
    }
  },
};
