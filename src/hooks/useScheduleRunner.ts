import { useEffect, useRef } from 'react';
import { useIoTStore } from '../store/iotStore';
import { toast } from 'sonner';

export const useScheduleRunner = () => {
    const { schedules, toggleDevice } = useIoTStore();
    const lastRunMinute = useRef<string | null>(null);

    useEffect(() => {
        const checkSchedules = () => {
            const now = new Date();
            const hours = now.getHours().toString().padStart(2, '0');
            const minutes = now.getMinutes().toString().padStart(2, '0');
            const currentTime = `${hours}:${minutes}`;

            // Prevent multiple runs in the same minute
            if (lastRunMinute.current === currentTime) {
                return;
            }

            // Flatten schedules object to array for processing
            const allSchedules = Object.entries(schedules).flatMap(([venue, devices]) =>
                Object.entries(devices).map(([device, { time, action, enabled }]) => ({
                    venue,
                    device,
                    time,
                    action,
                    enabled: enabled ?? false,
                }))
            );

            const matchingSchedules = allSchedules.filter(
                (s) => s.enabled && s.time === currentTime
            );

            if (matchingSchedules.length > 0) {
                lastRunMinute.current = currentTime;

                matchingSchedules.forEach(async (schedule) => {
                    try {
                        let newValue = '';
                        // In the new structure, 'action' contains 'on', 'off', or the regulator value '1'-'5'
                        // We don't have a separate 'value' field anymore.
                        newValue = schedule.action;

                        console.log(`Executing schedule: ${schedule.device} -> ${newValue}`);

                        // We pass 'unknown' as currentStatus because we are forcing a newValue,
                        // so the toggle logic in store will use newValue regardless.
                        await toggleDevice(schedule.venue, schedule.device, 'unknown', newValue);

                        toast.success(`Schedule executed: ${schedule.device} turned ${newValue}`);
                    } catch (error) {
                        console.error('Schedule execution failed:', error);
                        toast.error(`Schedule failed for ${schedule.device}`);
                    }
                });
            }
        };

        // Check every 5 seconds to be safe (in case of main thread blocking)
        // but the logic inside prevents duplicate runs per minute.
        const intervalId = setInterval(checkSchedules, 5000);

        return () => clearInterval(intervalId);
    }, [schedules, toggleDevice]);
};
