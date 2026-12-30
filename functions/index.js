const { onCall, HttpsError } = require('firebase-functions/v2/https');
const admin = require('firebase-admin');
const crypto = require('crypto');

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();

function timingSafeEqualStr(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifySecret(data, providedPassword) {
  const provided = String(providedPassword || '').trim();
  if (!provided) return false;

  // Se no futuro você salvar passwordHash + passwordSalt no Firestore:
  if (data.passwordHash && data.passwordSalt) {
    const derived = crypto
      .scryptSync(provided, String(data.passwordSalt), 64)
      .toString('hex');
    return timingSafeEqualStr(derived, String(data.passwordHash));
  }

  // Fallback legado (enquanto ainda existir `password` no doc, só no servidor)
  if (data.password !== undefined && data.password !== null) {
    const expected = String(data.password).trim();
    if (!expected) return false;
    return timingSafeEqualStr(provided, expected);
  }

  return false;
}

exports.verifyParticipantAccess = onCall(async (request) => {
  const { participantId, password } = request.data || {};
  if (!participantId || !password) {
    throw new HttpsError('invalid-argument', 'Participante e senha são obrigatórios.');
  }

  const snap = await db.collection('participants').doc(String(participantId)).get();
  if (!snap.exists) {
    throw new HttpsError('not-found', 'Participante não encontrado.');
  }

  const data = snap.data() || {};
  if (data.hidden === true) {
    throw new HttpsError('permission-denied', 'Participante indisponível.');
  }

  const valid = verifySecret(data, password);
  if (!valid) {
    throw new HttpsError('permission-denied', 'Senha incorreta.');
  }

  const { password: _p, passwordHash: _h, passwordSalt: _s, ...safeParticipant } = data;

  return {
    ok: true,
    participant: {
      id: snap.id,
      ...safeParticipant,
    },
  };
});
