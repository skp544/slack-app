import { randomInt } from 'node:crypto';

// No 0/O or 1/I/L, so codes are easy to read out and type
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export const JOIN_CODE_LENGTH = 6;

export const generateJoinCode = (length = JOIN_CODE_LENGTH) =>
  Array.from({ length }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
