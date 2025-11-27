import { MdDashboard, MdPerson, MdSchedule, MdLogout, MdClose, MdMic } from 'react-icons/md';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
}

const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout } = useAuthStore();

    const handleNavigation = (path: string) => {
        navigate(path);
        onClose();
    };

    const handleLogout = () => {
        logout();
        navigate('/');
        onClose();
    };

    const menuItems = [
        { icon: <MdDashboard size={24} />, label: 'Dashboard', path: '/dashboard' },
        { icon: <MdPerson size={24} />, label: 'Profile', path: '/profile' },
        { icon: <MdSchedule size={24} />, label: 'Schedules', path: '/schedules' },
        { icon: <MdMic size={24} />, label: 'Voice Control', path: '/voice-control' },
    ];

    return (
        <>
            {/* Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 transition-opacity"
                    onClick={onClose}
                />
            )}

            {/* Sidebar */}
            <div
                className={`fixed top-0 left-0 h-full w-64 bg-card border-r border-border z-50 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                <div className="flex flex-col h-full">
                    {/* Logo */}
                    <div className="flex justify-center items-center py-4">
                        <img
                            src="/logo.png"
                            alt="App Logo"
                            className="w-[70px] h-[70px] rounded-full object-cover border-2 border-[#2C384C]"
                        />
                    </div>

                    {/* Header */}
                    <div className="p-6 border-b border-border flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className="text-xl font-bold text-primary">SmartSpace</span>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-1 hover:bg-accent rounded-full text-muted-foreground transition-colors md:hidden"
                        >
                            <MdClose size={24} />
                        </button>
                    </div>

                    {/* User Info */}
                    <div className="p-6 border-b border-border bg-accent/10">
                        <div className="font-medium text-foreground">{user?.name || 'User'}</div>
                        <div className="text-sm text-muted-foreground truncate">{user?.email}</div>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                        {menuItems.map((item) => (
                            <button
                                key={item.path}
                                onClick={() => handleNavigation(item.path)}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${location.pathname === item.path
                                    ? 'bg-primary text-primary-foreground shadow-md'
                                    : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                                    }`}
                            >
                                {item.icon}
                                <span className="font-medium">{item.label}</span>
                            </button>
                        ))}
                    </nav>

                    {/* Footer */}
                    <div className="p-4 border-t border-border">
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3 px-4 py-3 text-destructive hover:bg-destructive/10 rounded-xl transition-colors"
                        >
                            <MdLogout size={24} />
                            <span className="font-medium">Logout</span>
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Sidebar;
