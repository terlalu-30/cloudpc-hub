import crypto from "crypto";

const GITHUB_API = "https://api.github.com";

export function getGitHubConfig() {
  const token = process.env.GITHUB_TOKEN;
  const owner = process.env.GITHUB_OWNER || "terlalu-30";
  const repo = process.env.GITHUB_REPO || "cloudpc-hub";
  const workflowFile = process.env.GITHUB_WORKFLOW_FILE || "ubuntu-cloudpc.yml";
  const sessionSecret = process.env.SESSION_SECRET || "";

  if (!token) {
    throw new Error("GITHUB_TOKEN belum dikonfigurasi di server (.env.local).");
  }
  return { token, owner, repo, workflowFile, sessionSecret };
}

export function verifyDashboardAuth(request: Request): boolean {
  const expected = process.env.ADMIN_ACCESS_KEY;
  if (!expected) {
    return process.env.NODE_ENV !== "production";
  }
  const provided = request.headers.get("x-cloudpc-key") || "";
  if (provided.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(provided), Buffer.from(expected));
}

export async function githubFetch(path: string, options: RequestInit = {}) {
  const { token } = getGitHubConfig();
  return fetch(`${GITHUB_API}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    cache: "no-store",
  });
}

export interface DecryptedSession {
  sessionId: string;
  runId: string;
  host: string;
  hostname: string;
  port: number;
  username: string;
  password: string;
  protocol: string;
  createdAt: string;
}

export function decryptOpenSslPayload(
  encryptedBuffer: Buffer,
  passphrase: string
): DecryptedSession {
  const header = encryptedBuffer.subarray(0, 8).toString("ascii");
  if (header !== "Salted__") {
    throw new Error("Format artifact sesi tidak valid.");
  }
  const salt = encryptedBuffer.subarray(8, 16);
  const ciphertext = encryptedBuffer.subarray(16);
  const derived = crypto.pbkdf2Sync(passphrase, salt, 10000, 48, "sha256");
  const key = derived.subarray(0, 32);
  const iv = derived.subarray(32, 48);
  const decipher = crypto.createDecipheriv("aes-256-cbc", key, iv);
  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return JSON.parse(decrypted.toString("utf8")) as DecryptedSession;
}
