# Banco de dados — procedimentos obrigatórios antes da produção

## Separar privilégios

Criar um usuário MySQL restrito à API com SELECT, INSERT, UPDATE e DELETE somente no banco da ONG.
Criar outro usuário exclusivo para migrations, com privilégios DDL necessários. Não usar conta root na API.
Configurar firewall e impedir acesso remoto público ao MySQL. Nunca publicar senhas no repositório.

## Backup + restauração

1. Agendar exportação criptografada do MySQL (estrutura e dados) e cópia segura de `backend/uploads/gallery`.
2. Guardar as cópias fora da hospedagem, com acesso restrito e retenção aprovada pela ONG.
3. Antes de cada migration, exportar estrutura + dados e conferir arquivos de imagens.
4. Testar restauração em banco de homologação **isolado**, com registro de data, responsável e resultado.
5. No caso de falha parcial de uma migration, interromper; verificar `schema_migrations`, conferir estrutura atual
   e restaurar o backup se necessário. **Não reaplicar cegamente** a migration parcialmente executada.

O procedimento depende de credenciais e infraestrutura da ONG; não foi executado neste pacote.
