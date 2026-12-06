import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { checkRateLimit } from '@/lib/rate-limit';
import identity from '@/lib/identity-documents.cjs';
import { createVerificationCode, hashVerificationCode, hasIdentityDeliveryConfig, sendIdentityCode } from '@/lib/identity-verification';

export async function POST(req: NextRequest) {
  const limit = checkRateLimit(req, 'register', 5, 60 * 60 * 1000);
  if (!limit.allowed) return NextResponse.json({ error: 'Muitas tentativas. Tente novamente mais tarde.' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } });

  try {
    const body = await req.json();
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = body.password;
    const cpf = typeof body.cpf === 'string' ? identity.normalizeCpf(body.cpf) : null;
    const phone = typeof body.phone === 'string' ? identity.normalizeBrazilianPhone(body.phone) : null;

    if (name.length < 2 || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || !cpf || !phone || body.termsAccepted !== true) {
      return NextResponse.json({ error: 'Confira nome, e-mail, CPF, celular e aceite dos termos.' }, { status: 400 });
    }
    if (typeof password !== 'string' || password.length < 12 || password.length > 128) {
      return NextResponse.json({ error: 'A senha deve ter entre 12 e 128 caracteres.' }, { status: 400 });
    }
    if (!hasIdentityDeliveryConfig()) {
      return NextResponse.json({ error: 'O cadastro está temporariamente indisponível enquanto os canais de confirmação são configurados.' }, { status: 503 });
    }

    const cpfHash = identity.hashIdentity(`cpf:${cpf}`);
    const existing = await prisma.user.findFirst({ where: { OR: [{ email }, { cpfHash }] }, select: { id: true } });
    if (existing) return NextResponse.json({ error: 'Não foi possível criar a conta com esses dados. Entre ou recupere o acesso se já tiver cadastro.' }, { status: 409 });

    const emailCode = createVerificationCode();
    const phoneCode = createVerificationCode();
    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          name,
          email,
          phone,
          password: hashedPassword,
          role: 'CLIENT',
          userType: 'INDIVIDUAL',
          identityStatus: 'PENDING',
          cpfEncrypted: identity.encryptIdentity(cpf),
          cpfHash,
          dataProcessingConsentAt: new Date(),
        },
        select: { id: true },
      });
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
      await tx.verificationChallenge.createMany({
        data: [
          { userId: created.id, channel: 'EMAIL', tokenHash: hashVerificationCode(created.id, 'EMAIL', emailCode), expiresAt },
          { userId: created.id, channel: 'PHONE', tokenHash: hashVerificationCode(created.id, 'PHONE', phoneCode), expiresAt },
        ],
      });
      return created;
    });

    const [emailSent, phoneSent] = await Promise.all([
      sendIdentityCode('EMAIL', email, emailCode).catch(() => false),
      sendIdentityCode('PHONE', phone, phoneCode).catch(() => false),
    ]);
    if (!emailSent || !phoneSent) {
      return NextResponse.json({ success: true, verificationRequired: true, error: 'Cadastro criado, mas o envio de confirmação ainda não está configurado. Tente reenviar os códigos em instantes.' }, { status: 503 });
    }
    return NextResponse.json({ success: true, message: 'Cadastro iniciado. Confirme seu e-mail e celular para liberar o acesso.', verificationRequired: true }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json({ error: 'Não foi possível criar a conta com esses dados. Confira se já existe cadastro.' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Não foi possível concluir o cadastro agora.' }, { status: 500 });
  }
}
