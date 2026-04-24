/**
 * KYC/KYT Platform - API Request/Response Models
 * Modèles pour les requêtes et réponses API
 */

import {
  Thirdparty,
  Document,
  Deal,
  InvestorDossier,
  CommercialCustomer,
  KYCUser
} from './core-models';

/**
 * Réponse API générique
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
  metadata?: {
    timestamp: Date;
    traceId: string;
  };
}

/**
 * Erreur API
 */
export interface ApiError {
  code: string;
  message: string;
  details?: any;
}

/**
 * Réponse paginée
 */
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

/**
 * Requête de recherche Thirdparty
 */
export interface ThirdpartySearchRequest {
  search?: string;
  thirdpartyType?: string;
  status?: string;
  escaladeStatus?: string;
  vigilanceLevel?: string;
  sdgCode?: string;
  entityOwner?: string;
  isRedDot?: boolean;
  shouldNotify?: boolean;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * Réponse Thirdparty détaillée
 */
export interface ThirdpartyResponse extends Thirdparty {
  documentationRate: number;
  validatedDocuments: number;
  totalDocuments: number;
  outstandingDocuments: Document[];
}

/**
 * Requête de création/mise à jour Thirdparty
 */
export interface ThirdpartyCreateRequest {
  thirdpartyCode: string;
  thirdpartyName: string;
  thirdpartyType: string;
  openingDate: Date;
  capital?: number;
  isHolder: boolean;
  isReferent: boolean;
  isShared: boolean;
  entityOwnerId?: string;
  sdgId?: string;
  commercialCustomerId?: string;
  lei?: string;
}

/**
 * Requête de mise à jour statut Thirdparty
 */
export interface ThirdpartyStatusUpdateRequest {
  workflowStatus: string;
  comment?: string;
  escaladeStatus?: string;
}

/**
 * Requête de revue client
 */
export interface ClientReviewRequest {
  thirdpartyId: string;
  nextReviewDate: Date;
  comment?: string;
  escaladeStatus?: string;
}

/**
 * Requête de document
 */
export interface DocumentUploadRequest {
  documentCode: string;
  documentLabel: string;
  documentType: string;
  file: File;
  thirdpartyId: string;
  exemption?: string;
  comment?: string;
}

/**
 * Réponse de document
 */
export interface DocumentResponse extends Document {
  downloadUrl?: string;
  previewUrl?: string;
  uploadProgress?: number;
}

/**
 * Requête de validation document
 */
export interface DocumentValidationRequest {
  documentId: string;
  status: string;
  comment?: string;
  validationDate: Date;
}

/**
 * Requête de deal
 */
export interface DealCreateRequest {
  compartmentCode: string;
  clientCode: string;
  jurisdictionCode: string;
  externalReference: string;
  internalReference: string;
  transactionFamily: string;
  tradeDate: Date;
  closingDate: Date;
  preDealDeadline: Date;
  postDealDeadline: Date;
}

/**
 * Requête de notification
 */
export interface NotificationRequest {
  thirdpartyId: string;
  notificationType: 'DOCUMENT_REQUEST' | 'REMINDER' | 'ESCALADE' | 'VALIDATION';
  recipient: string;
  message?: string;
  attachments?: string[];
}

/**
 * Réponse notification
 */
export interface NotificationResponse {
  notificationId: string;
  status: string;
  sentAt: Date;
  acknowledgedAt?: Date;
}

/**
 * Requête d'escalade
 */
export interface EscaladeRequest {
  thirdpartyId: string;
  escaladeStatus: string;
  escaladeLevel: number;
  reason: string;
  assignedTo?: string;
  targetDate: Date;
}

/**
 * Requête de rapport/statistiques
 */
export interface ReportRequest {
  startDate: Date;
  endDate: Date;
  groupBy?: 'sdg' | 'entity' | 'status' | 'escaladeStatus';
  filters?: {
    entityOwner?: string;
    sdgCode?: string;
    status?: string;
  };
}

/**
 * Réponse rapport
 */
export interface ReportResponse {
  reportId: string;
  generatedAt: Date;
  data: any;
  summary: {
    totalThirdparties: number;
    completedCount: number;
    rejectedCount: number;
    escaladedCount: number;
    redDotCount: number;
  };
}

/**
 * Requête d'investisseur
 */
export interface InvestorDossierCreateRequest {
  investorProfileId: string;
  type: string;
  documentationRate?: number;
  clientRate?: number;
  stakeholders?: Array<{
    firstName: string;
    lastName: string;
    role: string;
    isOwner: boolean;
  }>;
  bankAccount?: {
    iban?: string;
    bic?: string;
    accountNumber?: string;
    bankName?: string;
  };
}

/**
 * Batch Thirdparty (import massif)
 */
export interface ThirdpartyBatchImportRequest {
  file: File;
  format: 'CSV' | 'XLSX';
  mappingConfig?: any;
  skipOnError: boolean;
}

/**
 * Réponse import massif
 */
export interface BatchImportResponse {
  jobId: string;
  totalRecords: number;
  successCount: number;
  failureCount: number;
  errors: Array<{
    recordNumber: number;
    error: string;
  }>;
  completedAt: Date;
}

/**
 * Configuration d'audit
 */
export interface AuditLog {
  id: string;
  entityType: string;
  entityId: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'VALIDATE';
  changedFields?: Map<string, { oldValue: any; newValue: any }>;
  changedBy: string;
  changedAt: Date;
  ipAddress?: string;
  userAgent?: string;
}

/**
 * Requête export
 */
export interface ExportRequest {
  entityType: 'thirdparties' | 'documents' | 'deals' | 'investors';
  format: 'CSV' | 'XLSX' | 'PDF';
  filters?: any;
  fields?: string[];
}

/**
 * Réponse export
 */
export interface ExportResponse {
  downloadUrl: string;
  fileName: string;
  fileSize: number;
  createdAt: Date;
  expiresAt: Date;
}
