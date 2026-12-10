# Mapa preliminar de dados pessoais — PENDENTE DE APROVAÇÃO

**Este documento é um levantamento técnico. Não define a base legal nem o prazo aplicável.**
A ONG e assessoria jurídica precisam confirmar a finalidade e o fundamento antes de ativar formulários reais.

| Grupo | Dados | Finalidade prevista | Acesso | Base legal | Prazo |
|---|---|---|---|---|---|
| Contas do painel | nome, e-mail, hash de senha, perfil | administração e segurança | admin | a definir | a definir |
| Doadores | nome, e-mail, telefone, histórico financeiro | processamento de doações e gestão | admin/gestor | a definir | a definir |
| Voluntários | nome, e-mail, telefone, disponibilidade | organização de ações | admin/gestor | a definir | a definir |
| Contato | nome, e-mail, assunto, mensagem | responder à solicitação | admin/gestor | a definir | a definir |
| Depoimentos | nome e relato | publicação expressamente autorizada | admin/editor | a definir | a definir |
| Fotos | imagens, nomes/títulos, referência documental | divulgar ações autorizadas | admin/gestor/editor | a definir | a definir |
| Recuperação de senha | e-mail e token com hash | recuperação de acesso | servidor e usuário | a definir | expiração técnica do token; limpeza agendada |
| Serviços externos | e-mail de notificação/hospedagem | transporte e armazenamento | operadores a confirmar | a definir | a definir |

## Condições obrigatórias para operação

- Confirmar oficialmente **controladora, encarregado/canal de privacidade, direitos, operadores, finalidade e prazo**.
- Revisar fotos de pessoas (incluindo menores), referências de autorização e retenção.
- `CONTACT_FORM_ENABLED=false`, `PRIVACY_POLICY_APPROVED=false` até aprovação formal.
- `backend/scripts/privacy-cleanup.js` faz **simulação** por padrão. A exclusão real exige autorização explícita e backup.
- Não guardar registros reais, dados bancários ou de menores nos testes, anexos ou Git.
