import { create } from 'zustand';
import api from '../api/axios';
import { getSchedules, saveSchedule, deleteSchedule } from '../api/scheduleApi';

export interface Device {
  name: string;
  status: string;
}

// Schedule structure: { venue: { device: { time: "HH:mm", action: "on" } } }
export interface ScheduleState {
  [venue: string]: {
    [device: string]: {
      time: string;
      action: string;
      enabled: boolean;
    };
  };
}

export interface Venues {
  [venueName: string]: {
    [deviceName: string]: string;
  };
}

interface IoTState {
  venues: Venues;
  isLoading: boolean;
  error: string | null;
  faults: string;

  loadProfile: () => Promise<void>;
  addVenue: (venueName: string) => Promise<void>;
  deleteVenue: (venueName: string) => Promise<void>;
  addDevice: (venueName: string, deviceName: string) => Promise<void>;
  deleteDevice: (venueName: string, deviceName: string) => Promise<void>;
  toggleDevice: (venueName: string, deviceName: string, currentStatus: string, newValue?: string) => Promise<void>;

  schedules: ScheduleState; // Changed from Schedule[] to ScheduleState
  fetchSchedules: () => Promise<void>; // Added new action
  addSchedule: (venue: string, device: string, time: string, action: string, enabled: boolean) => Promise<void>; // Updated signature
  deleteSchedule: (venue: string, device: string) => Promise<void>; // Added deleteSchedule
  // Removed removeSchedule and toggleSchedule
}

export const useIoTStore = create<IoTState>((set, get) => ({
  venues: {},
  isLoading: false,
  error: null,
  faults: "",
  schedules: {}, // Initialized as empty object for ScheduleState

  loadProfile: async () => {
    try {
      set({ isLoading: true, error: null });
      const response = await api.get('/profile');
      console.log("PROFILE RESPONSE:", response.data);
      set({
        venues: response.data.venues || {},
        faults: response.data.faults || "",
        isLoading: false,
      });
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || 'Failed to load profile';
      set({ error: errorMessage, isLoading: false });
    }
  },

  addVenue: async (venueName) => {
    try {
      set({ error: null });
      await api.post('/add_venue', { venue: venueName });
      await get().loadProfile();
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || 'Failed to add venue';
      set({ error: errorMessage });
      throw new Error(errorMessage);
    }
  },

  deleteVenue: async (venueName) => {
    try {
      set({ error: null });
      await api.delete('/delete_venue', { data: { venue: venueName } });
      await get().loadProfile();
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || 'Failed to delete venue';
      set({ error: errorMessage });
      throw new Error(errorMessage);
    }
  },

  addDevice: async (venueName, deviceName) => {
    try {
      set({ error: null });
      await api.post('/add_device', {
        venue: venueName,
        device: deviceName,
        state: 'off',
      });
      await get().loadProfile();
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || 'Failed to add device';
      set({ error: errorMessage });
      throw new Error(errorMessage);
    }
  },

  deleteDevice: async (venueName, deviceName) => {
    try {
      set({ error: null });
      await api.delete('/delete_device', {
        data: { venue: venueName, device: deviceName },
      });
      await get().loadProfile();
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || 'Failed to delete device';
      set({ error: errorMessage });
      throw new Error(errorMessage);
    }
  },

  toggleDevice: async (venueName, deviceName, currentStatus, newValue) => {
    // If newValue is provided, use it. Otherwise toggle between 'on' and 'off'
    let newStatus = newValue;
    if (newStatus === undefined) {
      newStatus = currentStatus === 'off' ? 'on' : 'off';
    }

    // Optimistic update
    const currentVenues = get().venues;
    set({
      venues: {
        ...currentVenues,
        [venueName]: {
          ...currentVenues[venueName],
          [deviceName]: newStatus,
        },
      },
    });

    try {
      await api.post('/device_state', {
        venue: venueName,
        device: deviceName,
        value: newStatus,
      });
    } catch (error: any) {
      // Revert on failure
      set({
        venues: {
          ...currentVenues,
          [venueName]: {
            ...currentVenues[venueName],
            [deviceName]: currentStatus,
          },
        },
      });
      const errorMessage = error.response?.data?.error || 'Failed to toggle device';
      set({ error: errorMessage });
      throw new Error(errorMessage);
    }
  },

  fetchSchedules: async () => {
    try {
      const result = await getSchedules();
      if (result.schedules) {
        set({ schedules: result.schedules });
      }
    } catch (error) {
      console.error('Failed to fetch schedules:', error);
    }
  },

  addSchedule: async (venue, device, time, action, enabled) => {
    try {
      if (enabled) {
        await saveSchedule(venue, device, time, action, enabled);
      } else {
        // If disabled, remove from backend but keep in UI (as disabled)
        await deleteSchedule(venue, device);
      }

      const updated = { ...get().schedules };
      if (!updated[venue]) updated[venue] = {};
      updated[venue][device] = { time, action, enabled: enabled ?? false };
      set({ schedules: updated });

    } catch (error) {
      console.error('Failed to update schedule:', error);
      throw error; // Re-throw to let component handle error UI
    }
  },

  deleteSchedule: async (venue, device) => {
    try {
      const res = await deleteSchedule(venue, device);
      if (res.message) {
        const current = { ...get().schedules };
        if (current[venue] && current[venue][device]) {
          delete current[venue][device];
          if (Object.keys(current[venue]).length === 0) {
            delete current[venue];
          }
        }
        set({ schedules: current });
      }
    } catch (error) {
      console.error('Failed to delete schedule:', error);
      throw error;
    }
  },
}));

