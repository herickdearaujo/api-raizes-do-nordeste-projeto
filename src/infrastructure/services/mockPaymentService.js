function processMockPayment({ pedidoId, valor, mockDecision }) {
  // Regra previsível para testes: mockDecision força o resultado.
  const approved = mockDecision ? mockDecision === 'APROVAR' : Number(valor) <= 1000;

  return {
    status: approved ? 'APROVADO' : 'REJEITADO',
    gatewayReference: `mock-pay-${pedidoId}`,
    payloadResposta: approved
      ? { approved: true, provider: 'MOCK' }
      : { approved: false, provider: 'MOCK', reason: 'Pagamento recusado pelo mock' }
  };
}

module.exports = { processMockPayment };
