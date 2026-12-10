// Limpeza sob responsabilidade da ONG. A primeira execução é somente simulação.
// Exige prazo validado na política para remover mensagens respondidas antigas.
import { Op } from 'sequelize';
import { sequelize } from '../src/config/database.js';
import { ContactMessage, ConsentRecord, PasswordResetToken } from '../src/models.js';
const execute = process.argv.includes('--execute');
try {
  await sequelize.authenticate();
  const now=new Date();
  const tokens=await PasswordResetToken.count({where:{[Op.or]:[
    {expires_at:{[Op.lt]:now}},{used_at:{[Op.ne]:null}}]}});
  const days=Number(process.env.CONTACT_RETENTION_DAYS);
  const canPurgeContacts=Number.isInteger(days) && days>=30 && days<=3650
    && process.env.PRIVACY_POLICY_APPROVED==='true';
  const cutoff=canPurgeContacts ? new Date(Date.now()-days*86400000) : null;
  const where=cutoff ? {status:'respondido',created_at:{[Op.lt]:cutoff}} : null;
  const contacts=where ? await ContactMessage.count({where}) : 0;
  console.log(`Tokens vencidos/usados: ${tokens}. Mensagens elegíveis: ${contacts}. Modo: ${execute?'EXECUÇÃO':'SIMULAÇÃO'}.`);
  if(execute){
    if(process.env.CONFIRM_PRIVACY_PURGE!=='SIM')throw Error('Defina CONFIRM_PRIVACY_PURGE=SIM no ambiente para executar.');
    await PasswordResetToken.destroy({where:{[Op.or]:[{expires_at:{[Op.lt]:now}},{used_at:{[Op.ne]:null}}]}});
    if(where){
      // Preserva integridade referencial removendo consentimentos antes das mensagens.
      const ids=(await ContactMessage.findAll({where,attributes:['id']})).map(v=>v.id);
      if(ids.length){
        await sequelize.transaction(async transaction=>{
          await ConsentRecord.destroy({where:{contact_message_id:{[Op.in]:ids}},transaction});
          await ContactMessage.destroy({where:{id:{[Op.in]:ids}},transaction});
        });
      }
    }
  }
} catch { console.error('Limpeza cancelada. Nenhum detalhe sensível exibido.'); process.exitCode=1; }
finally { await sequelize.close(); }
