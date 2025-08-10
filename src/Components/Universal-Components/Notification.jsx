import { Bounce, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function Notification() {
  return (
    <div className="">
      <ToastContainer
        position="top-right"
        autoClose={3000}
        toastClassName={(context) =>
          `${context} backdrop-blur-lg bg-gray-600/10 border border-white/30 py-3 px-6 w-[400px]`
        }
        transition={Bounce}
        pauseOnFocusLoss={false}
        pauseOnHover={false}
      />
    </div>
  );
}

export default Notification;
