import { useAuthContext } from "../Context/useAuthContext";
import Loading from "../Components/Universal-Components/Loading";
import { Navigate, Outlet } from "react-router-dom";

function AuthLayout() {
  const { user, loading } = useAuthContext();

  if (loading) {
    return <Loading />;
  }

  if (user) {
    return <Navigate to="/chat" />;
  } else {
    return (
      <>
        <Outlet />
      </>
    );
  }
}

export default AuthLayout;
