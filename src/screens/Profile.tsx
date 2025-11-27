import { useNavigate } from 'react-router-dom';
import { MdArrowBack, MdLogout, MdEdit, MdHome, MdDevicesOther } from 'react-icons/md';
import { useAuthStore } from '../store/authStore';
import { useIoTStore } from '../store/iotStore';
import AppButton from '../components/AppButton';

const Profile = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { venues, faults } = useIoTStore();
  console.log("FAULTS FROM STORE:", faults);

  const venueCount = Object.keys(venues).length;
  const deviceCount = Object.values(venues).reduce((total, devices) => total + Object.keys(devices).length, 0);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getInitial = (name: string) => {
    return name ? name.charAt(0).toUpperCase() : 'U';
  };

  return (
    <div className="min-h-screen bg-background pb-8">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-card/80 backdrop-blur-xl border-b border-border px-6 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <button
            onClick={() => navigate('/dashboard')}
            className="p-2 hover:bg-accent rounded-full text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Back to dashboard"
          >
            <MdArrowBack className="text-2xl" />
          </button>
          <h1 className="font-bold text-xl text-foreground">Profile</h1>
          <div className="w-10" /> {/* Spacer for centering */}
        </div>
      </div>

      {/* Profile Content */}
      <div className="max-w-2xl mx-auto px-6 pt-8">
        {/* Avatar & Name */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-24 h-24 rounded-full bg-primary flex items-center justify-center text-white text-4xl font-bold mb-4 shadow-lg">
            {getInitial(user?.name || '')}
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-1">{user?.name || 'User'}</h2>
          <p className="text-muted-foreground">{user?.email}</p>
        </div>

        {/* System Status */}
        {faults && faults.trim() !== "" && faults.trim() !== "off" ? (
          <div style={{
            backgroundColor: "#ffdddd",
            border: "1px solid #ff4d4f",
            padding: "12px",
            marginTop: "10px",
            borderRadius: "8px",
            color: "#b30000",
            fontWeight: 600,
            marginBottom: "20px"
          }}>
            Fault Detected: {faults}
          </div>
        ) : (
          <div style={{
            backgroundColor: "#e6ffed",
            border: "1px solid #52c41a",
            padding: "12px",
            marginTop: "10px",
            borderRadius: "8px",
            color: "#135200",
            fontWeight: 600,
            marginBottom: "20px"
          }}>
            No faults — System running successfully
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-card border border-border rounded-2xl p-6 text-center">
            <MdHome className="text-4xl text-primary mx-auto mb-2" />
            <div className="text-3xl font-bold text-foreground mb-1">{venueCount}</div>
            <div className="text-sm text-muted-foreground">Venues</div>
          </div>
          <div className="bg-card border border-border rounded-2xl p-6 text-center">
            <MdDevicesOther className="text-4xl text-primary mx-auto mb-2" />
            <div className="text-3xl font-bold text-foreground mb-1">{deviceCount}</div>
            <div className="text-sm text-muted-foreground">Devices</div>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <AppButton
            onClick={() => alert('Edit profile feature coming soon!')}
            variant="secondary"
            className="w-full justify-center"
          >
            <MdEdit className="text-xl" />
            Edit Profile
          </AppButton>

          <AppButton
            onClick={handleLogout}
            variant="danger"
            className="w-full justify-center"
          >
            <MdLogout className="text-xl" />
            Logout
          </AppButton>
        </div>

        {/* Info Card */}
        <div className="mt-8 bg-accent/30 rounded-2xl p-6 border border-border">
          <h3 className="font-semibold text-foreground mb-2">Account Information</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status</span>
              <span className="text-foreground font-medium">Active</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Venues</span>
              <span className="text-foreground font-medium">{venueCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Devices</span>
              <span className="text-foreground font-medium">{deviceCount}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
