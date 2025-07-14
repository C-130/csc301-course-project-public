"use client";
import { Button } from "./ui/button";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

/**
 * Renders the main landing page for Collab Hong Kong Limited, featuring a navigation bar, hero section, and feature highlights.
 * Handles authentication check on "Start" button click, redirecting users to the dashboard if logged in or to registration if not.
 * Utilizes internal Button and Image components, and Next.js routing for navigation.
 */
export default function Home() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    async function handleStartClick() {
        setLoading(true);
        try {
        const res = await fetch("/api/auth/verify", {
            credentials: "include",
        });
        if (res.ok) {
            // logged in  go to dashboard
            router.push("/ui/dashboard");
        } else {
            // not logged in go to register
            router.push("/ui/register");
        }
        } catch (err) {
        // on error assume not logged in
        router.push("/ui/register");
        } finally {
        setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-white">
            {/* Header/Navbar */}
            <header className="w-full bg-white sticky top-0 z-10">
                <nav className="container mx-auto flex items-center justify-between py-4 px-4">
                    <div className="flex items-center gap-2 text-[#4d4d4d]">
                        <span className="font-semibold">[Logo Here]</span>
                        <span className="font-bold text-lg">Collab Hong Kong Limited</span>
                    </div>
                    <ul className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-700">
                        <li><Link href="#">Home</Link></li>
                        <li><Link href="#features">Features</Link></li>
                        <li><Link href="#pricing">Pricing</Link></li>
                        <li><Link href="#about">About Us</Link></li>
                    </ul>
                    <Button
            size="lg"
            className="text-white px-6 py-2 rounded-md font-semibold shadow cursor-pointer"
            style={{ backgroundColor: "#43A046" }}
            onClick={handleStartClick}
            disabled={loading}
          >
            {loading ? "Checking…" : "Start Now →"}
          </Button>
                </nav>
            </header>

            {/* Hero Section */}
            <section className="w-full bg-[#f7fafd] py-20">
                <div className="container mx-auto flex flex-col md:flex-row items-center justify-between px-4 gap-12">
                    {/* Left: Text */}
                    <div className="flex-1 text-center md:text-left">
                        <h1 className="text-4xl md:text-5xl font-bold mb-4 leading-tight">
                            <span
                                className="font-semibold"
                                style={{
                                    fontFamily: 'Inter, Arial, Helvetica, sans-serif',
                                    fontSize: '44.55px',
                                    color: '#4d4d4d',
                                    display: 'inline-block',
                                }}
                            >
                                Your one stop shop for
                            </span> <br />
                            <span style={{ color: '#43A046' }}>all your financial reports</span>
                        </h1>
                        <p className="text-gray-500 text-lg mb-8">
                            Tired of spending countless hours sifting through...............
                        </p>
                        <Button onClick={handleStartClick} className="text-white px-8 py-2 rounded-md font-semibold text-lg cursor-pointer" size="lg" style={{ backgroundColor: '#43A046' }}>
                                Start
                        </Button>
                        
                        {/* Carousel dots (static) */}
                        <div className="flex justify-center md:justify-start mt-8 gap-2">
                            <span className="w-3 h-3 rounded-full inline-block" style={{ backgroundColor: '#43A046' }} />
                            <span className="w-3 h-3 rounded-full inline-block" style={{ backgroundColor: '#43A046', opacity: 0.3 }} />
                            <span className="w-3 h-3 rounded-full inline-block" style={{ backgroundColor: '#43A046', opacity: 0.3 }} />
                        </div>
                    </div>
                    {/* Right: Illustration */}
                    <div className="flex-1 flex justify-center">
                        <Image
                            src="/home_page_icon_person.svg"
                            alt="Financial report illustration"
                            width={320}
                            height={271}
                            className="object-contain"
                        />
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="container mx-auto px-4 py-20 bg-white">
                <h2 className="text-3xl font-bold text-center mb-4" style={{ color: '#4d4d4d' }}>A comprehensive platform<br />built by financial professionals</h2>
                <p className="text-center text-gray-500 mb-12">Here are some key features....</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Feature 1 */}
                    <div className="p-8 rounded-xl bg-white flex flex-col items-center shadow-md">
                        {/* Icon with background */}
                        <div className="relative">
                            <Image src="/green_icon_bg.svg" alt="Icon Background" width={80} height={80} className="absolute" />
                            <Image src="/ai.png" alt="AI-Powered Icon" width={55} height={55} className="relative z-10" />
                        </div>
                        <h3 className="text-xl font-semibold mt-4 mb-2" style={{ color: '#4d4d4d' }}>AI-Powered</h3>
                        <p className="text-gray-500 text-center">blahblahblahblahblahblahblahblahblahblah blahblahblah</p>
                    </div>
                    {/* Feature 2 */}
                    <div className="p-8 rounded-xl bg-white flex flex-col items-center shadow-md">
                        {/* Icon with background */}
                        <div className="relative">
                            <Image src="/green_icon_bg.svg" alt="Icon Background" width={80} height={80} className="absolute" />
                            <Image src="/regulatory_compliance.svg" alt="Regulatory Compliance Icon" width={55} height={55} className="relative z-10" />
                        </div>
                        <h3 className="text-xl font-semibold mt-4 mb-2" style={{ color: '#4d4d4d' }}>Regulatory Compliance</h3>
                        <p className="text-gray-500 text-center">blahblahblahblahblahblahblahblahblahblah blahblahblah</p>
                    </div>
                    {/* Feature 3 */}
                    <div className="p-8 rounded-xl bg-white flex flex-col items-center shadow-md">
                        {/* Icon with background */}
                        <div className="relative">
                            <Image src="/green_icon_bg.svg" alt="Icon Background" width={80} height={80} className="absolute" />
                            <Image src="/collaboration.svg" alt="Collaboration Icon" width={55} height={55} className="relative z-10" />
                        </div>
                        <h3 className="text-xl font-semibold mt-4 mb-2" style={{ color: '#4d4d4d' }}>Real-time Collaboration</h3>
                        <p className="text-gray-500 text-center">blahblahblahblahblahblahblahblahblahblah blahblahblah</p>
                    </div>
                </div>
            </section>
        </div>
    );
}