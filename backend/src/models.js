import { DataTypes } from 'sequelize';
import { sequelize } from './config/database.js';

export const Role = sequelize.define('role', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING(30), allowNull: false, unique: true }
}, { tableName: 'roles', timestamps: false });

export const User = sequelize.define('user', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  role_id: { type: DataTypes.INTEGER, allowNull: false },
  name: { type: DataTypes.STRING(100), allowNull: false },
  email: { type: DataTypes.STRING(190), allowNull: false, unique: true },
  password_hash: { type: DataTypes.STRING(255), allowNull: false },
  active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  must_change_password: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  failed_login_attempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  locked_until: { type: DataTypes.DATE, allowNull: true },
  token_version: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 }
}, { tableName: 'users', timestamps: true });

Role.hasMany(User, { foreignKey: 'role_id' });
User.belongsTo(Role, { foreignKey: 'role_id' });

export const Photo = sequelize.define('photo', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  project: { type: DataTypes.STRING(30), allowNull: false },
  title: { type: DataTypes.STRING(85), allowNull: false },
  alt_text: { type: DataTypes.STRING(180), allowNull: false },
  filename: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  mime_type: { type: DataTypes.STRING(20), allowNull: false },
  approved: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  authorization_reference: { type: DataTypes.STRING(250), allowNull: true },
  approved_by: { type: DataTypes.INTEGER, allowNull: true },
  approved_at: { type: DataTypes.DATE, allowNull: true }
}, { tableName: 'photos', timestamps: true });

export const RaffleSettings = sequelize.define('raffle_settings', {
  id: { type: DataTypes.INTEGER, primaryKey: true },
  external_url: { type: DataTypes.STRING(2048), allowNull: true },
  enabled: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  reviewed_at: { type: DataTypes.DATE, allowNull: true },
  reviewed_by: { type: DataTypes.INTEGER, allowNull: true }
}, { tableName: 'raffle_settings', timestamps: true, createdAt: false });

// Tokens de recuperação: somente SHA-256, sem armazenar o código enviado por e-mail.
export const PasswordResetToken = sequelize.define('password_reset_token', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  token_hash: { type: DataTypes.STRING(64), allowNull: false, unique: true },
  expires_at: { type: DataTypes.DATE, allowNull: false },
  used_at: { type: DataTypes.DATE, allowNull: true },
  created_at: { type: DataTypes.DATE, allowNull: false }
}, { tableName: 'password_reset_tokens', timestamps: false });
User.hasMany(PasswordResetToken, { foreignKey: 'user_id' });
PasswordResetToken.belongsTo(User, { foreignKey: 'user_id' });

// Etapa 2 — tabelas já criadas em 003_mer_completo.sql.
export const ContactMessage = sequelize.define('contact_message', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING(150), allowNull: false },
  email: { type: DataTypes.STRING(190), allowNull: false },
  subject: { type: DataTypes.STRING(190), allowNull: false },
  message: { type: DataTypes.TEXT, allowNull: false },
  status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'novo' },
  created_at: { type: DataTypes.DATE, allowNull: false }
}, { tableName: 'contact_messages', timestamps: false });

export const Project = sequelize.define('project', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  title: { type: DataTypes.STRING(190), allowNull: false },
  slug: { type: DataTypes.STRING(190), allowNull: false, unique: true },
  description: { type: DataTypes.TEXT },
  category: { type: DataTypes.STRING(100) },
  objective: { type: DataTypes.TEXT },
  audience: { type: DataTypes.STRING(250) },
  results: { type: DataTypes.TEXT },
  status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'rascunho' }
}, { tableName: 'projects', timestamps: true, underscored: true });

export const ImpactIndicator = sequelize.define('impact_indicator', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING(190), allowNull: false },
  value: { type: DataTypes.DECIMAL(12,2) },
  unit: { type: DataTypes.STRING(60) },
  period: { type: DataTypes.STRING(80) },
  verified_at: { type: DataTypes.DATE }
}, { tableName: 'impact_indicators', timestamps: true, underscored: true });

