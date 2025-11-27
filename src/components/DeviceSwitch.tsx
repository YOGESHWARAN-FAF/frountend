import { MdLightbulb, MdAir, MdAcUnit, MdTv, MdPower, MdDevicesOther } from 'react-icons/md';

interface DeviceSwitchProps {
  deviceName: string;
  status: string;
  onToggle: (newValue?: string) => void;
  onDelete: () => void;
}

const getDeviceIcon = (name: string) => {
  const lowerName = name.toLowerCase();
  if (lowerName.includes('light') || lowerName.includes('lamp') || lowerName.includes('bulb')) {
    return <MdLightbulb className="text-xl" />;
  }
  if (lowerName.includes('fan')) {
    return <MdAir className="text-xl" />;
  }
  if (lowerName.includes('ac') || lowerName.includes('conditioner')) {
    return <MdAcUnit className="text-xl" />;
  }
  if (lowerName.includes('tv') || lowerName.includes('tele')) {
    return <MdTv className="text-xl" />;
  }
  if (lowerName.includes('plug') || lowerName.includes('socket')) {
    return <MdPower className="text-xl" />;
  }
  return <MdDevicesOther className="text-xl" />;
};

const DeviceSwitch = ({ deviceName, status, onToggle, onDelete }: DeviceSwitchProps) => {
  const isRegulator = deviceName.startsWith('R-');
  const isOn = status !== 'off';
  const regulatorValue = isOn && status !== 'on' ? parseInt(status) : 0;

  const handleRegulatorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === '0') {
      onToggle('off');
    } else {
      onToggle(val);
    }
  };

  return (
    <div className="bg-accent/30 p-3 px-4 rounded-xl flex flex-col gap-3 hover:bg-accent/40 transition-colors">
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-primary/10 text-primary rounded-lg flex items-center justify-center">
            {getDeviceIcon(deviceName)}
          </div>
          <span className="font-medium text-foreground">{deviceName}</span>
        </div>

        <div className="flex items-center gap-3">
          {/* Toggle Switch */}
          <div
            onClick={() => onToggle()}
            className={`toggle-switch ${isOn ? 'active' : ''}`}
            role="switch"
            aria-checked={isOn}
            aria-label={`Toggle ${deviceName}`}
          />

          {/* Delete Button */}
          <button
            onClick={onDelete}
            className="p-2 hover:bg-destructive/10 text-muted-foreground hover:text-destructive rounded-full transition-colors"
            aria-label={`Delete ${deviceName}`}
          >
            <MdPower className="text-lg rotate-45" />
          </button>
        </div>
      </div>

      {/* Regulator Control */}
      {isRegulator && isOn && (
        <div className="w-full px-2 pb-1">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-muted-foreground">Intensity</span>
            <span className="text-xs font-medium text-foreground">{regulatorValue}</span>
          </div>
          <input
            type="range"
            min="0"
            max="5"
            step="1"
            value={regulatorValue === 0 && isOn ? 1 : regulatorValue} // If just turned on (status='on'), show 1 or 0? user said "default ly sedn 0". But if 0 is off, then maybe 1? User said "0 value is the regulator value". Wait, "if the fan is on default ly sedn 0 as a sring". "0-5 send to the api".
            // Clarification: User said "if the fan is on default ly sedn 0 as a sring". And "the 0 value is the regulator value".
            // But usually 0 means off? "if they offf the fan the data will send to the respected api off".
            // So 'off' is OFF. '0' is ON with value 0.
            onChange={handleRegulatorChange}
            className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
          />
          <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
            <span>0</span>
            <span>1</span>
            <span>2</span>
            <span>3</span>
            <span>4</span>
            <span>5</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeviceSwitch;
