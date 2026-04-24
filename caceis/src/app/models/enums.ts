/**
 * KYC/KYT Platform - Enums
 * Énumérations pour les statuts, types et classifications métier
 */

// Types de tiers
export enum ThirdpartyType {
  PM = 'PM',           // Personne Morale
  PP = 'PP',           // Personne Physique
  FUND = 'FUND'        // Fonds
}

// Statuts de dossier principal
export enum ThirdpartyStatus {
  INCOMPLETE = 'Incomplete',
  BA = 'BA',
  COMPLETE = 'Complete',
  REJECTED = 'Rejected',
  WD = 'WD',
  CANCELLED = 'Cancelled'
}

// Statuts de workflow détaillés
export enum WorkflowStatus {
  TOCHECK = 'TOCHECK',
  TOANALYZE = 'TOANALYZE',
  TOCONTROL = 'TOCONTROL',
  TOREVIEW = 'TOREVIEW',
  VALIDATED = 'VALIDATED',
  NOTIFIED = 'NOTIFIED',
  ARCHIVED = 'ARCHIVED',
  RETURNTOPROSPECT = 'RETURNTOPROSPECT',
  RETURNTOSALES = 'RETURNTOSALES',
  WAITINGRCC = 'WAITINGRCC',
  APPROVEDRCC = 'APPROVEDRCC',
  TONOTIFYRCC = 'TONOTIFYRCC',
  NOTIFIEDRCC = 'NOTIFIEDRCC',
  WAITINGBCT = 'WAITINGBCT',
  APPROVEDBCT = 'APPROVEDBCT',
  TONOTIFYBCT = 'TONOTIFYBCT',
  NOTIFIEDBCT = 'NOTIFIEDBCT'
}

// Statuts d'escalade
export enum EscaladeStatus {
  NO_ESCALADE = 'NO_ESCALADE',
  ESCALADE_RM = 'ESCALADE_RM',
  ESCALADE_GHOC = 'ESCALADE_GHOC',
  ESCALADE_RCC = 'ESCALADE_RCC',
  ESCALADE_COMPLIANCE = 'ESCALADE_COMPLIANCE'
}

// Niveaux de vigilance
export enum VigilanceLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH'
}

// Types de documents
export enum DocumentType {
  I = 'I',             // Intérieur
  O = 'O',             // Extérieur
  C = 'C'              // Certification
}

// Natures de documents
export enum DocumentNature {
  O = 'O',
  D = 'D'
}

// Statuts de documents
export enum DocumentStatus {
  PRESENT = 'Present',
  MISSING = 'Missing',
  EXPIRED = 'Expired',
  REJECTED = 'Rejected',
  VALIDATED = 'Validated',
  REQUIRED = 'Required',
  CONFIRMATION_NEEDED = 'ConfirmationNeeded'
}

// Statuts de traitement documentaire
export enum DocumentProcessingStatus {
  PENDING = 'PENDING',
  CHECKED = 'CHECKED',
  REFUSED = 'REFUSED',
  IN_PROGRESS = 'IN_PROGRESS'
}

// Statuts de notification
export enum NotificationStatus {
  PENDING = 'PENDING',
  SENT = 'SENT',
  FAILED = 'FAILED',
  ACKNOWLEDGED = 'ACKNOWLEDGED'
}

// Types BCT (Business Creation Tool)
export enum BCTThirdpartyType {
  CLIENT = 'CLIENT',
  FUND = 'FUND',
  COUNTERPARTY = 'COUNTERPARTY'
}

// Natures économiques
export enum EconomicNature {
  MUTUAL_FUNDS = 'MUTUAL_FUNDS',
  INVESTMENT_COMPANIES = 'INVESTMENT_COMPANIES',
  HEDGE_FUNDS = 'HEDGE_FUNDS',
  FOUNDATIONS = 'FOUNDATIONS',
  INSURANCE_COMPANIES = 'INSURANCE_COMPANIES',
  PENSION_FUNDS = 'PENSION_FUNDS',
  BANKS = 'BANKS'
}

// Groupes de rattachement
export enum RattachmentGroupNature {
  BE = 'BE',           // Entité CACEIS
  BI = 'BI'            // Business Unit
}

// Familles de transactions
export enum TransactionFamily {
  ACQUISITION = 'ACQUISITION',
  DISPOSAL = 'DISPOSAL',
  EVENT = 'EVENT'
}

// Types d'exemption documentaire
export enum ExemptionType {
  TEMPORARY = 'Temporary',
  DEFINITIVE = 'Definitive'
}

// Processus documentaires
export enum Process {
  ONBOARDING = 'ONBOARDING',
  REVIEW = 'REVIEW',
  DEAL_VALIDATION = 'DEAL_VALIDATION',
  FUND_COMPLIANCE = 'FUND_COMPLIANCE'
}