export const ConsentRecord = sequelize.define('consent_record', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  contact_message_id: { type: DataTypes.INTEGER, allowNull: true },
  donor_id: { type: DataTypes.INTEGER, allowNull: true },
  volunteer_id: { type: DataTypes.INTEGER, allowNull: true },
  testimonial_id: { type: DataTypes.INTEGER, allowNull: true },
  revoked_at: { type: DataTypes.DATE, allowNull: true },
  purpose: { type: DataTypes.STRING(190), allowNull: false },
  text_version: { type: DataTypes.STRING(60), allowNull: false },
  consent_text: { type: DataTypes.TEXT, allowNull: false },
  granted_at: { type: DataTypes.DATE, allowNull: false },
  created_at: { type: DataTypes.DATE, allowNull: false }
}, { tableName: 'consent_records', timestamps: false });

// Etapa 3 — modelos do CRM. As tabelas já existem nas migrações 001–003.
export const Donor = sequelize.define('donor', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(150), allowNull: true },
  email: { type: DataTypes.STRING(190), allowNull: true },
  phone: { type: DataTypes.STRING(30), allowNull: true },
  notes: { type: DataTypes.TEXT, allowNull: true },
  anonymized_at: { type: DataTypes.DATE, allowNull: true }
}, { tableName: 'donors', timestamps: true, underscored: true });


export const Donation = sequelize.define('donation', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  donor_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  amount_cents: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  status: {
    type: DataTypes.STRING(30),
    allowNull: false,
    defaultValue: 'pendente'
  },
  mode: {
    type: DataTypes.STRING(10),
    allowNull: false,
    defaultValue: 'demo'
  },
  provider: {
    type: DataTypes.STRING(60),
    allowNull: true
  },
  provider_charge_id: {
    type: DataTypes.STRING(190),
    allowNull: true,
    unique: true
  },
  public_token: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true
  },
  expires_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  paid_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'donations',
  timestamps: true,
  underscored: true
});


export const Volunteer = sequelize.define('volunteer', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  project_id: { type: DataTypes.INTEGER, allowNull: true },
  name: { type: DataTypes.STRING(150), allowNull: false },
  email: { type: DataTypes.STRING(190), allowNull: false },
  phone: { type: DataTypes.STRING(30), allowNull: true },
  availability: { type: DataTypes.STRING(250), allowNull: true },
  status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'pendente' }
}, { tableName: 'volunteers', timestamps: true, underscored: true });
export const Campaign = sequelize.define('campaign', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  project_id: { type: DataTypes.INTEGER, allowNull: true },
  title: { type: DataTypes.STRING(190), allowNull: false },
  slug: { type: DataTypes.STRING(190), allowNull: false, unique: true },
  description: { type: DataTypes.TEXT, allowNull: true },
  goal_cents: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'rascunho' },
  starts_at: { type: DataTypes.DATE, allowNull: true },
  ends_at: { type: DataTypes.DATE, allowNull: true }
}, { tableName: 'campaigns', timestamps: true, underscored: true });
export const FinanceEntry = sequelize.define('finance_entry', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nature: { type: DataTypes.STRING(10), allowNull: false },
  source: { type: DataTypes.STRING(30), allowNull: false },
  amount_cents: { type: DataTypes.INTEGER, allowNull: false },
  description: { type: DataTypes.STRING(250), allowNull: false },
  occurred_on: { type: DataTypes.DATEONLY, allowNull: false },
  evidence_reference: { type: DataTypes.STRING(190), allowNull: true },
  status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'pendente' },
  project_name: { type: DataTypes.STRING(150) },
  campaign_name: { type: DataTypes.STRING(150) },
  category: { type: DataTypes.STRING(70) },
  contact_id: { type: DataTypes.INTEGER },
  payment_method: { type: DataTypes.STRING(35) },
  restricted_use: { type: DataTypes.STRING(190) },
  receipt_reference: { type: DataTypes.STRING(190) },
  supplier_name: { type: DataTypes.STRING(150) },
  approval_required: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  approved_by: { type: DataTypes.INTEGER },
  approved_at: { type: DataTypes.DATE },
  created_by: { type: DataTypes.INTEGER, allowNull: false },
  reconciled_by: { type: DataTypes.INTEGER, allowNull: true },
  reconciled_at: { type: DataTypes.DATE, allowNull: true },
  voided_by: { type: DataTypes.INTEGER, allowNull: true },
  voided_at: { type: DataTypes.DATE, allowNull: true }
}, { tableName: 'finance_entries', timestamps: true, underscored: true });
export const DonationSubscription = sequelize.define('donation_subscription', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  donor_id: { type: DataTypes.INTEGER, allowNull: false }
}, { tableName: 'donation_subscriptions', timestamps: false });
export const SiteSetting = sequelize.define('site_setting', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  updated_by: { type: DataTypes.INTEGER, allowNull: true },
  setting_key: { type: DataTypes.STRING(190), allowNull: false, unique: true },
  setting_value: { type: DataTypes.TEXT, allowNull: true },
  updated_at: { type: DataTypes.DATE, allowNull: false }
}, { tableName: 'site_settings', timestamps: false });
export const Testimonial = sequelize.define('testimonial', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  author_name: { type: DataTypes.STRING(150), allowNull: false },
  quote: { type: DataTypes.TEXT, allowNull: false },
  authorized: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  authorized_at: { type: DataTypes.DATE, allowNull: true },
  authorization_reference: { type: DataTypes.STRING(250), allowNull: true },
  is_public: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false }
}, { tableName: 'testimonials', timestamps: true, underscored: true });

