import { useNavigate, useLocation, Link } from "react-router-dom";

export default function Layout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  const role = localStorage.getItem("role");

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const isAdmin = role === "admin";

  const isActive = (path) => location.pathname === path;

  return (
    <div>
      {/* NAVBAR */}
      <nav className="navbar">
        <h2 className="navbar-title">VR Moto Dashboard</h2>
        <button className="navbar-logout" onClick={logout}>
          ออกจากระบบ
        </button>
      </nav>

      {/* BODY */}
      <div className="layout-body">
        {isAdmin && (
          <aside className="sidebar">
            <ul>
              <li>
                <Link
                  to="/dashboard/admin"
                  className={isActive("/dashboard/admin") ? "active" : ""}
                >
                  Dashboard
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/users"
                  className={isActive("/admin/users") ? "active" : ""}
                >
                  จัดการผู้ใช้
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/bikes"
                  className={isActive("/admin/bikes") ? "active" : ""}
                >
                  จัดการรุ่นรถ
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/scoring"
                  className={isActive("/admin/scoring") ? "active" : ""}
                >
                  จัดการคะแนน
                </Link>
              </li>
            </ul>
          </aside>
        )}

        <div className="page-content">{children}</div>
      </div>
    </div>
  );
}