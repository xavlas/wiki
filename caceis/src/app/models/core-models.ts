/**
 * KYC/KYT Platform - Core Models
 * Modèles de données pour les entités métier principales
 */

import {
  ThirdpartyType,
  ThirdpartyStatus,
  WorkflowStatus,
  EscaladeStatus,
  VigilanceLevel,
  DocumentType,
  DocumentStatus,
  BCTThirdpartyType,
  NotificationStatus
} from './enums';

/**
 * Entité Tiers (Thirdparty)
 * Représente un client, prospect ou fonds
 */
export interface Thirdparty {
  id: string;
  thirdpartyCode: string;                    // Identifiant unique
  thirdpartyName: string;
  thirdpartyType: ThirdpartyType;            // PM, PP, FUND
  status: ThirdpartyStatus;                  // Statut principal
  workflowStatus: WorkflowStatus;            // Statut du workflow
  escaladeStatus: EscaladeStatus;

  // Dates
  openingDate: Date;
  lastReviewDate?: Date;
  nextReviewDate?: Date;
  notificationDate?: Date;

  // Propriétés métier
  capital?: number;
  bctType?: BCTThirdpartyType;
  isHolder: boolean;
  isReferent: boolean;
  isShared: boolean;
  lei?: string;                              // Legal Entity Identifier

  // Vigilance
  vigilance?: {
    level: VigilanceLevel;
    justification?: string;
  };

  // Escalade et suivi
  escaladeComment?: string;
  startEscaladeDate?: Date;
  isFirstRelance: boolean;
  isSecondRelance: boolean;
  firstRelanceDate?: Date;
  secondRelanceDate?: Date;
  theoFirstRelanceDate?: Date;
  theoSecondRelanceDate?: Date;

  // Indicateurs
  currentStatusDays: number;
  isRedDot: boolean;
  isDocumentHolderRejected: boolean;
  isHolderNotified: boolean;
  isNotificationRequired: boolean;
  shouldNotify: boolean;

  // Relations
  persons?: Person[];
  contacts?: Contact[];
  documents?: Document[];
  kycUser?: KYCUser;
  commercialCustomer?: CommercialCustomer;
  market?: Market;
  sdg?: SDG;
  entityOwner?: EntityOwner;

  // Métadonnées
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
}

/**
 * Entité Personne physique/morale
 * Personne associée à un tiers
 */
export interface Person {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  dateOfBirth?: Date;
  nationality?: string;
  role: string;
  thirdpartyId: string;
  isOwner: boolean;
  isControllingPerson: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Entité Contact
 * Information de contact pour un tiers
 */
export interface Contact {
  id: string;
  name: string;
  surname: string;
  email: string;
  phone?: string;
  mobile?: string;
  company?: string;
  jobFunction?: string;
  isOlis: boolean;
  isVuc: boolean;
  bctReference?: string;
  mercuryReference?: string;
  idCriteria?: string;
  thirdpartyId: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Entité Document
 * Document associé à un tiers/dossier
 */
export interface Document {
  id: string;
  documentCode: string;                      // Identifiant unique du document
  documentLabel: string;
  documentDescription?: string;
  documentType: DocumentType;                // I, O, C
  status: DocumentStatus;                    // Present, Missing, Expired, etc.
  processingStatus?: string;                 // PENDING, CHECKED, REFUSED
  
  // Dates
  effectDate?: Date;
  expirationDate?: Date;
  submissionDate?: Date;
  validationDate?: Date;
  fileUploadDate?: Date;
  gedStatus?: string;
  
  // Fichier
  fileUploadName?: string;
  fileContent?: Blob;
  gedId?: string;
  gedReference?: string;
  
  // Validations
  isRequired: boolean;
  isClientValidated: boolean;
  isValidatedByAnalyst: boolean;
  isValidatedByController: boolean;
  isValidated: boolean;
  isBCTValid: boolean;
  isBctSend: boolean;
  bctSendDate?: Date;
  