// Versão 10 — módulos do CRM integrado. Criados pela migração 007.
export const CrmContact = sequelize.define('crm_contact', {
  id:{type:DataTypes.INTEGER,autoIncrement:true,primaryKey:true},
  kind:{type:DataTypes.STRING(25),allowNull:false},person_type:{type:DataTypes.STRING(20),allowNull:false},
  name:{type:DataTypes.STRING(150),allowNull:false},email:{type:DataTypes.STRING(190)},
  phone:{type:DataTypes.STRING(30)},whatsapp_consent:{type:DataTypes.BOOLEAN,defaultValue:false},
  consent_reference:{type:DataTypes.STRING(190)},status:{type:DataTypes.STRING(40),defaultValue:'novo'},
  notes:{type:DataTypes.STRING(1000)},created_by:{type:DataTypes.INTEGER,allowNull:false}
}, {tableName:'crm_contacts',timestamps:true,underscored:true});
export const CrmCase = sequelize.define('crm_case', {
  id:{type:DataTypes.INTEGER,autoIncrement:true,primaryKey:true},
  kind:{type:DataTypes.STRING(32),allowNull:false},contact_id:{type:DataTypes.INTEGER},
  title:{type:DataTypes.STRING(190),allowNull:false},project_name:{type:DataTypes.STRING(150)},campaign_name:{type:DataTypes.STRING(150)},
  status:{type:DataTypes.STRING(40),defaultValue:'novo'},amount_cents:{type:DataTypes.INTEGER},
  periodicity:{type:DataTypes.STRING(30)},buyer_name:{type:DataTypes.STRING(150)},raffle_numbers:{type:DataTypes.STRING(250)},
  counterpart:{type:DataTypes.STRING(500)},payment_method:{type:DataTypes.STRING(40)},event_date:{type:DataTypes.DATEONLY},next_date:{type:DataTypes.DATEONLY},
  hours:{type:DataTypes.DECIMAL(8,2)},people_reached:{type:DataTypes.INTEGER,defaultValue:0},
  evidence_reference:{type:DataTypes.STRING(190)},notes:{type:DataTypes.STRING(1200)},
  created_by:{type:DataTypes.INTEGER,allowNull:false}
}, {tableName:'crm_cases',timestamps:true,underscored:true});
export const CrmStockItem = sequelize.define('crm_stock_item', {
  id:{type:DataTypes.INTEGER,autoIncrement:true,primaryKey:true},name:{type:DataTypes.STRING(160),allowNull:false},
  category:{type:DataTypes.STRING(35),allowNull:false},unit:{type:DataTypes.STRING(30),allowNull:false},
  min_quantity:{type:DataTypes.DECIMAL(12,3),defaultValue:0},storage_location:{type:DataTypes.STRING(190)},
  created_by:{type:DataTypes.INTEGER,allowNull:false}
}, {tableName:'crm_stock_items',timestamps:true,underscored:true});
export const CrmDelivery = sequelize.define('crm_delivery', {
  id:{type:DataTypes.INTEGER,autoIncrement:true,primaryKey:true},project_name:{type:DataTypes.STRING(150),allowNull:false},
  beneficiary_id:{type:DataTypes.INTEGER},delivered_on:{type:DataTypes.DATEONLY,allowNull:false},
  location:{type:DataTypes.STRING(190),allowNull:false},responsible:{type:DataTypes.STRING(150),allowNull:false},
  people_reached:{type:DataTypes.INTEGER,defaultValue:0},evidence_reference:{type:DataTypes.STRING(190)},
  image_authorization_reference:{type:DataTypes.STRING(190)},notes:{type:DataTypes.STRING(1200)},
  created_by:{type:DataTypes.INTEGER,allowNull:false}
}, {tableName:'crm_deliveries',timestamps:true,underscored:true});
export const CrmStockMovement = sequelize.define('crm_stock_movement', {
  id:{type:DataTypes.INTEGER,autoIncrement:true,primaryKey:true},item_id:{type:DataTypes.INTEGER,allowNull:false},
  kind:{type:DataTypes.STRING(12),allowNull:false},quantity:{type:DataTypes.DECIMAL(12,3),allowNull:false},
  occurred_on:{type:DataTypes.DATEONLY,allowNull:false},contact_id:{type:DataTypes.INTEGER},
  project_name:{type:DataTypes.STRING(150)},campaign_name:{type:DataTypes.STRING(150)},
  lot:{type:DataTypes.STRING(90)},item_size:{type:DataTypes.STRING(40)},conservation:{type:DataTypes.STRING(40)},expires_on:{type:DataTypes.DATEONLY},evidence_reference:{type:DataTypes.STRING(190)},
  donation_origin:{type:DataTypes.STRING(160)},restricted_use:{type:DataTypes.STRING(190)},
  delivery_id:{type:DataTypes.INTEGER},created_by:{type:DataTypes.INTEGER,allowNull:false}
}, {tableName:'crm_stock_movements',timestamps:true,underscored:true});
export const CrmActivityLog = sequelize.define('crm_activity_log', {
  id:{type:DataTypes.INTEGER,autoIncrement:true,primaryKey:true},actor_id:{type:DataTypes.INTEGER,allowNull:false},
  module:{type:DataTypes.STRING(50),allowNull:false},record_id:{type:DataTypes.INTEGER,allowNull:false},
  event:{type:DataTypes.STRING(50),allowNull:false},happened_at:{type:DataTypes.DATE,allowNull:false}
}, {tableName:'crm_activity_logs',timestamps:false});


// Modelo dos banners exibidos no site.
export const Banner = sequelize.define('banner', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING(120),
    allowNull: false
  },
  description: {
    type: DataTypes.STRING(300),
    allowNull: false
  },
  button_text: {
    type: DataTypes.STRING(40),
    allowNull: true
  },
  target_url: {
    type: DataTypes.STRING(2048),
    allowNull: true
  },
  filename: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true
  },
  mime_type: {
    type: DataTypes.STRING(20),
    allowNull: false
  },
  active: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  starts_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  ends_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  sort_order: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}, {
  tableName: 'banners',
  timestamps: true,
  underscored: true
});

