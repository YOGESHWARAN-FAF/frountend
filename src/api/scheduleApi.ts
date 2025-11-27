import api from './axios';

export const saveSchedule = async (venue: string, device: string, time: string, action: string, enabled: boolean) => {
    const response = await api.post('/set_schedule', {
        venue,
        device,
        time,
        action,
        enabled,
    });
    return response.data;
};

export const getSchedules = async () => {
    const response = await api.get('/get_schedules');
    return response.data;
};

export const deleteSchedule = async (venue: string, device: string) => {
    const response = await api.delete('/delete_schedule', {
        data: { venue, device }
    });
    return response.data;
};
