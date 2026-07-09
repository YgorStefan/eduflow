import { LegalLayout } from '@/components/LegalLayout'

export default function Privacidade() {
  return (
    <LegalLayout title="Política de privacidade">
      <p>
        Coletamos nome, e-mail e dados de pagamento necessários para processar a
        matrícula e liberar o acesso à plataforma.
      </p>
      <p>
        Pagamentos são processados pelo Stripe. Não armazenamos números completos de
        cartão em nossos servidores.
      </p>
      <p>
        Dados de progresso e autenticação ficam no Firebase; registros de alunos e
        pagamentos no Supabase. Usamos esses dados apenas para operação do produto,
        suporte e retenção de alunos.
      </p>
      <p>
        Você pode solicitar exclusão ou exportação dos seus dados entrando em contato
        pelo canal de suporte informado no portal.
      </p>
      <p>
        Este documento é um modelo para demonstração de portfólio (LGPD) e não
        substitui assessoria jurídica profissional.
      </p>
    </LegalLayout>
  )
}
