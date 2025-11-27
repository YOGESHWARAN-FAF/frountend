import { useState, useEffect } from 'react';
import { useIoTStore } from '../store/iotStore';
import { MdAccessTime, MdSchedule, MdAdd, MdDelete } from 'react-icons/md';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { toast } from 'sonner';

const Schedules = () => {
    const { venues, schedules, addSchedule, deleteSchedule, fetchSchedules } = useIoTStore();
    const [modalOpen, setModalOpen] = useState(false);

    useEffect(() => {
        fetchSchedules();
    }, [fetchSchedules]);

    // Flatten schedules object to array for rendering
    const scheduleList = Object.entries(schedules).flatMap(([venue, devices]) =>
        Object.entries(devices).map(([device, { time, action, enabled }]) => ({
            id: `${venue}-${device}`,
            venue,
            device,
            time,
            action,
            enabled: enabled ?? false, // Default to false if undefined
        }))
    );

    const [selectedVenue, setSelectedVenue] = useState('');
    const [selectedDevice, setSelectedDevice] = useState('');
    const [time, setTime] = useState('');
    const [action, setAction] = useState<'on' | 'off' | 'value'>('on');
    const [value, setValue] = useState('1');

    const venueNames = Object.keys(venues);
    const devices = selectedVenue ? Object.keys(venues[selectedVenue] || {}).filter(key => !["__created", "faults"].includes(key)) : [];
    const isRegulator = selectedDevice.startsWith('R-');


    const resetForm = () => {
        setSelectedVenue('');
        setSelectedDevice('');
        setTime('');
        setAction('on');
        setValue('1');
    };
    const handleAddSchedule = async () => {
        if (!selectedVenue || !selectedDevice || !time) {
            toast.error('Please fill in all fields');
            return;
        }

        try {
            const scheduleAction = action === 'value' ? value : action;

            // Optimistic update and API call are handled in store's addSchedule
            await addSchedule(
                selectedVenue,
                selectedDevice,
                time,
                scheduleAction,
                false // Default to disabled
            );

            toast.success('Schedule saved successfully!');
            setModalOpen(false);
            resetForm();

        } catch (error: any) {
            console.error('Save schedule error:', error);
            toast.error(error.response?.data?.error || 'Failed to save schedule');
        }
    };

    const handleToggle = async (schedule: any, checked: boolean) => {
        try {
            await addSchedule(
                schedule.venue,
                schedule.device,
                schedule.time,
                schedule.action,
                checked
            );
            toast.success(`Schedule ${checked ? 'enabled' : 'disabled'}`);
        } catch (error) {
            toast.error('Failed to update schedule');
        }
    };
    const handleDelete = async (schedule: any) => {
        if (confirm(`Are you sure you want to delete the schedule for ${schedule.device}?`)) {
            try {
                await deleteSchedule(schedule.venue, schedule.device);
                toast.success('Schedule deleted successfully');
            } catch (error) {
                toast.error('Failed to delete schedule');
            }
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-foreground">Schedules</h2>
                <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                    <DialogTrigger asChild>
                        <Button variant="default">
                            <MdAdd className="text-xl mr-2" />
                            Add Schedule
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Add Schedule</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label>Venue</Label>
                                <Select value={selectedVenue} onValueChange={(v) => {
                                    setSelectedVenue(v);
                                    setSelectedDevice('');
                                }}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Venue" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {venueNames.map((v) => (
                                            <SelectItem key={v} value={v}>{v}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>Device</Label>
                                <Select value={selectedDevice} onValueChange={setSelectedDevice} disabled={!selectedVenue}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Device" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {devices.map((d) => (
                                            <SelectItem key={d} value={d}>{d}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>Time</Label>
                                <Input
                                    type="time"
                                    value={time}
                                    onChange={(e) => setTime(e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Action</Label>
                                <div className="flex gap-2">
                                    <Button
                                        type="button"
                                        variant={action === 'on' ? 'default' : 'outline'}
                                        className={action === 'on' ? 'bg-green-600 hover:bg-green-700' : ''}
                                        onClick={() => setAction('on')}
                                    >
                                        ON
                                    </Button>
                                    <Button
                                        type="button"
                                        variant={action === 'off' ? 'default' : 'outline'}
                                        className={action === 'off' ? 'bg-red-600 hover:bg-red-700' : ''}
                                        onClick={() => setAction('off')}
                                    >
                                        OFF
                                    </Button>
                                    {isRegulator && (
                                        <Button
                                            type="button"
                                            variant={action === 'value' ? 'default' : 'outline'}
                                            className={action === 'value' ? 'bg-blue-600 hover:bg-blue-700' : ''}
                                            onClick={() => setAction('value')}
                                        >
                                            SET VALUE
                                        </Button>
                                    )}
                                </div>
                            </div>

                            {action === 'value' && isRegulator && (
                                <div className="space-y-2">
                                    <Label>Value: {value}</Label>
                                    <Slider
                                        min={1}
                                        max={5}
                                        step={1}
                                        value={[parseInt(value)]}
                                        onValueChange={(vals) => setValue(vals[0].toString())}
                                    />
                                </div>
                            )}

                            <div className="flex justify-end gap-3 mt-6">
                                <Button variant="ghost" onClick={() => setModalOpen(false)}>
                                    Cancel
                                </Button>
                                <Button onClick={handleAddSchedule}>
                                    Save Schedule
                                </Button>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {scheduleList.map((schedule) => (
                    <div
                        key={schedule.id}
                        className="p-4 rounded-xl border bg-card border-border transition-all"
                    >
                        <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center gap-2 text-primary">
                                <MdAccessTime />
                                <span className="font-bold text-lg">{schedule.time}</span>
                            </div>
                            <div className="flex gap-2">
                                <Switch
                                    checked={schedule.enabled}
                                    onCheckedChange={(checked) => handleToggle(schedule, checked)}
                                />
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-destructive hover:text-destructive/90 hover:bg-destructive/10"
                                    onClick={() => handleDelete(schedule)}
                                >
                                    <MdDelete className="h-5 w-5" />
                                </Button>
                            </div>
                        </div>


                        <div className="space-y-1">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">Venue</span>
                                <span className="font-medium text-foreground">{schedule.venue}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">Device</span>
                                <span className="font-medium text-foreground">{schedule.device}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">Action</span>
                                <span className={`font-medium ${schedule.action === 'on' ? 'text-green-500' :
                                    schedule.action === 'off' ? 'text-red-500' : 'text-blue-500'
                                    }`}>
                                    {schedule.action.toUpperCase()}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}

                {scheduleList.length === 0 && (
                    <div className="col-span-full flex flex-col items-center justify-center py-12 text-muted-foreground bg-accent/10 rounded-xl border border-dashed border-border">
                        <MdSchedule className="text-4xl mb-2 opacity-50" />
                        <p>No schedules set</p>
                    </div>
                )}
            </div>

        </div>
    );
};

export default Schedules;
