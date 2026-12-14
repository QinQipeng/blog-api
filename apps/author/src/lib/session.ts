import 'server-only'
import { importSPKI, JWTPayload, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const KEYS_DIR = process.env.KEYS_DIR ?? "./apiPublicKey";
const PUBLIC_KEY_DIR = path.join(KEYS_DIR, "id_rsa_pub.pem");
const PUB_KEY = await readFile(PUBLIC_KEY_DIR, "utf8");
const ALGO = 'RS256'


export async function decrypt(jwtToken: string | undefined = ''): Promise<JWTPayload> {
  try {
    const { payload } = await jwtVerify(jwtToken, (await importSPKI(PUB_KEY, ALGO)), {
      algorithms: [ALGO],
    })
    return payload
  } catch (error: Error | unknown) {
    console.error('Failed to verify session: ' + (error as Error).message);
    return {}
  }
}

export async function getSession() {
  const token = (await cookies()).get('access_token')?.value
  const { sub: userId } = await decrypt(token);

  return !userId ? {} : { isAuth: true, userId: userId, jtwToken: token }
}

export async function setSession(jwtToken: string): Promise<void> {
  const payload = await decrypt(jwtToken);
  console.log(payload)
  const expiresAt = (payload as JWTPayload).exp

  const cookieStore = await cookies()
  cookieStore.set('access_token', jwtToken, {
    httpOnly: true,
    secure: true,
    expires: expiresAt,
    sameSite: 'lax',
    path: '/',
  })
}

export async function unsetSession() {
  const cookieStore = await cookies()
  cookieStore.delete('access_token')
}
