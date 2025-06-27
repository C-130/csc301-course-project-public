// "use client";
// import { useState } from "react";
// import { useRouter } from "next/navigation";
// import Link from "next/link";

// export default function LoginPage() {
//     const [email, setEmail] = useState("");
//     const [password, setPassword] = useState("");
//     const [error, setError] = useState(null);
//     const router = useRouter();

//     async function handleLogin(e) {
//         e.preventDefault();
//         setError(null);

//         const res = await fetch("/api/auth/login", {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify({ email, password, isVisitor: "false" }),
//             credentials: "include",
//         });

//         if (!res.ok) {
//             const data = await res.json();
//             setError(data.error);
//             return;
//         }

//         router.push("/ui/dashboard/profile");
//     }

//     // async function handleLoginVisitor(e) {
//     //     e.preventDefault();
//     //     setError(null);

//     //     const res = await fetch("/api/auth/login", {
//     //         method: "POST",
//     //         headers: { "Content-Type": "application/json" },
//     //         body: JSON.stringify({ email: "", password: "", isVisitor: "true" }),
//     //         credentials: "include",
//     //     });

//     //     if (!res.ok) {
//     //         const data = await res.json();
//     //         setError(data.error);
//     //         return;
//     //     }

//     //     router.push("/ui/dashboard/all-hotels");
//     // }

//     return (
//         <div className="flex flex-col items-center justify-center min-h-screen">
//             <div className="bg-white shadow-lg rounded-2xl p-8 max-w-md w-full text-center">
//                 <h1 className="text-3xl font-bold text-center text-black mb-6">Login</h1>
                
//                 <form onSubmit={handleLogin} className="space-y-4">
//                     <input
//                         type="email"
//                         placeholder="Email"
//                         value={email}
//                         onChange={(e) => setEmail(e.target.value)}
//                         required
//                         className="text-black w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                     />
//                     <input
//                         type="password"
//                         placeholder="Password"
//                         value={password}
//                         onChange={(e) => setPassword(e.target.value)}
//                         required
//                         className="text-black w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                     />
//                     <button 
//                         type="submit"
//                         className="w-full bg-blue-500 text-white p-3 rounded-lg hover:bg-blue-600 transition cursor-pointer"
//                     >
//                         Login
//                     </button>
//                 </form>
        
//                 {error && <p className="text-red-500 text-center mt-4">{error}</p>}
        
//                 <div className="text-center mt-4 space-y-2">
//                     {/* <p>
//                         <button onClick={handleLoginVisitor} className="text-blue-500 hover:underline cursor-pointer">
//                             Login as Visitor
//                         </button>
//                     </p> */}
//                     <p>
//                         <Link href="/" className="text-blue-500 hover:underline">
//                             Back
//                         </Link>
//                     </p>
//                 </div>
//             </div>
//         </div>
//     );
// }
// app/login/page.jsx (Login Page)
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleLogin(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, isVisitor: "false" }),
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      router.push("/ui/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Auth Header Inline */}
      <header className="w-full bg-white sticky top-0 z-10 shadow">
        <div className="container mx-auto flex items-center justify-center py-4 px-4">
          <Link href="/" className="flex items-center gap-2 text-[#4d4d4d]">
            <span className="font-semibold cursor-pointer">[Logo Here]</span>
            <span className="font-bold text-lg cursor-pointer">Collab Hong Kong Limited</span>
          </Link>
        </div>
      </header>

      {/* Login Form */}
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-6 text-center">Welcome Back</h1>
          <form onSubmit={handleLogin} className="space-y-5">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="text-black w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#43A046] focus:outline-none"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="text-black  w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#43A046] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#43A046] text-white p-3 rounded-lg font-semibold hover:bg-green-600 transition"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
          {error && <p className="text-red-500 text-sm mt-4 text-center">{error}</p>}
          <p className="mt-6 text-center text-gray-600">
            Don’t have an account?{' '}
            <Link href="/ui/register" className="text-[#43A046] hover:underline">
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}