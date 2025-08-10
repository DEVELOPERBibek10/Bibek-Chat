import { Navigate, Outlet } from "react-router-dom";
import { useAuthContext } from "../Context/useAuthContext";
import Loading from "../Components/Universal-Components/Loading";

function ProtectedLayout() {
  const { user, loading } = useAuthContext();

  if (loading) {
    return <Loading />;
  }

  if (!user) {
    return <Navigate to="/" />;
  } else {
    return (
      <>
        <Outlet />
      </>
    );
  }
}

export default ProtectedLayout;
