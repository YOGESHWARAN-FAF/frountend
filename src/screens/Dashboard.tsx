import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdHome, MdLogout, MdAdd, MdMeetingRoom } from 'react-icons/md';
import { useAuthStore } from '../store/authStore';
import { useIoTStore } from '../store/iotStore';
import VenueCard from '../components/VenueCard';
import Modal from '../components/Modal';
import InputField from '../components/InputField';
import AppButton from '../components/AppButton';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from 'sonner';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { venues, loadProfile, addVenue, deleteVenue, addDevice, deleteDevice, toggleDevice, isLoading } = useIoTStore();

  const [venueModalOpen, setVenueModalOpen] = useState(false);
  const [deviceModalOpen, setDeviceModalOpen] = useState(false);
  const [newVenueName, setNewVenueName] = useState('');
  const [newDeviceName, setNewDeviceName] = useState('');
  const [selectedDeviceType, setSelectedDeviceType] = useState('Light');
  const [selectedVenue, setSelectedVenue] = useState<string | null>(null);

  const deviceTypes = ['R-light', 'R-fan', 'R-others', 'Light', 'Fan', 'TV', 'AC', 'Heater', 'Speaker', 'Other'];

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleAddVenue = async () => {
    if (!newVenueName.trim()) return;

    try {
      await addVenue(newVenueName);
      toast.success(`Added ${newVenueName}`);
      setVenueModalOpen(false);
      setNewVenueName('');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleDeleteVenue = async (venueName: string) => {
    if (!confirm(`Delete ${venueName} and all its devices?`)) return;

    try {
      await deleteVenue(venueName);
      toast.success(`Deleted ${venueName}`);
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleAddDevice = async () => {
    if (!newDeviceName.trim() || !selectedVenue) return;

    try {
      await addDevice(selectedVenue, newDeviceName);
      toast.success(`Added ${newDeviceName}`);
      setDeviceModalOpen(false);
      setNewDeviceName('');
      setSelectedDeviceType('Light');
      setSelectedVenue(null);
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleDeleteDevice = async (venueName: string, deviceName: string) => {
    if (!confirm(`Remove ${deviceName}?`)) return;

    try {
      await deleteDevice(venueName, deviceName);
      toast.success(`Removed ${deviceName}`);
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleToggleDevice = async (venueName: string, deviceName: string, currentStatus: string, newValue?: string) => {
    try {
      await toggleDevice(venueName, deviceName, currentStatus, newValue);
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const venueNames = Object.keys(venues);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-xl border-b border-border px-6 md:px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button
            onClick={() => navigate('/profile')}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity"
          >
            <MdHome className="text-3xl text-primary" />
            <span className="font-bold text-xl text-foreground">SmartSpace</span>
          </button>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <div className="font-semibold text-foreground">{user?.name || 'User'}</div>
              <div className="text-sm text-muted-foreground">{user?.email}</div>
            </div>
            <button
              onClick={handleLogout}
              className="p-2.5 hover:bg-accent rounded-full text-muted-foreground hover:text-foreground transition-colors"
              title="Logout"
              aria-label="Logout"
            >
              <MdLogout className="text-2xl" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-6 md:p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-foreground">My Venues</h2>
          <AppButton
            onClick={() => setVenueModalOpen(true)}
            variant="primary"
            className="hidden sm:flex"
          >
            <MdAdd className="text-xl" />
            Add Venue
          </AppButton>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <LoadingSpinner size="lg" />
          </div>
        ) : venueNames.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {venueNames.map((venueName) => (
              <VenueCard
                key={venueName}
                venueName={venueName}
                devices={venues[venueName]}
                onAddDevice={() => {
                  setSelectedVenue(venueName);
                  setDeviceModalOpen(true);
                }}
                onDeleteVenue={() => handleDeleteVenue(venueName)}
                onToggleDevice={(deviceName, currentStatus, newValue) =>
                  handleToggleDevice(venueName, deviceName, currentStatus, newValue)
                }
                onDeleteDevice={(deviceName) => handleDeleteDevice(venueName, deviceName)}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 px-6 bg-accent/20 rounded-2xl border-2 border-dashed border-border">
            <MdMeetingRoom className="text-6xl text-muted-foreground/50 mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">No venues yet</h3>
            <p className="text-muted-foreground mb-6">Add a room to start connecting devices.</p>
            <AppButton onClick={() => setVenueModalOpen(true)} variant="primary">
              <MdAdd className="text-xl" />
              Add Your First Venue
            </AppButton>
          </div>
        )}

        {/* Floating Action Button (Mobile) */}
        <button
          onClick={() => setVenueModalOpen(true)}
          className="sm:hidden fixed bottom-8 right-8 w-14 h-14 bg-primary hover:bg-primary-hover text-white rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-110 flex items-center justify-center z-50"
          aria-label="Add venue"
        >
          <MdAdd className="text-3xl" />
        </button>
      </main>

      {/* Add Venue Modal */}
      <Modal
        isOpen={venueModalOpen}
        onClose={() => {
          setVenueModalOpen(false);
          setNewVenueName('');
        }}
        title="Add New Venue"
      >
        <div className="space-y-4">
          <InputField
            type="text"
            placeholder="e.g. Living Room, Kitchen"
            value={newVenueName}
            onChange={(e) => setNewVenueName(e.target.value)}
            autoFocus
          />
          <div className="flex justify-end gap-3">
            <AppButton
              onClick={() => {
                setVenueModalOpen(false);
                setNewVenueName('');
              }}
              variant="ghost"
            >
              Cancel
            </AppButton>
            <AppButton onClick={handleAddVenue} variant="primary">
              Create Venue
            </AppButton>
          </div>
        </div>
      </Modal>

      {/* Add Device Modal */}
      <Modal
        isOpen={deviceModalOpen}
        onClose={() => {
          setDeviceModalOpen(false);
          setNewDeviceName('');
          setSelectedDeviceType('Light');
          setSelectedVenue(null);
        }}
        title="Add Device"
      >
        <div className="space-y-4">
          <p className="text-muted-foreground text-sm">Adding to: <span className="font-medium text-foreground">{selectedVenue}</span></p>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-foreground">Device Type</label>
            <select
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              value={selectedDeviceType}
              onChange={(e) => {
                setSelectedDeviceType(e.target.value);
                // Auto-fill name if empty or matches previous type
                if (!newDeviceName || deviceTypes.some(t => newDeviceName.startsWith(t))) {
                  setNewDeviceName(`${e.target.value} 1`);
                }
              }}
            >
              {deviceTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
          <InputField
            type="text"
            placeholder="Device Name (e.g. Ceiling Light)"
            value={newDeviceName}
            onChange={(e) => setNewDeviceName(e.target.value)}
            autoFocus
          />
          <div className="flex justify-end gap-3">
            <AppButton
              onClick={() => {
                setDeviceModalOpen(false);
                setNewDeviceName('');
                setSelectedDeviceType('Light');
                setSelectedVenue(null);
              }}
              variant="ghost"
            >
              Cancel
            </AppButton>
            <AppButton onClick={handleAddDevice} variant="primary">
              Add Device
            </AppButton>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Dashboard;
