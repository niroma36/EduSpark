
import { useState } from "react";
import "./App.css";

function App() {
  const [showAuth, setShowAuth] = useState(false);
  const [authType, setAuthType] = useState("register");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("edusparkUser");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const subjects = [
    { icon: "∑", name: "Mathematics", progress: 72 },
    { icon: "⌘", name: "Computer", progress: 45 },
  ];

  const openAuth = (type) => {
    setAuthType(type);
    setShowAuth(true);
    setMessage("");
    setMessageType("");
  };

  const closeAuth = () => {
    setShowAuth(false);
    setMessage("");
    setMessageType("");
  };

  // REGISTRATION
  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage("");
    setMessageType("");

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      setMessageType("error");
      return;
    }

    if (password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      setMessageType("error");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("http://localhost:5000/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      setMessage(data.message);
      setMessageType("success");
      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
    } catch (error) {
      setMessage(
        error.message === "Failed to fetch"
          ? "Cannot connect to EduSpark server. Make sure your backend is running."
          : error.message
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  // LOGIN
  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");
    setMessageType("");

    try {
      setLoading(true);

      const response = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      localStorage.setItem("edusparkToken", data.token);
      localStorage.setItem("edusparkUser", JSON.stringify(data.user));

      setCurrentUser(data.user);
      setEmail("");
      setPassword("");
      setShowAuth(false);
    } catch (error) {
      setMessage(
        error.message === "Failed to fetch"
          ? "Cannot connect to EduSpark server. Make sure your backend is running."
          : error.message
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("edusparkToken");
    localStorage.removeItem("edusparkUser");
    setCurrentUser(null);
    setEmail("");
    setPassword("");
  };

  return (
    <div className="app">

      {/* NAVIGATION */}
      <header className="navbar">
        <a href="#home" className="brand">
          <div className="brand-icon">✧</div>
          <span>EduSpark</span>
        </a>

        <nav className="nav-links">
          {currentUser ? (
            <>
              <span className="community-text">
                Hi, {currentUser.name}!
              </span>
              <button className="login-nav" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <button className="login-nav" onClick={() => openAuth("login")}>
                Log in
              </button>
              <button className="get-started" onClick={() => openAuth("register")}>
                Get started
              </button>
            </>
          )}
        </nav>
      </header>

      {/* HOME PAGE OR STUDENT DASHBOARD */}
      {currentUser ? (
        <main className="student-dashboard" id="home">

          <section className="dashboard-welcome">
            <div>
              <span className="dashboard-label">STUDENT DASHBOARD</span>
              <h1>Welcome back, {currentUser.name}! 👋</h1>
              <p>Ready to continue your learning journey?</p>
            </div>

            <div className="dashboard-level">
              <span>🏆</span>
              <div>
                <strong>Level 2</strong>
                <small>Learning Explorer</small>
              </div>
            </div>
          </section>

          {/* STUDENT STATISTICS */}
          <section className="dashboard-stat-grid">
            <div className="dashboard-stat">
              <span className="stat-icon purple">⚡</span>
              <div>
                <h2>120 XP</h2>
                <p>Total XP earned</p>
              </div>
            </div>

            <div className="dashboard-stat">
              <span className="stat-icon orange">📚</span>
              <div>
                <h2>05</h2>
                <p>Lessons completed</p>
              </div>
            </div>

            <div className="dashboard-stat">
              <span className="stat-icon green">🏅</span>
              <div>
                <h2>02</h2>
                <p>Badges earned</p>
              </div>
            </div>

            <div className="dashboard-stat">
              <span className="stat-icon blue">🔥</span>
              <div>
                <h2>05 days</h2>
                <p>Learning streak</p>
              </div>
            </div>
          </section>

          {/* SUBJECTS */}
          <section className="dashboard-section">
            <div className="section-heading">
              <h2>My Learning Subjects</h2>
              <p>Choose a subject to continue learning.</p>
            </div>

            <div className="dashboard-subject-grid">
              {subjects.map((subject) => (
                <div className="learning-subject" key={subject.name}>
                  <div className="learning-subject-icon">
                    {subject.icon}
                  </div>

                  <h3>{subject.name}</h3>
                  <p>Continue your lessons and improve your knowledge.</p>

                  <div className="subject-progress">
                    <div className="progress-heading">
                      <span>Progress</span>
                      <strong>{subject.progress}%</strong>
                    </div>

                    <div className="progress-track">
                      <div
                        className={`progress-fill ${
                          subject.name === "Mathematics"
                            ? "math-progress"
                            : "computer-progress"
                        }`}
                      ></div>
                    </div>
                  </div>

                  <button
                    className="subject-action"
                    onClick={() => alert(`${subject.name} lessons coming soon!`)}
                  >
                    Continue learning →
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* ACHIEVEMENT */}
          <section className="dashboard-achievement">
            <span className="achievement-icon">🌟</span>
            <div>
              <h3>Your next achievement awaits!</h3>
              <p>
                Complete more lessons and quizzes to earn XP
                and unlock new badges.
              </p>
            </div>
          </section>

        </main>
      ) : (
        <main className="hero" id="home">

          <section className="hero-content">
            <div className="tagline">
              <span>✧</span>
              LEARNING MADE EXCITING
            </div>

            <h1>
              Learn. Play.
              <br />
              <span>Achieve.</span>
            </h1>

            <div className="yellow-line"></div>

            <p className="hero-description">
              An interactive learning platform that makes studying
              more engaging through lessons, quizzes and gamification.
            </p>

            <div className="hero-buttons">
              <button
                className="start-button"
                onClick={() => openAuth("register")}
              >
                Start learning free <span>›</span>
              </button>

              <a href="#dashboard" className="explore-button">
                <span className="play-icon">▷</span>
                Explore dashboard
              </a>
            </div>

            <div className="student-community">
              <div className="student-avatars">
                <span className="avatar avatar-one">AM</span>
                <span className="avatar avatar-two">SK</span>
                <span className="avatar avatar-three">JD</span>
              </div>

              <div className="community-text">
                <strong>Students learning together</strong>
                <p>Learn at your own pace with EduSpark.</p>
              </div>
            </div>
          </section>

          {/* DASHBOARD PREVIEW */}
          <section className="hero-visual" id="dashboard">
            <div className="background-circle"></div>
            <div className="orbit orbit-one"></div>
            <div className="orbit orbit-two"></div>

            <div className="xp-card">
              <div className="floating-icon">✧</div>
              <div>
                <small>XP earned</small>
                <strong>+120 XP</strong>
              </div>
            </div>

            <div className="dashboard-card">
              <aside className="dashboard-sidebar">
                <div className="sidebar-logo">✧</div>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
              </aside>

              <div className="dashboard-main">
                <div className="dashboard-top">
                  <div>
                    <small>Good morning, Student!</small>
                    <h3>Ready to learn?</h3>
                  </div>
                  <div className="profile-avatar">ST</div>
                </div>

                <div className="streak-card">
                  <div>
                    <small>Weekly progress</small>
                    <h3>You're on a 5 day streak!</h3>
                  </div>
                  <div className="streak-icon">✧</div>
                </div>

                <div className="continue-heading">
                  Continue learning
                </div>

                <div className="subject-grid">
                  {subjects.map((subject) => (
                    <div className="subject-card" key={subject.name}>
                      <div className="subject-icon">{subject.icon}</div>
                      <div className="subject-info">
                        <strong>{subject.name}</strong>
                        <small>{subject.progress}% complete</small>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="dashboard-stats">
                  <div>
                    <strong>120 XP</strong>
                    <small>Total XP earned</small>
                  </div>
                  <div>
                    <strong>05</strong>
                    <small>Lessons completed</small>
                  </div>
                </div>
              </div>
            </div>

            <div className="badge-card">
              <div className="badge-icon">♙</div>
              <div>
                <small>New badge!</small>
                <strong>Quiz Master</strong>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* AUTHENTICATION MODAL */}
      {showAuth && (
        <div className="modal-overlay" onClick={closeAuth}>
          <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="close-modal"
              onClick={closeAuth}
              type="button"
            >
              ×
            </button>

            <div className="modal-logo">✧</div>

            <h2>
              {authType === "login" ? "Welcome Back!" : "Join EduSpark!"}
            </h2>

            <p>
              {authType === "login"
                ? "Continue your learning journey."
                : "Create your account and start learning."}
            </p>

            {authType === "register" ? (
              <form onSubmit={handleRegister}>
                <input
                  type="text"
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={100}
                  required
                />

                <input
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  maxLength={150}
                  required
                />

                <input
                  type="password"
                  placeholder="Password (minimum 8 characters)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  required
                />

                <input
                  type="password"
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />

                <button
                  type="submit"
                  className="modal-submit"
                  disabled={loading}
                >
                  {loading ? "Creating account..." : "Create account"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin}>
                <input
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="submit"
                  className="modal-submit"
                  disabled={loading}
                >
                  {loading ? "Logging in..." : "Log in"}
                </button>
              </form>
            )}

            {message && (
              <div className={`auth-message ${messageType}`}>
                {message}
              </div>
            )}

            <div className="switch-auth">
              {authType === "login"
                ? "Don't have an account? "
                : "Already have an account? "}

              <button
                type="button"
                onClick={() => {
                  setAuthType(authType === "login" ? "register" : "login");
                  setMessage("");
                  setMessageType("");
                  setEmail("");
                  setPassword("");
                }}
              >
                {authType === "login" ? "Sign up" : "Log in"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
