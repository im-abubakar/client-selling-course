import { PayloadAction, createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { RootState } from '..';
import { shallowEqual, useSelector } from 'react-redux';


interface Lesson {
  id: string;
  title: string;
  duration: string;
  description?: string;
}

interface Module {
  id: number;
  title: string;
  lessons: Lesson[];
}

interface Course {
  id: number;
  modules: Module[];
}

interface PlayerState {
  course: Course | null;
  currentModuleIndex: number;
  currentLessonIndex: number;
  isLoading: boolean;
}

const initialState: PlayerState = {
  course: {
    id: 1,
    modules: [
      {
        id: 1,
        title: 'Getting Started with React',
        lessons: [
          {
            id: '1',
            title: 'Learning React',
            duration: '09:12',
            description: 'Introduction to React, understanding components, JSX, and how React works.',
          },
          {
            id: '2',
            title: 'Learning React I',
            duration: '06:33',
            description: 'Deep dive into functional components, props, and state management basics.',
          },
          {
            id: '3',
            title: 'Learning React II',
            duration: '10:05',
            description: 'Handling events, working with lists, and conditional rendering.',
          },
          {
            id: '4',
            title: 'Learning React III',
            duration: '10:12',
            description: 'Understanding component lifecycle, hooks like useState and useEffect.',
          },
        ],
      },
      {
        id: 2,
        title: 'Application Structure',
        lessons: [
          {
            id: '1',
            title: 'Application Structure',
            duration: '09:12',
            description: 'Overview of a React project structure, folder organization, and setup.',
          },
          {
            id: '2',
            title: 'Application Structure I',
            duration: '06:33',
            description: 'Breaking down components, creating reusable pieces, and organizing styles.',
          },
          {
            id: '3',
            title: 'Application Structure II',
            duration: '10:05',
            description: 'Routing with React Router, creating navigable pages, passing data between routes.',
          },
          {
            id: '4',
            title: 'Application Structure III',
            duration: '10:12',
            description: 'Managing global state, integrating APIs, and preparing the app for deployment.',
          },
        ],
      },
    ],
  },
  currentModuleIndex: 0,
  currentLessonIndex: 0,
  isLoading: true,
};

// Async thunk to load course data from API
export const loadCourse = createAsyncThunk<Course>(
  'player/load',
  async (_, thunkAPI) => {
    try {
      const response = await fetch('/server.json');
      if (!response.ok) {
        throw new Error('Failed to fetch course data');
      }
      const data = await response.json();
      return data.courses[0]; // assuming you want the first course
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.message);
    }
  }
);




const playerSlice = createSlice({
  name: 'player',
  initialState,
  reducers: {
    play: (state, action: PayloadAction<[number, number]>) => {
      state.currentModuleIndex = action.payload[0];
      state.currentLessonIndex = action.payload[1];
    },
    next: (state) => {
      const nextLessonIndex = state.currentLessonIndex + 1;
      const nextLesson = state.course?.modules[state.currentModuleIndex].lessons[nextLessonIndex];

      if (nextLesson) {
        state.currentLessonIndex = nextLessonIndex;
      } else {
        const nextModuleIndex = state.currentModuleIndex + 1;
        const nextModule = state.course?.modules[nextModuleIndex];
        if (nextModule) {
          state.currentModuleIndex = nextModuleIndex;
          state.currentLessonIndex = 0;
        }
      }
    },
  },
  extraReducers(builder) {
    builder.addCase(loadCourse.pending, (state) => {
      state.isLoading = true;
    });
    builder.addCase(loadCourse.fulfilled, (state, action) => {
      state.course = action.payload;
      state.isLoading = false;
    });
  },
});

export const player = playerSlice.reducer;
export const { play, next } = playerSlice.actions;

// Hook to get current playing module & lesson
export const useCurrentPlaying = () => {
  const { course, currentModuleIndex, currentLessonIndex, isLoading } = useSelector(getPlayerState, shallowEqual);
  const currentModule = course?.modules[currentModuleIndex];
  const currentLesson = currentModule?.lessons[currentLessonIndex];
  return { currentModule, currentLesson, isLoading };
};

// Selector helper
const getPlayerState = ({ player }: RootState) => player;

// Hook to get current indexes
export const useCurrentIndexPlaying = () => {
  const { currentModuleIndex, currentLessonIndex } = useSelector(getPlayerState, shallowEqual);
  return { currentModuleIndex, currentLessonIndex };
};
