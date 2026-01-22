import api from './api';

export interface MentorNote {
  id: number;
  mentor_id: number;
  user_id: number;
  note: string;
  date: string;
  created_at: string;
  updated_at: string;
  mentor?: {
    id: number;
    name: string;
    email: string;
    role: string;
  };
}

export const mentorNotesService = {
  // Get mentor notes for current user
  getMyMentorNotes: async (): Promise<MentorNote[]> => {
    const response = await api.get('/mentor-notes/my-notes');
    return response.data;
  },

  // Get latest mentor note
  getLatestMentorNote: async (): Promise<MentorNote | null> => {
    const notes = await mentorNotesService.getMyMentorNotes();
    return notes.length > 0 ? notes[0] : null;
  },
};
