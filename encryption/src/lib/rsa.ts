function isPrime(n: number): boolean {
  if (n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let i = 3; i <= Math.sqrt(n); i += 2) {
    if (n % i === 0) return false;
  }
  return true;
}

function gcd(a: number, b: number): number {
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return a;
}

function modInverse(e: number, phi: number): number {
  let [oldR, r] = [e, phi];
  let [oldS, s] = [1, 0];
  while (r !== 0) {
    const q = Math.floor(oldR / r);
    [oldR, r] = [r, oldR - q * r];
    [oldS, s] = [s, oldS - q * s];
  }
  return ((oldS % phi) + phi) % phi;
}

function modPow(base: number, exp: number, mod: number): number {
  let result = 1;
  base = ((base % mod) + mod) % mod;
  while (exp > 0) {
    if (exp % 2 === 1) {
      result = (result * base) % mod;
    }
    exp = Math.floor(exp / 2);
    base = (base * base) % mod;
  }
  return result;
}

function generatePrimes(min: number, max: number): number[] {
  const primes: number[] = [];
  for (let i = min; i <= max; i++) {
    if (isPrime(i)) primes.push(i);
  }
  return primes;
}

interface RSAKeyPair {
  p: number;
  q: number;
  n: number;
  phi: number;
  e: number;
  d: number;
  publicKey: [number, number];
  privateKey: [number, number];
}

function generateRSAKeys(p: number, q: number): RSAKeyPair | null {
  if (!isPrime(p) || !isPrime(q) || p === q) return null;

  const n = p * q;
  const phi = (p - 1) * (q - 1);

  let e = 65537;
  if (e >= phi) {
    e = 3;
    while (gcd(e, phi) !== 1) e++;
  }
  if (gcd(e, phi) !== 1) {
    for (e = 3; e < phi; e += 2) {
      if (gcd(e, phi) === 1) break;
    }
  }

  const d = modInverse(e, phi);

  return {
    p,
    q,
    n,
    phi,
    e,
    d,
    publicKey: [e, n],
    privateKey: [d, n],
  };
}

function encrypt(message: number, e: number, n: number): number {
  return modPow(message, e, n);
}

function decrypt(ciphertext: number, d: number, n: number): number {
  return modPow(ciphertext, d, n);
}

export {
  isPrime,
  gcd,
  modInverse,
  modPow,
  generatePrimes,
  generateRSAKeys,
  encrypt,
  decrypt,
};
export type { RSAKeyPair };
