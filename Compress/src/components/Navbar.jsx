import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useGuestRestriction } from "../context/GuestRestrictionContext";
import { useTheme } from "../context/ThemeContext";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout, isAuthenticated } = useAuth();
  const { loading: guestLoading } = useGuestRestriction();
  const { theme, changeTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const pages = [
    { name: "Image Tools", path: "/" },
    { name: "Compress Image", path: "/compress-image" },
    { name: "Resize Image", path: "/resize-image" },
    { name: "Crop Image", path: "/crop-image" },
    { name: "Convert to JPG", path: "/convert-to-jpg" },
  ];

  const themeOptions = [
    { name: 'Light', value: 'light', icon: '☀️' },
    { name: 'Dark', value: 'dark', icon: '🌙' },
    { name: 'System', value: 'system', icon: '💻' }
  ];

  return (
    <>
      <style>
        {`
          .nav {
            background: var(--nav-bg);
            color: var(--nav-text);
            padding: 10px 20px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            position: relative;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
            transition: all 0.3s ease;
          }

          .nav-left h2 {
            margin: 0;
            font-size: 24px;
            font-weight: 600;
            color: var(--nav-text);
          }

          .nav-links {
            display: flex;
            gap: 25px;
          }

          .link {
            color: var(--nav-text);
            font-weight: bold;
            text-decoration: none;
            transition: opacity 0.3s ease;
          }

          .link:hover {
            opacity: 0.8;
          }

          .nav-buttons {
            display: flex;
            gap: 10px;
          }

          .btn {
            height: 36px;
            padding: 0 16px;
            cursor: pointer;
            background: var(--btn-bg);
            border: none;
            color: var(--btn-text);
            font-weight: 600;
            border-radius: 8px;
            transition: all 0.3s ease;
          }

          .btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px var(--btn-shadow);
          }

          /* Profile Dropdown Container */
          .profile-container {
            position: relative;
            display: flex;
            align-items: center;
          }

          .profile-trigger {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 8px 16px;
            background: var(--profile-trigger-bg);
            border-radius: 50px;
            cursor: pointer;
            transition: all 0.3s ease;
            border: 2px solid transparent;
          }

          .profile-trigger:hover {
            background: var(--profile-trigger-hover-bg);
            border-color: var(--profile-trigger-border);
          }

          .profile-icon {
            width: 36px;
            height: 36px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            font-size: 16px;
            color: white;
            border: 2px solid var(--profile-icon-border);
          }

          .profile-username {
            color: var(--nav-text);
            font-weight: 600;
            font-size: 15px;
          }

          .dropdown-arrow {
            color: var(--nav-text);
            font-size: 12px;
            transition: transform 0.3s ease;
          }

          .profile-container:hover .dropdown-arrow {
            transform: rotate(180deg);
          }

          /* Dropdown Menu */
          .dropdown-menu {
            position: absolute;
            top: calc(100% + 10px);
            right: 0;
            background: var(--dropdown-bg);
            border-radius: 12px;
            box-shadow: 0 8px 24px var(--dropdown-shadow);
            min-width: 220px;
            opacity: 0;
            visibility: hidden;
            transform: translateY(-10px);
            transition: all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
            z-index: 1000;
            overflow: hidden;
          }

          .profile-container:hover .dropdown-menu {
            opacity: 1;
            visibility: visible;
            transform: translateY(0);
          }

          .dropdown-item {
            padding: 14px 20px;
            color: var(--dropdown-text);
            text-decoration: none;
            display: flex;
            align-items: center;
            gap: 12px;
            cursor: pointer;
            transition: all 0.2s ease;
            border: none;
            background: none;
            width: 100%;
            text-align: left;
            font-size: 14px;
            font-weight: 500;
          }

          .dropdown-item:hover {
            background: var(--dropdown-hover);
            color: var(--dropdown-hover-text);
          }

          .dropdown-item.logout {
            color: #e74c3c;
            border-top: 1px solid var(--dropdown-divider);
          }

          .dropdown-item.logout:hover {
            background: #fee;
            color: #c0392b;
          }

          .dropdown-icon {
            font-size: 16px;
          }

          /* Theme Section */
          .theme-section {
            padding: 12px 16px;
            border-top: 1px solid var(--dropdown-divider);
            border-bottom: 1px solid var(--dropdown-divider);
          }

          .theme-label {
            font-size: 12px;
            font-weight: 600;
            color: var(--theme-label);
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 8px;
            display: block;
          }

          .theme-options {
            display: flex;
            gap: 8px;
            justify-content: space-between;
          }

          .theme-option {
            flex: 1;
            padding: 8px;
            background: var(--theme-option-bg);
            border: 2px solid var(--theme-option-border);
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.2s ease;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 4px;
            font-size: 11px;
            font-weight: 500;
            color: var(--dropdown-text);
          }

          .theme-option:hover {
            background: var(--theme-option-hover);
            transform: translateY(-2px);
          }

          .theme-option.active {
            background: var(--theme-option-active-bg);
            border-color: var(--theme-option-active-border);
            color: var(--theme-option-active-text);
            box-shadow: 0 2px 8px var(--theme-option-active-shadow);
          }

          .theme-icon {
            font-size: 18px;
          }

          /* Guest Counter Badge */
          .guest-counter {
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 6px 14px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-radius: 20px;
            font-size: 13px;
            font-weight: 600;
            color: white;
            margin-right: 10px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
            animation: pulseGlow 3s infinite;
          }

          @keyframes pulseGlow {
            0%, 100% {
              box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
            }
            50% {
              box-shadow: 0 2px  12px rgba(102, 126, 234, 0.6);
            }
          }

          .guest-counter-icon {
            font-size: 16px;
          }

          .guest-counter-text {
            display: flex;
            flex-direction: column;
            line-height: 1.2;
          }

          .guest-counter-number {
            font-size: 14px;
            font-weight: 700;
          }

          .guest-counter-label {
            font-size: 10px;
            opacity: 0.9;
          }

          /* Mobile */
          @media (max-width: 768px) {
            .hamburger {
              display: block;
              font-size: 26px;
              cursor: pointer;
              color: var(--nav-text);
            }

            .nav-links {
              display: none;
              flex-direction: column;
              position: absolute;
              top: 60px;
              left: 0;
              width: 100%;
              background: var(--nav-bg);
              padding: 20px;
              gap: 15px;
              z-index: 999;
            }

            .nav-links.show {
              display: flex;
            }

            .nav-buttons {
              display: none;
            }

            .profile-container {
              display: none;
            }
          }

          /* Desktop */
          @media (min-width: 769px) {
            .hamburger {
              display: none;
            }
          }
        `}
      </style>

      <nav className="nav">
        <div className="nav-left">
          <h2>Img Lover</h2>
        </div>

        {/* Mobile Menu Icon */}
        <div className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
          ☰
        </div>

        {/* Menu Links */}
        <div className={`nav-links ${menuOpen ? "show" : ""}`}>
          {pages.map((page) => (
            <Link key={page.name} to={page.path} className="link">
              {page.name}
            </Link>
          ))}
        </div>

        {/* Buttons */}
        <div className="nav-buttons">
          {isAuthenticated ? (
            <div className="profile-container">
              <div className="profile-trigger">
                <div className="profile-icon">
                  {user?.username?.charAt(0).toUpperCase()}
                </div>
                <span className="profile-username">{user?.username}</span>
                <span className="dropdown-arrow">▼</span>
              </div>

              <div className="dropdown-menu">
                <button
                  className="dropdown-item"
                  onClick={() => navigate('/profile')}
                >
                  <span className="dropdown-icon">👤</span>
                  Profile
                </button>


                {/* Theme Section */}
                <div className="theme-section">
                  <span className="theme-label">Theme</span>
                  <div className="theme-options">
                    {themeOptions.map((option) => (
                      <button
                        key={option.value}
                        className={`theme-option ${theme === option.value ? 'active' : ''}`}
                        onClick={() => changeTheme(option.value)}
                      >
                        <span className="theme-icon">{option.icon}</span>
                        <span>{option.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  className="dropdown-item logout"
                  onClick={handleLogout}
                >
                  <span className="dropdown-icon">🚪</span>
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <>
              <button className="btn" onClick={() => navigate('/login')}>
                Login
              </button>
              <button className="btn" onClick={() => navigate('/signup')}>
                Sign Up
              </button>
            </>
          )}
        </div>
      </nav>
    </>
  );
}

export default Navbar;
