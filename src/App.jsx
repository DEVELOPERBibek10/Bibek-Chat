import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
} from "react-router-dom";
import { lazy, Suspense } from "react";

import ProtectedLayout from "./Layout/ProtectedLayout";
import AuthLayout from "./Layout/AuthLayout";
import Notification from "./Components/Universal-Components/Notification";

import Loading from "./Components/Universal-Components/Loading";

const Login = lazy(() => import("./Pages/Login/Login"));
const LazyChatWrapper = lazy(() =>
  Promise.all([
    import("./Context/ChatContext"),
    import("./Pages/Chats/Chat"),
  ]).then(([chatContextModule, chatComponentModule]) => {
    const ChatProvider = chatContextModule.ChatProvider;
    const ChatComponent = chatComponentModule.default;

    return {
      default: () => (
        <ChatProvider>
          <ChatComponent />
        </ChatProvider>
      ),
    };
  })
);

const route = createBrowserRouter(
  createRoutesFromElements(
    <>
      <Route element={<AuthLayout />}>
        <Route path="/" element={<Login />} />
      </Route>
      <Route element={<ProtectedLayout />}>
        <Route path="/chat" element={<LazyChatWrapper />} />
      </Route>
    </>
  )
);

function App() {
  return (
    <>
      <main
        className=" font-[Poppins] w-full min-h-screen flex justify-center items-center bg-center bg-cover bg-no-repeat "
        style={{
          backgroundImage: `url(${"/background.jpg"})`,
        }}
      >
        <Notification />
        <Suspense fallback={<Loading />}>
          <RouterProvider router={route} />
        </Suspense>
      </main>
    </>
  );
}

export default App;
