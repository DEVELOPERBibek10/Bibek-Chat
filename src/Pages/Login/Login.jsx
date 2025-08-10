import { useEffect, useState } from "react";

import { useAuthContext } from "../../Context/useAuthContext";
import { useNavigate } from "react-router-dom";
import Loading from "../../Components/Universal-Components/Loading";
import Input from "../../Components/Form-Components/Input";
import { generateZegoToken } from "../../utils/ZimToken";
import { loginZIM } from "../../Services/ZimServices";
import { appConfig } from "../../utils/ZimToken";
import useSelectedConversation from "../../Store/useSelectedConversation";

function Login() {
  const [currState, setCurrState] = useState("Sign Up");
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const { createAccount, login, loading } = useAuthContext();
  const clearSelectedConversation = useSelectedConversation(
    (state) => state.clearSelectedConversation
  );
  const navigate = useNavigate();

  useEffect(() => {
    clearSelectedConversation();
  }, [clearSelectedConversation]);

  async function zegoLogin(userId, username) {
    const token = generateZegoToken(userId, 7200);
    try {
      await loginZIM({
        appID: appConfig.appID,
        userID: userId,
        userName: username,
        token: token,
      });
      console.log("ZegoCloud login call successful from zegoLogin function.");
    } catch (error) {
      console.error("Error during zegoLogin:", error);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const { username, email, password } = formData;

    if (currState === "Sign Up") {
      const { currentUser } = await createAccount(username, email, password);
      setFormData({
        username: "",
        email: "",
        password: "",
      });
      await zegoLogin(currentUser.$id, username);
      navigate("/chat");
    } else {
      const { currentUser } = await login(email, password);
      if (currentUser) {
        await zegoLogin(currentUser.$id, username);
      }
      navigate("/chat");
    }
  }

  return (
    <>
      {loading ? (
        <Loading />
      ) : (
        <div className="min-h-screen w-[80%] flex items-center justify-between py-3.5 px-4">
          <img src="/logo_big.png" className="w-[35%]" alt="" />
          <div className="max-w-[480px] w-full ">
            <div className="p-6 sm:p-8 rounded-2xl backdrop-blur-sm bg-gray-600/10 border border-white/30 shadow-xl">
              <h1 className="text-slate-900 text-center text-3xl font-semibold">
                {currState}
              </h1>
              <form
                onSubmit={(event) => handleSubmit(event)}
                className="mt-12 space-y-6 "
              >
                {currState === "Sign Up" && (
                  <div>
                    <label className="text-slate-900 text-sm font-medium mb-2 block">
                      Username
                    </label>
                    <div className="relative flex items-center">
                      <Input
                        name="username"
                        type="text"
                        required={true}
                        value={formData.username}
                        onChange={(event) =>
                          setFormData({
                            ...formData,
                            [event.target.name]: event.target.value,
                          })
                        }
                        placeholder="Enter username"
                      />
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="#bbb"
                        stroke="#bbb"
                        viewBox="0 0 24 24"
                        className="w-4 h-4 absolute right-4"
                      >
                        <circle cx={10} cy={7} r={6} data-original="#000000" />
                        <path
                          d="M14 15H6a5 5 0 0 0-5 5 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 5 5 0 0 0-5-5zm8-4h-2.59l.3-.29a1 1 0 0 0-1.42-1.42l-2 2a1 1 0 0 0 0 1.42l2 2a1 1 0 0 0 1.42 0 1 1 0 0 0 0-1.42l-.3-.29H22a1 1 0 0 0 0-2z"
                          data-original="#000000"
                        />
                      </svg>
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-slate-900 text-sm font-medium mb-2 block">
                    Email
                  </label>
                  <div className="relative flex items-center pointer-events-auto">
                    <Input
                      name="email"
                      type="email"
                      required={true}
                      value={formData.email || ""}
                      onChange={(event) =>
                        setFormData({
                          ...formData,
                          [event.target.name]: event.target.value,
                        })
                      }
                      className="w-full text-slate-900 text-sm border border-slate-300 px-4 py-3 pr-8 rounded-md outline-blue-600"
                      placeholder="Enter email address"
                    />

                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="#bbb"
                      stroke="#bbb"
                      className="w-4 h-4 absolute right-4 pointer-events-none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        cx={10}
                        cy={7}
                        r={6}
                        className="pointer-events-none"
                        data-original="#000000"
                      />
                      <path
                        d="M14 15H6a5 5 0 0 0-5 5 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 5 5 0 0 0-5-5zm8-4h-2.59l.3-.29a1 1 0 0 0-1.42-1.42l-2 2a1 1 0 0 0 0 1.42l2 2a1 1 0 0 0 1.42 0 1 1 0 0 0 0-1.42l-.3-.29H22a1 1 0 0 0 0-2z"
                        data-original="#000000"
                        className="pointer-events-none"
                      />
                    </svg>
                  </div>
                </div>
                <div>
                  <label className="text-slate-900 text-sm font-medium mb-2 block">
                    Password
                  </label>
                  <div className="relative flex items-center">
                    <Input
                      name="password"
                      type={
                        showPassword && formData.password ? "text" : "password"
                      }
                      required={true}
                      value={formData.password || ""}
                      onChange={(event) =>
                        setFormData({
                          ...formData,
                          [event.target.name]: event.target.value,
                        })
                      }
                      className="w-full text-slate-900 text-sm border border-slate-300 px-4 py-3 pr-8 rounded-md outline-blue-600"
                      placeholder="Enter password"
                    />
                    {showPassword ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={24}
                        height={24}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#bbb"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="lucide lucide-eye-off-icon lucide-eye-off w-4 h-4 absolute right-4"
                        onClick={() =>
                          formData.password && setShowPassword(!showPassword)
                        }
                      >
                        <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
                        <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
                        <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
                        <path d="m2 2 20 20" />
                      </svg>
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={24}
                        height={24}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#bbb"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="lucide lucide-eye-icon lucide-eye w-4 h-4 absolute right-4"
                        onClick={() =>
                          formData.password && setShowPassword(!showPassword)
                        }
                      >
                        <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                        <circle cx={12} cy={12} r={3} />
                      </svg>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-4"></div>
                <div className="!mt-12">
                  <button
                    type="submit"
                    className="w-full py-2 px-4 text-[15px] font-medium tracking-wide rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none cursor-pointer"
                  >
                    {currState === "Sign Up" ? "Create Account" : "Login Now"}
                  </button>
                </div>
                {currState === "Sign Up" ? (
                  <p className="text-slate-900 text-sm !mt-6 text-center">
                    Already have an account?
                    <span
                      onClick={() => setCurrState("Log In")}
                      className="cursor-pointer text-blue-600 hover:underline ml-1 whitespace-nowrap font-semibold"
                    >
                      Login here
                    </span>
                  </p>
                ) : (
                  <p className="text-slate-900 text-sm !mt-6 text-center">
                    Don't have an account?
                    <span
                      onClick={() => setCurrState("Sign Up")}
                      className="cursor-pointer text-blue-600 hover:underline ml-1 whitespace-nowrap font-semibold"
                    >
                      Create one
                    </span>
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Login;
