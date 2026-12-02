
import { mkdir, writeFile } from "node:fs/promises";
import { generateKeyPairSync } from "node:crypto";
import path from "node:path";
import 'dotenv/config';

const ROOT_DIR = process.env.KEYS_DIR ?? "cryptoKeys"

async function genKeyPair() {
    const keyPair = generateKeyPairSync('rsa', {
        modulusLength: 4096, // bits - standard for RSA keys
        publicKeyEncoding: {
            type: 'spki', // "Public Key Cryptography Standards 1" 
            format: 'pem' // Most common formatting choice
        },
        privateKeyEncoding: {
            type: 'pkcs8', // "Public Key Cryptography Standards 1"
            format: 'pem' // Most common formatting choice
        }
    });

    await mkdir(path.join(ROOT_DIR), { recursive: true });
    await writeFile(path.join(ROOT_DIR, "id_rsa_pub.pem"), keyPair.publicKey); 
    await writeFile(path.join(ROOT_DIR, "id_rsa_priv.pem"), keyPair.privateKey);
}

// Generate the keypair
genKeyPair();