import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json({ error: 'O cadastro empresarial separado foi encerrado. Crie uma conta pessoal única e vincule a empresa pelo perfil.' }, { status: 410 });
}
