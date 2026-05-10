const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function findOrCreateUnidade(data) {
  const exists = await prisma.unidade.findFirst({ where: { nome: data.nome, endereco: data.endereco } });
  if (exists) return exists;
  return prisma.unidade.create({ data });
}

async function findOrCreateProduto(data) {
  const exists = await prisma.produto.findFirst({ where: { nome: data.nome } });
  if (exists) return exists;
  return prisma.produto.create({ data });
}

async function findOrCreatePromocao(data) {
  const exists = await prisma.promocao.findFirst({ where: { nome: data.nome } });
  if (exists) return exists;
  return prisma.promocao.create({ data });
}

async function main() {
  const senhaHash = await bcrypt.hash('Senha@123', 10);

  const cliente = await prisma.usuario.upsert({
    where: { email: 'cliente@exemplo.com' },
    update: { senhaHash, consentimentoLGPD: true },
    create: {
      nome: 'Cliente Exemplo',
      email: 'cliente@exemplo.com',
      senhaHash,
      role: 'CLIENTE',
      consentimentoLGPD: true,
      fidelidade: { create: { pontos: 0, consentimento: true } }
    }
  });

  await prisma.fidelidade.upsert({
    where: { usuarioId: cliente.id },
    update: { consentimento: true },
    create: { usuarioId: cliente.id, pontos: 0, consentimento: true }
  });

  await prisma.usuario.upsert({
    where: { email: 'atendente@exemplo.com' },
    update: { senhaHash },
    create: { nome: 'Atendente Exemplo', email: 'atendente@exemplo.com', senhaHash, role: 'ATENDENTE' }
  });

  await prisma.usuario.upsert({
    where: { email: 'cozinha@exemplo.com' },
    update: { senhaHash },
    create: { nome: 'Equipe Cozinha', email: 'cozinha@exemplo.com', senhaHash, role: 'COZINHA' }
  });

  await prisma.usuario.upsert({
    where: { email: 'gerente@exemplo.com' },
    update: { senhaHash },
    create: { nome: 'Gerente Exemplo', email: 'gerente@exemplo.com', senhaHash, role: 'GERENTE' }
  });

  await prisma.usuario.upsert({
    where: { email: 'admin@exemplo.com' },
    update: { senhaHash },
    create: { nome: 'Administrador Exemplo', email: 'admin@exemplo.com', senhaHash, role: 'ADMIN' }
  });

  const unidade = await findOrCreateUnidade({ nome: 'Unidade Centro', endereco: 'Rua Principal, 100', ativa: true });

  const produto = await findOrCreateProduto({
    nome: 'Cuscuz Recheado',
    descricao: 'Cuscuz nordestino com queijo coalho e carne de sol.',
    preco: 29.90,
    ativo: true
  });

  const produto2 = await findOrCreateProduto({
    nome: 'Suco Regional',
    descricao: 'Suco natural de fruta regional.',
    preco: 9.90,
    ativo: true
  });

  await prisma.estoque.upsert({
    where: { unidadeId_produtoId: { unidadeId: unidade.id, produtoId: produto.id } },
    update: { quantidade: 20 },
    create: { unidadeId: unidade.id, produtoId: produto.id, quantidade: 20 }
  });

  await prisma.estoque.upsert({
    where: { unidadeId_produtoId: { unidadeId: unidade.id, produtoId: produto2.id } },
    update: { quantidade: 30 },
    create: { unidadeId: unidade.id, produtoId: produto2.id, quantidade: 30 }
  });

  await findOrCreatePromocao({ nome: 'Campanha Junina', tipo: 'PERCENTUAL', percentualDesconto: 10, ativa: true });
  await findOrCreatePromocao({ nome: 'Combo Café Regional', tipo: 'COMBO', ativa: true });

  console.log('Seed concluído.');
  console.log({ clienteId: cliente.id, unidadeId: unidade.id, produtoId: produto.id, produto2Id: produto2.id });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => prisma.$disconnect());
