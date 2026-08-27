import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import './Home.css'

function Home() {
    const navigate = useNavigate()
    const [user, setUser] = useState(null)

    useEffect(() => {
        const token = localStorage.getItem('token')
        const userData = localStorage.getItem('user')
        if (!token || !userData) {
            navigate('/login')
            return
        }
        setUser(JSON.parse(userData))
    }, [navigate])

    const handleLogout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/login')
    }

    if (!user) return null

    return (
        <div className="home-container">
            <nav className="home-nav">
                <div className="nav-logo">
                    <svg width="32" height="32" viewBox="0 0 40 40" fill="none">
                        <rect width="40" height="40" rx="10" fill="#6C63FF" />
                        <path d="M12 28L20 12L28 28H12Z" fill="white" opacity="0.9" />
                        <circle cx="20" cy="22" r="3" fill="#6C63FF" />
                    </svg>
                    <span>CareerPath</span>
                </div>
                <div className="nav-right">
                    <Link to="/profile" className="profile-link-btn">My Profile</Link>
                    <div className="nav-user">
                        <div className="user-avatar">
                            {user.firstName[0]}{user.lastName[0]}
                        </div>
                        <span className="user-name">{user.firstName} {user.lastName}</span>
                    </div>
                    <button className="logout-btn" onClick={handleLogout}>Logout</button>
                </div>
            </nav>

            <main className="home-main">
                <div className="welcome-section">
                    <h1>Welcome, {user.firstName}!</h1>
                    <p className="welcome-sub">Your personalized career journey starts here</p>
                    <div className="role-badge">{user.role}</div>
                </div>

                <div className="cards-grid">
                    <div className="feature-card">
                        <div className="card-icon">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="11" cy="11" r="8"/>
                                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                            </svg>
                        </div>
                        <h3>Career Explorer</h3>
                        <p>Discover careers that match your skills and interests</p>
                    </div>
                    <div className="feature-card">
                        <div className="card-icon">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M9 11l3 3L22 4"/>
                                <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
                            </svg>
                        </div>
                        <h3>Interest Quiz</h3>
                        <p>Take a quiz to find out what careers suit you best</p>
                    </div>
                    <div className="feature-card">
                        <div className="card-icon">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M4 19.5A2.5 2.5 0 016.5 17H20"/>
                                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/>
                                <line x1="9" y1="7" x2="15" y2="7"/>
                                <line x1="9" y1="11" x2="13" y2="11"/>
                            </svg>
                        </div>
                        <h3>Learning Resources</h3>
                        <p>Access courses and materials to build your skills</p>
                    </div>
                </div>


            </main>
        </div>
    )
}

export default Home
