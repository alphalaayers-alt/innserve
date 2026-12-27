type Identity = { email: string; name: string; restaurant: string };
export type Profile = Identity & { role: "Super Admin" | "Outlet manager" };
type Account = Identity & { salt: string; verifier: string };

export const demo = { email: "demo@innserve.com", password: "InnServe123" };
const sample: Profile = { email: demo.email, name: "Sourav Mandal", restaurant: "Little Amsterdam", role: "Super Admin" };
const session = "innserve.demo.session";
const accountKey = (email: string) => "innserve.demo.account." + email;

async function verifyKey(password: string, salt: string) {
  const encode = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encode.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({
    name: "PBKDF2", hash: "SHA-256", iterations: 600000, salt: encode.encode(salt),
  }, key, 256);
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}

function account(email: string): Account | null {
  return JSON.parse(localStorage.getItem(accountKey(email)) ?? "null");
}

export async function authenticate(data: FormData, login: boolean) {
  const email = String(data.get("email")).trim().toLowerCase();
  const password = String(data.get("password"));
  const existing = account(email);
  if (login) {
    const valid = email === demo.email
      ? password === demo.password
      : existing && existing.verifier === await verifyKey(password, existing.salt);
    if (!valid) return "Incorrect email or password. Use a demo account created in this browser.";
    const outlet = String(data.get("restaurant") ?? "").trim().toLowerCase();
    const original = email === demo.email ? sample.restaurant : existing?.restaurant;
    const profile = JSON.parse(localStorage.getItem("innserve.demo.profile." + email) ?? "{}");
    if (outlet && outlet !== original?.toLowerCase() && outlet !== profile["Restaurant name"]?.toLowerCase()) {
      return "This workspace does not match your account. Check the name or leave it blank.";
    }
  } else {
    if (email === demo.email || existing) return "This email is already registered. Please log in.";
    const name = String(data.get("name")).trim();
    const restaurant = String(data.get("restaurant")).trim();
    if (!name || !restaurant) return "Enter your name and outlet name.";
    if (!crypto.subtle) return "Use localhost or HTTPS to create a demo account.";
    const salt = crypto.randomUUID();
    const verifier = await verifyKey(password, salt);
    localStorage.setItem(accountKey(email), JSON.stringify({ email, name, restaurant, salt, verifier }));
  }
  localStorage.setItem(session, email);
  return null;
}

export function currentProfile(): Profile | null {
  try {
    const email = localStorage.getItem(session);
    if (!email) return null;
    if (email === demo.email) return sample;
    const user = account(email);
    if (user?.email === email && user.name && user.restaurant) {
      return { email, name: user.name, restaurant: user.restaurant, role: "Outlet manager" };
    }
  } catch {
    return null;
  }
  return null;
}

export function signOut() {
  localStorage.removeItem(session);
}
