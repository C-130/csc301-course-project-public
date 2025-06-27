// import { NextResponse } from "next/server";
// import { hashPassword } from "@/utils/auth";
// import { prisma } from "@/utils/db";

// export async function POST(request) {
//     try {
//         console.log("reached post register");
//         const body = await request.json();

//         console.log("recieved body");
//         const { email, password, firstName, lastName, role = "USER" } = body;

//         if (!email || !password || !firstName || !lastName || !role) {
//             return NextResponse.json({ error: "email, password, firstName, lastName, and role are required" },{
//                 status: 400,
//                 headers: { "Content-Type": "application/json" },
//             });
//         }


//         const emailExists = await prisma.user.findUnique({
//             where: { email: email },
//         });
//         if (emailExists) {
//             return NextResponse.json({ error: "Email already exists" },{
//                 status: 400,
//                 headers: { "Content-Type": "application/json" },
//             });
//         }
//         console.log("reached hash password");
//         const hashedPassword = hashPassword(password);
//         const user = await prisma.user.create({
//             data: {
//                 email: email,
//                 password: hashedPassword,
//                 firstName: firstName,
//                 lastName: lastName,
//                 role: role
//             },
//         });
//         console.log("user added to prisma");
        
//         return NextResponse.json({ user: user },{
//             status: 200,
//             headers: { "Content-Type": "application/json" },
//         });

//     } catch (error) {
//         return NextResponse.json({ error: "Internal Server Error" },{
//             status: 500,
//             headers: { "Content-Type": "application/json" },
//         });
//     }
// }
// app/api/auth/register/route.js
import { NextResponse } from "next/server";
import { hashPassword } from "@/utils/auth";
import { prisma } from "@/utils/db";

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

    const emailExists = await prisma.user.findUnique({ where: { email } });
    if (emailExists) {
      return NextResponse.json(
        { error: "Email already exists" },
        { status: 409 }
      );
    }

    console.log("reached hash password");
    const hashedPassword = hashPassword(password);
    const user = await prisma.user.create({
      data: { email, password: hashedPassword, firstName, lastName, role },
    });
    console.log("user added to prisma:", user);

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    console.error("❌ Register route error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
