import { useState, useEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
    HeartPulse,
    LayoutDashboard,
    ShieldCheck,
    ActivitySquare,
    LogOut,
    Terminal,
    User,
    FileText,
    Users
} from "lucide-react";

const DashboardLayout = () => {
    const [role, setRole] = useState("");
    const [userName, setUserName] = useState("");
    const location = useLocation();
    const navigate = useNavigate();

    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    useEffect(() => {
        setRole(localStorage.getItem("role") || "");
        setUserName(localStorage.getItem("userName") || "");

        // Close sidebar on location change for mobile
        setIsSidebarOpen(false);
    }, [location.pathname]);

    const handleLogout = () => {
        localStorage.clear();
        navigate("/login");
    };

    const navLinks = role === "PATIENT" ? [
        { name: "Overview Node", path: "/dashboard", icon: <LayoutDashboard size={20} /> },
        { name: "My Records", path: "/dashboard/records", icon: <FileText size={20} /> },
        { name: "Policy Engine", path: "/dashboard/policies", icon: <ShieldCheck size={20} /> },
        { name: "Audit Logs", path: "/dashboard/logs", icon: <ActivitySquare size={20} /> },
        { name: "My Profile", path: "/dashboard/profile", icon: <User size={20} /> }
    ] : role === "ADMIN" ? [
        { name: "Admin Console", path: "/dashboard/admin", icon: <LayoutDashboard size={20} /> },
        { name: "My Profile", path: "/dashboard/profile", icon: <User size={20} /> }
    ] : [
        { name: "Overview Node", path: "/dashboard", icon: <LayoutDashboard size={20} /> },
        { name: "Discover Patients", path: "/dashboard/patients", icon: <Users size={20} /> },
        { name: "Clinical Logs", path: "/dashboard/logs", icon: <ActivitySquare size={20} /> },
        { name: "My Profile", path: "/dashboard/profile", icon: <User size={20} /> }
    ];

    const getNavClass = (path) => {
        if (path === "/dashboard" && location.pathname === "/dashboard") return "nav-item active";
        if (path !== "/dashboard" && location.pathname.startsWith(path)) return "nav-item active";
        return "nav-item";
    };

    return (
        <div className="dashboard-layout">
            {/* Mobile Overlay */}
            {isSidebarOpen && (
                <div 
                    className="mobile-overlay" 
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`sidebar glass-pane ${isSidebarOpen ? 'open' : ''}`} style={{ borderRadius: 0, borderTop: 'none', borderBottom: 'none', borderLeft: 'none' }}>
                <div className="sidebar-header">
                    <div className="logo-container">
                        <HeartPulse className="logo-icon" size={24} />
                        <span className="logo-text">PHR Framework</span>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    <div className="nav-section-label">Main Menu</div>
                    {navLinks.map((link) => (
                        <Link key={link.path} to={link.path} className={getNavClass(link.path)}>
                            <span className="nav-icon">{link.icon}</span>
                            <span className="nav-text">{link.name}</span>
                        </Link>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <button className="btn-logout" onClick={handleLogout}>
                        <LogOut size={18} />
                        <span>Sign Out</span>
                    </button>
                </div>
            </aside>

            {/* Main Wrapper */}
            <div className="main-wrapper">
                <header className="topbar glass-pane" style={{ borderRadius: 0, borderTop: 'none', borderLeft: 'none', borderRight: 'none' }}>
                    <div className="topbar-left" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <button 
                            className="mobile-menu-btn" 
                            onClick={() => setIsSidebarOpen(true)}
                            style={{ background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer', display: 'none' }}
                        >
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="3" y1="12" x2="21" y2="12"></line>
                                <line x1="3" y1="6" x2="21" y2="6"></line>
                                <line x1="3" y1="18" x2="21" y2="18"></line>
                            </svg>
                        </button>
                        <div className="role-badge">
                            {role} PORTAL
                        </div>
                    </div>
                    <div className="topbar-right">
                        <div className="topbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '20px', marginRight: '20px' }}>
                            <button className="icon-btn-premium" title="System Notifications">
                                <ActivitySquare size={20} />
                                <span className="notification-dot"></span>
                            </button>
                        </div>
                        <div className="user-info-group">
                            <div className="user-details hide-mobile">
                                <span className="welcome-text">Welcome back,</span>
                                <span className="user-name">{userName || "User"}</span>
                            </div>
                            <div className="user-avatar-premium">
                                {userName ? userName.charAt(0).toUpperCase() : role ? role.charAt(0).toUpperCase() : "U"}
                                <div className="avatar-status"></div>
                            </div>
                        </div>
                    </div>
                </header>

                <main className="content-body">
                    <div className="content-container">
                        <Outlet context={{ role, userName }} />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
