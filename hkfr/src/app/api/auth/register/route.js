// app/api/auth/register/route.js
import { NextResponse } from "next/server";
import { hashPassword } from "@/utils/auth";
import { database } from "@/utils/db";

/**
 * Handles user registration via POST request.
 *
 * Validates required fields (email, password, firstName, lastName), checks for existing email,
 * hashes the password, and inserts a new user into the database with default role "USER".
 * Returns appropriate JSON responses for success, validation errors, or server errors.
 */
export async function POST(request) {
  try {
    console.log("reached post register");
    const body = await request.json();
    console.log("received body:", body);

    const { email, password, firstName, lastName, role = "USER" } = body;
    if (!email || !password || !firstName || !lastName) {
      return NextResponse.json(
        { error: "email, password, firstName, and lastName are required" },
        { status: 400 }
      );
    }
    const users = database.collection('users');
    const emailExists = await users.findOne({ email: email });
    if (emailExists) {
      return NextResponse.json(
        { error: "Email already exists" },
        { status: 409 }
      );
    }

    console.log("reached hash password");
    const hashedPassword = hashPassword(password);
    const user = await users.insertOne({
            email: email,
            password: hashedPassword,
            firstName: firstName,
            lastName: lastName,
            role: role,
            profilePicture: "",
            phone: "",
        });
    console.log("user added to database", user);

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    console.error("Register route error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
