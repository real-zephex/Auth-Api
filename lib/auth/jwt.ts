import { SignJWT, jwtVerify } from "jose";

const secret = new TextEncoder().encode(process.env.JWT_SECRET!);

export async function signToken(payload: { email: string }) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" }) // signing algorithm
    .setIssuedAt() // when it was issued
    .setExpirationTime("7d") // token expires in 7 days
    .sign(secret);
}

export async function verifyToken(token: string) {
  const { payload } = await jwtVerify(token, secret);
  return payload; // returns the decoded payload if valid, throws if not
}
