import { Navigate, Route, Routes } from "react-router-dom";
import { useEffect, useState } from "react";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";

const ProtectedRoute = ({ token, children }) => {
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

function App() {
  const [auth, setAuth] = useState(() => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");

    return {
      token,
      user: user ? JSON.parse(user) : null
    };
  });

  useEffect(() => {
    if (auth.token) {
      localStorage.setItem("token", auth.token);
    } else {
      localStorage.removeItem("token");
    }

    if (auth.user) {
      localStorage.setItem("user", JSON.stringify(auth.user));
    } else {
      localStorage.removeItem("user");
    }
  }, [auth]);

  const handleAuthSuccess = ({ token, user }) => {
    setAuth({ token, user });
  };

  const handleLogout = () => {
    setAuth({ token: null, user: null });
  };

  return (
    <Routes>
      <Route
        path="/"
        element={auth.token ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />}
      />
      <Route path="/login" element={<LoginPage onLogin={handleAuthSuccess} token={auth.token} />} />
      <Route path="/register" element={<RegisterPage onRegister={handleAuthSuccess} token={auth.token} />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute token={auth.token}>
            <DashboardPage token={auth.token} user={auth.user} onLogout={handleLogout} />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;

