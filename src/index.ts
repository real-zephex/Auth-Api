import { Hono } from 'hono'
import { logger } from 'hono/logger'
import { cors } from 'hono/cors'
import { compare, hash } from 'bcryptjs';
import { getUsers, writeUser } from '../lib/db/functions';
import { signToken, verifyToken } from '../lib/auth/jwt';
import { getCookie, setCookie } from 'hono/cookie';

const app = new Hono();
app.use(logger(), cors());

// Validation helpers
const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const isValidPassword = (password: string): boolean => {
  return password.length >= 8;
};

app.get('/', (c) => {
  return c.text('Hello Hono!')
})

app.post("/register", async (c) => {
  try {
    const {email, password} = await c.req.json();
    
    // Validate input
    if (!email || !password) {
      return c.json({ error: "Email and password are required" }, 400);
    }
    
    if (!isValidEmail(email)) {
      return c.json({ error: "Invalid email format" }, 400);
    }
    
    if (!isValidPassword(password)) {
      return c.json({ error: "Password must be at least 8 characters long" }, 400);
    }
    
    const hashedPassword = await hash(password, 10);

    const res = await getUsers({ email }); 
    
    if (res) {
      return c.json({ error: "User already exists" }, 400);
    }

    await writeUser({
      email,
      password: hashedPassword
    })

    const token = await signToken({email});

    setCookie(c, "auth_token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "Lax",
      maxAge: 60 * 60 * 24 * 7
    });

    return c.json({ message: "User registered successfully" }, 201)
  } catch (error) {
    return c.json({
      error: "Registration failed"
    }, 400);
  }
})

app.post("/login", async (c) => {
  try {
    const {email, password} = await c.req.json();
    
    // Validate input
    if (!email || !password) {
      return c.json({ error: "Email and password are required" }, 400);
    }
    
    if (!isValidEmail(email)) {
      return c.json({ error: "Invalid email format" }, 400);
    }
    
    const entries = await getUsers({ email });
    if (entries === undefined) {
      return c.json({ error: "Invalid credentials" }, 401);
    }

    const pass = entries.password;
    const isValid = await compare(password, pass);
    if (!isValid) {
      return c.json({ error: "Invalid credentials" }, 401);
    }

    const token = await signToken({ email });

    setCookie(c, "auth_token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "Lax",
      maxAge: 60 * 60 * 24 * 7
    });

    return c.json({
      message: "Logged in successfully"
    }, 200)
  } catch (error) {
    return c.json({ error: "Login failed" }, 400);
  }
})

app.get("/auth-status", async (c) => {
  const token = getCookie(c, "auth_token");

  if (!token) {
    return c.json({ authenticated: false }, 200);
  }

  try {
    await verifyToken(token);
    return c.json({ authenticated: true }, 200);
  } catch {
    return c.json({ authenticated: false }, 200);
  }
});
export default app
