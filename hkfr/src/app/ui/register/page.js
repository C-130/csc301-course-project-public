// "use client";
// import { useState } from "react";
// import { useRouter } from "next/navigation";
// import Link from "next/link";

// export default function RegisterPage() {
//     const router = useRouter();
    
//     const [formData, setFormData] = useState({
//         firstName: "",
//         lastName: "",
//         email: "",
//         password: "",
//         role: "USER",
//     });

//     const [error, setError] = useState(null);
//     const [success, setSuccess] = useState(null);

//     async function handleRegister(e) {
//         e.preventDefault();
//         setError(null);
//         setSuccess(null);

//         const res = await fetch("/api/auth/register", {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify(formData),
//         });

//         const data = await res.json();

//         if (!res.ok) {
//             setError(data.error);
//         } else {
//             console.log("✅ Registration succeeded, navigating to login…");
//             setSuccess("Registration successful!");
//             router.push("/ui/login");
//         }
//     }

//     function handleChange(e) {
//         setFormData({ ...formData, [e.target.name]: e.target.value });
//     }

//     return (
//         <div className="flex flex-col items-center justify-center min-h-screen">
//             <div className="bg-white shadow-lg rounded-2xl p-8 max-w-md w-full text-center">
//                 <h1 className="text-3xl font-bold text-center text-black mb-6">Register</h1>
                
//                 <form onSubmit={handleRegister} className="space-y-4">
//                     <input
//                         type="text"
//                         name="firstName"
//                         placeholder="First Name"
//                         value={formData.firstName}
//                         onChange={handleChange}
//                         required
//                         className="text-black w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                     />
//                     <input
//                         type="text"
//                         name="lastName"
//                         placeholder="Last Name"
//                         value={formData.lastName}
//                         onChange={handleChange}
//                         required
//                         className="text-black w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                     />
//                     <input
//                         type="email"
//                         name="email"
//                         placeholder="Email"
//                         value={formData.email}
//                         onChange={handleChange}
//                         required
//                         className="text-black w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                     />
//                     <input
//                         type="password"
//                         name="password"
//                         placeholder="Password"
//                         value={formData.password}
//                         onChange={handleChange}
//                         required
//                         className="text-black w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                     />
//                     <button 
//                         type="submit"
//                         className="text-black w-full bg-blue-500 text-white p-3 rounded-lg hover:bg-blue-600 transition cursor-pointer"
//                     >
//                     Register
//                     </button>
//                 </form>
        
//                 {error && <p className="text-red-500 text-center mt-4">{error}</p>}
//                 {success && <p className="text-green-500 text-center mt-4">{success}</p>}
                
//                 <p className="text-center mt-4">
//                     <Link href="/" className="text-blue-500 hover:underline cursor-pointer">Back</Link>
//                 </p>
//             </div>
//         </div>
//     );
// }

// app/register/page.jsx (Register Page)
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ firstName: "", lastName: "", email: "", password: "" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  async function handleRegister(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");
      router.push("/ui/login");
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

      {/* Register Form */}
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-6 text-center">Create Account</h1>
          <form onSubmit={handleRegister} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                name="firstName"
                placeholder="First Name"
                value={formData.firstName}
                onChange={handleChange}
                required
                className="text-black w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#43A046] focus:outline-none"
              />
              <input
                type="text"
                name="lastName"
                placeholder="Last Name"
                value={formData.lastName}
                onChange={handleChange}
                required
                className="text-black w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#43A046] focus:outline-none"
              />
            </div>
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
              className="text-black w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#43A046] focus:outline-none"
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
              className="text-black w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#43A046] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="text-black w-full bg-[#43A046] text-white p-3 rounded-lg font-semibold hover:bg-green-600 transition"
            >
              {loading ? "Registering..." : "Sign Up"}
            </button>
          </form>
          {error && <p className="text-red-500 text-sm mt-4 text-center">{error}</p>}
          <p className="mt-6 text-center text-gray-600">
            Already have an account?{' '}
            <Link href="/ui/login" className="text-[#43A046] hover:underline">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}