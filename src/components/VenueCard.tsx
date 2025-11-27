import { MdAddCircleOutline, MdDeleteOutline } from 'react-icons/md';
import DeviceSwitch from './DeviceSwitch';

interface VenueCardProps {
  venueName: string;
  devices: { [deviceName: string]: string };
  onAddDevice: () => void;
  onDeleteVenue: () => void;
  onToggleDevice: (deviceName: string, currentStatus: string, newValue?: string) => void;
  onDeleteDevice: (deviceName: string) => void;
}

const VenueCard = ({
  venueName,
  devices,
  onAddDevice,
  onDeleteVenue,
  onToggleDevice,
  onDeleteDevice,
}: VenueCardProps) => {
  const deviceEntries = Object.entries(devices).filter(([name]) => !["__created", "faults"].includes(name));

  return (
    <div className="bg-card border border-border rounded-2xl p-6 transition-all hover:translate-y-[-4px] hover:shadow-xl">
      {/* Card Header */}
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-xl font-semibold text-foreground">{venueName}</h3>
        <div className="flex gap-1">
          <button
            onClick={onAddDevice}
            className="p-2 hover:bg-accent rounded-full text-muted-foreground hover:text-foreground transition-colors"
            title="Add Device"
            aria-label="Add device to venue"
          >
            <MdAddCircleOutline className="text-2xl" />
          </button>
          <button
            onClick={onDeleteVenue}
            className="p-2 hover:bg-destructive/10 rounded-full text-muted-foreground hover:text-destructive transition-colors"
            title="Delete Venue"
            aria-label="Delete venue"
          >
            <MdDeleteOutline className="text-2xl" />
          </button>
        </div>
      </div>

      {/* Device List */}
      <div className="flex flex-col gap-3">
        {deviceEntries.length > 0 ? (
          deviceEntries.map(([deviceName, status]) => (
            <DeviceSwitch
              key={deviceName}
              deviceName={deviceName}
              status={status}
              onToggle={(newValue) => onToggleDevice(deviceName, status, newValue)}
              onDelete={() => onDeleteDevice(deviceName)}
            />
          ))
        ) : (
          <div className="text-center py-4 text-muted-foreground text-sm">
            No devices yet
          </div>
        )}
      </div>
    </div>
  );
};

export default VenueCard;
