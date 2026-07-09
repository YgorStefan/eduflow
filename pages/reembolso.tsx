import { LegalLayout } from '@/components/LegalLayout'

export default function Reembolso() {
  return (
    <LegalLayout title="Política de reembolso">
      <p>
        Você pode solicitar reembolso integral em até 7 (sete) dias corridos após a
        compra, desde que não tenha concluído mais de 20% do conteúdo do curso.
      </p>
      <p>
        Após esse prazo, ou se o progresso ultrapassar o limite acima, o valor não
        é reembolsável, pois o acesso ao conteúdo digital já foi concedido.
      </p>
      <p>
        Solicitações devem ser feitas pelo canal de suporte. O estorno é processado
        via Stripe e pode levar alguns dias úteis conforme o emissor do cartão.
      </p>
      <p>
        Este documento é um modelo para demonstração de portfólio e não substitui
        assessoria jurídica profissional.
      </p>
    </LegalLayout>
  )
}