  // Métadonnées
  isSubmitted: boolean;
  isNotSendByClient: boolean;
  isAddedManually: boolean;
  exemption?: string;                        // Temporary, Definitive
  internalCode?: string;
  requiredIndicator?: string;
  documentVersion?: number;
  
  // Commentaires
  comment?: string;
  submitter?: string;
  
  // Relations
  thirdpartyId: string;
  documentReferenceId?: string;
  
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
}

/**
 * Entité Référence Document
 * Modèle/template de document requis
 */
export interface DocumentReference {
  id: string;
  documentCode: string;
  documentLabel: string;
  documentType: DocumentType;
  isRequired: boolean;
  process: string;                           // ONBOARDING, REVIEW, etc.
  thirdpartyType: ThirdpartyType;
  templateContent?: Blob;
  maxFileSize?: number;                      // En KB
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Entité InvestorDossier
 * Dossier d'investisseur
 */
export interface InvestorDossier {
  id: string;
  investorProfile: InvestorProfile;
  workflowStatus: WorkflowStatus;
  
  // Documents et informations
  documents?: Document[];
  stakeholders?: Person[];
  investorBankAccount?: InvestorBankAccount;
  investorCountries?: string[];
  
  // Métadonnées
  comments?: Comment[];
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
}

/**
 * Profil Investisseur
 */
export interface InvestorProfile {
  id: string;
  code: string;
  name: string;
  type: ThirdpartyType;
  documentationRate?: number;
  clientRate?: number;
  dossierRate?: number;
  createdAt: Date;
}

/**
 * Compte bancaire investisseur
 */
export interface InvestorBankAccount {
  id: string;
  investorId: string;
  iban?: string;
  bic?: string;
  accountNumber?: string;
  bankName?: string;
  accountHolder?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Commentaire
 */
export interface Comment {
  id: string;
  content: string;
  author: string;
  createdAt: Date;
  updatedAt?: Date;
  isInternal: boolean;
}

/**
 * Entité Deal (DOV - Deal Origination & Validation)
 */
export interface Deal {
  id: string;
  
  // Identifiants
  compartmentCode: string;
  clientCode: string;
  jurisdictionCode: string;
  externalReference: string;
  internalReference: string;
  
  // Transaction
  transactionFamily: string;                 // ACQUISITION, DISPOSAL, EVENT
  tradeDate: Date;
  closingDate: Date;
  status: WorkflowStatus;
  
  // Deadlines
  preDealDeadline: Date;
  postDealDeadline: Date;
  preDealReminder1?: Date;
  preDealReminder2?: Date;
  preDealReminder3?: Date;
  postDealReminder1?: Date;
  postDealReminder2?: Date;
  postDealReminder3?: Date;
  
  // Findings
  preDealFindingStatus?: string;
  postDealFindingStatus?: string;
  
  // Relations
  documents?: Document[];
  
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
}

/**
 * Entité Client Commercial
 */
export interface CommercialCustomer {
  id: string;
  commercialCustomerCode: string;
  commercialCustomerLabel: string;
  isNotified: boolean;
  tiersList?: Thirdparty[];
  notificationDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Utilisateur KYC
 */
export interface KYCUser {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  team?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Marché
 */
export interface Market {
  id: string;
  code: string;
  label: string;
  createdAt: Date;
}

/**
 * Service Delivery Group
 */
export interface SDG {
  id: string;
  sdgCode: string;
  sdgName: string;
  isNotified: boolean;
  createdAt: Date;
}

/**
 * Entity Owner (Entité propriétaire CACEIS)
 */
export interface EntityOwner {
  id: string;
  entity: string;                            // Ireland, Germany, Belgium, etc.
  entityLabel: string;
  createdAt: Date;
}

/**
 * Vigilance (Niveau de vigilance)
 */
export interface Vigilance {
  id: string;
  vigilanceLevel: VigilanceLevel;
  vigilanceLabel: string;
  description?: string;
  criteria?: string[];
  createdAt: Date;
}
